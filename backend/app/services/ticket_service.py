from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.ai.ticket_classifier import classify_ticket_with_ai
from app.models.ticket_model import Ticket
from app.models.ticket_message_model import TicketMessage
from app.models.user_model import User
from app.schemas.ticket_schema import TicketCreateRequest
from app.services.audit_log_service import create_audit_log
from app.services.assignment_service import auto_assign_ticket
from app.services.sla_service import calculate_sla_due_at, calculate_sla_status
from app.services.notification_service import (
    create_notification,
    notify_admins,
    notify_department_agents,
)
from app.services.duplicate_ticket_service import index_resolved_ticket

ALLOWED_STATUSES = [
    "Open",
    "Assigned",
    "In Progress",
    "Waiting for User",
    "Escalated",
    "Resolved",
    "Closed"
]


ACTIVE_TICKET_STATUSES = [
    "Open",
    "Assigned",
    "In Progress",
    "Waiting for User",
    "Escalated"
]


def create_ticket(db: Session, request: TicketCreateRequest, current_user: User):
    if current_user.role != "user":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only users can create tickets"
        )

    classification = classify_ticket_with_ai(
        subject=request.subject,
        description=request.description
    )

    request_type = classification["request_type"]
    priority = classification["priority"]
    ai_confidence = classification["confidence"]
    ai_reason = classification["reason"]

    sla_due_at = calculate_sla_due_at(priority)

    ticket = Ticket(
        subject=request.subject,
        description=request.description,
        status="Open",
        created_by_id=current_user.id,

        request_type=request_type,
        priority=priority,
        ai_confidence=ai_confidence,
        ai_reason=ai_reason,

        sla_status="SLA Active",
        sla_due_at=sla_due_at,
        escalation_level="L1"
    )

    db.add(ticket)
    db.flush()

    auto_assign_ticket(db, ticket)

    if ticket.assigned_to_id:
        create_notification(
            db=db,
            user_id=ticket.assigned_to_id,
            title="New ticket assigned",
            message=f"A new {ticket.priority} priority {ticket.request_type} ticket has been assigned to you: {ticket.subject}",
            notification_type="ticket_assigned",
            related_ticket_id=ticket.id,
        )
    else:
        notify_department_agents(
            db=db,
            department=ticket.request_type,
            title="New unassigned ticket",
            message=f"A new {ticket.priority} priority {ticket.request_type} ticket is waiting in your department queue: {ticket.subject}",
            notification_type="ticket_created",
            related_ticket_id=ticket.id,
        )

    notify_admins(
        db=db,
        title="New ticket created",
        message=f"New ticket created by user ID {current_user.id}: {ticket.subject}",
        notification_type="ticket_created",
        related_ticket_id=ticket.id,
    )

    first_message = TicketMessage(
        ticket_id=ticket.id,
        sender_id=current_user.id,
        message=request.description,
        is_internal_note=False
    )

    db.add(first_message)

    create_audit_log(
        db=db,
        actor=current_user,
        action="ticket_created",
        entity_type="Ticket",
        entity_id=ticket.id,
        description=f"User created ticket: {ticket.subject}"
    )
    db.commit()
    db.refresh(ticket)

    return ticket


def refresh_ticket_sla_status(db: Session, ticket: Ticket):
    latest_sla_status = calculate_sla_status(
        ticket.sla_due_at,
        ticket.status
    )

    if latest_sla_status and latest_sla_status != ticket.sla_status:
        ticket.sla_status = latest_sla_status
        db.commit()
        db.refresh(ticket)

    return ticket


def refresh_many_tickets_sla_status(db: Session, tickets):
    for ticket in tickets:
        refresh_ticket_sla_status(db, ticket)

    return tickets


def get_ticket_by_id(db: Session, ticket_id: int):
    return (
        db.query(Ticket)
        .options(
            joinedload(Ticket.messages).joinedload(TicketMessage.sender)
        )
        .filter(Ticket.id == ticket_id)
        .first()
    )


def get_user_tickets(db: Session, current_user: User):
    tickets = (
        db.query(Ticket)
        .filter(Ticket.created_by_id == current_user.id)
        .order_by(Ticket.created_at.desc())
        .all()
    )

    return refresh_many_tickets_sla_status(db, tickets)


def get_user_ticket_detail(db: Session, ticket_id: int, current_user: User):
    ticket = get_ticket_by_id(db, ticket_id)

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if current_user.role == "user":
        if ticket.created_by_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only view your own tickets"
            )

        # Hide internal notes from normal users
        ticket.messages = [
            message for message in ticket.messages
            if not message.is_internal_note
        ]

    elif current_user.role == "agent":
        can_view = (
            ticket.assigned_to_id == current_user.id
            or ticket.request_type == current_user.department
        )

        if not can_view:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only view tickets from your department"
            )

    elif current_user.role == "admin":
        pass

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid role"
        )

    refresh_ticket_sla_status(db, ticket)

    return ticket


def add_ticket_reply(
    db: Session,
    ticket_id: int,
    message: str,
    current_user: User
):
    ticket = get_ticket_by_id(db, ticket_id)

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if ticket.status == "Closed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot reply to closed ticket"
        )

    if current_user.role == "user":
        if ticket.created_by_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only reply to your own tickets"
            )

    elif current_user.role == "agent":
        can_reply = (
            ticket.assigned_to_id == current_user.id
            or ticket.request_type == current_user.department
        )

        if not can_reply:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only reply to tickets from your department"
            )

        if ticket.assigned_to_id is None:
            ticket.assigned_to_id = current_user.id
            ticket.status = "Assigned"

    elif current_user.role == "admin":
        pass

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid role"
        )

    new_message = TicketMessage(
        ticket_id=ticket.id,
        sender_id=current_user.id,
        message=message,
        is_internal_note=False
    )

    db.add(new_message)

    if current_user.role == "agent":
        ticket.status = "Waiting for User"
    elif current_user.role == "user":
        if ticket.assigned_to_id:
            ticket.status = "In Progress"

    ticket.sla_status = calculate_sla_status(
        ticket.sla_due_at,
        ticket.status
    )


    # check1
    if current_user.role == "agent":
        create_notification(
            db=db,
            user_id=ticket.created_by_id,
            title="Agent replied to your ticket",
            message=f"An agent replied to your ticket: {ticket.subject}",
            notification_type="agent_replied",
            related_ticket_id=ticket.id,
        )

    elif current_user.role == "user":
        if ticket.assigned_to_id:
            create_notification(
                db=db,
                user_id=ticket.assigned_to_id,
                title="User replied to assigned ticket",
                message=f"The user replied to ticket: {ticket.subject}",
                notification_type="user_replied",
                related_ticket_id=ticket.id,
            )
        else:
            notify_department_agents(
                db=db,
                department=ticket.request_type,
                title="User replied to department ticket",
                message=f"The user replied to an unassigned ticket: {ticket.subject}",
                notification_type="user_replied",
                related_ticket_id=ticket.id,
            )

    create_audit_log(
        db=db,
        actor=current_user,
        action="ticket_replied",
        entity_type="Ticket",
        entity_id=ticket.id,
        description=f"{current_user.role} replied to ticket: {ticket.subject}"
    )
    db.commit()
    db.refresh(new_message)

    return new_message


def add_internal_note(
    db: Session,
    ticket_id: int,
    note: str,
    current_user: User
):
    ticket = get_ticket_by_id(db, ticket_id)

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if current_user.role == "agent":
        can_add_note = (
            ticket.assigned_to_id == current_user.id
            or ticket.request_type == current_user.department
        )

        if not can_add_note:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can add notes only to tickets from your department"
            )

    elif current_user.role == "admin":
        pass

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents and admins can add internal notes"
        )

    internal_note = TicketMessage(
        ticket_id=ticket.id,
        sender_id=current_user.id,
        message=note,
        is_internal_note=True
    )

    db.add(internal_note)

    create_audit_log(
        db=db,
        actor=current_user,
        action="internal_note_added",
        entity_type="Ticket",
        entity_id=ticket.id,
        description=f"Internal note added to ticket: {ticket.subject}"
    )
    db.commit()
    db.refresh(internal_note)

    return internal_note


def update_ticket_status(
    db: Session,
    ticket_id: int,
    new_status: str,
    current_user: User
):
    if new_status not in ALLOWED_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status. Allowed statuses: {ALLOWED_STATUSES}"
        )

    ticket = get_ticket_by_id(db, ticket_id)

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if current_user.role == "agent":
        can_update = (
            ticket.assigned_to_id == current_user.id
            or ticket.request_type == current_user.department
        )

        if not can_update:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can update only tickets from your department"
            )

        if ticket.assigned_to_id is None:
            ticket.assigned_to_id = current_user.id

    elif current_user.role == "admin":
        pass

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agent or admin can update ticket status"
        )

    ticket.status = new_status

    if new_status == "Closed":
        ticket.closed_at = datetime.now(timezone.utc)

        create_notification(
            db=db,
            user_id=ticket.created_by_id,
            title="Ticket closed",
            message=f"Your ticket has been closed: {ticket.subject}",
            notification_type="ticket_closed",
            related_ticket_id=ticket.id,
        )

    ticket.sla_status = calculate_sla_status(
        ticket.sla_due_at,
        ticket.status
    )

    if new_status in ["Resolved", "Closed"]:
        db.flush()
        index_resolved_ticket(db, ticket)

    create_audit_log(
        db=db,
        actor=current_user,
        action="ticket_status_updated",
        entity_type="Ticket",
        entity_id=ticket.id,
        description=f"Ticket status updated to {new_status}: {ticket.subject}"
    )
    db.commit()
    db.refresh(ticket)

    return ticket


def get_all_tickets_for_admin(db: Session):
    tickets = (
        db.query(Ticket)
        .order_by(Ticket.created_at.desc())
        .all()
    )

    return refresh_many_tickets_sla_status(db, tickets)


def get_assigned_tickets_for_agent(db: Session, current_user: User):
    if current_user.role != "agent":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents can view assigned tickets"
        )

    tickets = (
        db.query(Ticket)
        .filter(Ticket.assigned_to_id == current_user.id)
        .order_by(Ticket.created_at.desc())
        .all()
    )

    return refresh_many_tickets_sla_status(db, tickets)


def get_department_queue_for_agent(db: Session, current_user: User):
    if current_user.role != "agent":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents can view department queue"
        )

    tickets = (
        db.query(Ticket)
        .filter(Ticket.request_type == current_user.department)
        .filter(Ticket.status.in_(ACTIVE_TICKET_STATUSES))
        .order_by(Ticket.created_at.desc())
        .all()
    )

    return refresh_many_tickets_sla_status(db, tickets)


def get_unassigned_department_tickets(db: Session, current_user: User):
    if current_user.role != "agent":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents can view unassigned department tickets"
        )

    tickets = (
        db.query(Ticket)
        .filter(Ticket.request_type == current_user.department)
        .filter(Ticket.assigned_to_id == None)
        .filter(Ticket.status.in_(ACTIVE_TICKET_STATUSES))
        .order_by(Ticket.created_at.desc())
        .all()
    )

    return refresh_many_tickets_sla_status(db, tickets)


def claim_ticket_by_agent(db: Session, ticket_id: int, current_user: User):
    if current_user.role != "agent":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents can claim tickets"
        )

    ticket = get_ticket_by_id(db, ticket_id)

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if ticket.request_type != current_user.department:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only claim tickets from your department"
        )

    if ticket.assigned_to_id is not None and ticket.assigned_to_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ticket is already assigned to another agent"
        )

    if ticket.status == "Closed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot claim a closed ticket"
        )

    ticket.assigned_to_id = current_user.id
    ticket.status = "Assigned"
    ticket.sla_status = calculate_sla_status(
        ticket.sla_due_at,
        ticket.status
    )

    create_audit_log(
        db=db,
        actor=current_user,
        action="ticket_claimed",
        entity_type="Ticket",
        entity_id=ticket.id,
        description=f"Agent claimed ticket: {ticket.subject}"
    )
    db.commit()
    db.refresh(ticket)

    return ticket


def assign_ticket_to_agent_by_admin(
    db: Session,
    ticket_id: int,
    agent_id: int,
    current_user: User
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admin can manually assign tickets"
        )

    ticket = get_ticket_by_id(db, ticket_id)

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    agent = (
        db.query(User)
        .filter(User.id == agent_id)
        .filter(User.role == "agent")
        .filter(User.is_active == True)
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent not found"
        )

    if ticket.request_type and agent.department != ticket.request_type:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Agent department does not match ticket request type"
        )

    ticket.assigned_to_id = agent.id
    ticket.status = "Assigned"
    ticket.sla_status = calculate_sla_status(
        ticket.sla_due_at,
        ticket.status
    )

    create_audit_log(
        db=db,
        actor=current_user,
        action="ticket_assigned",
        entity_type="Ticket",
        entity_id=ticket.id,
        description=f"Admin assigned ticket {ticket.subject} to agent ID {agent.id}"
    )
    db.commit()
    db.refresh(ticket)

    return ticket


def get_agent_queue_stats(db: Session, current_user: User):
    if current_user.role != "agent":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents can view queue stats"
        )

    department = current_user.department

    department_tickets = (
        db.query(Ticket)
        .filter(Ticket.request_type == department)
        .filter(Ticket.status.in_(ACTIVE_TICKET_STATUSES))
        .all()
    )

    refresh_many_tickets_sla_status(db, department_tickets)

    total_department_tickets = len(department_tickets)

    assigned_to_me = len([
        ticket for ticket in department_tickets
        if ticket.assigned_to_id == current_user.id
    ])

    unassigned_tickets = len([
        ticket for ticket in department_tickets
        if ticket.assigned_to_id is None
    ])

    high_priority_tickets = len([
        ticket for ticket in department_tickets
        if ticket.priority == "High"
    ])

    sla_active = len([
        ticket for ticket in department_tickets
        if ticket.sla_status == "SLA Active"
    ])

    sla_near_breach = len([
        ticket for ticket in department_tickets
        if ticket.sla_status == "SLA Near Breach"
    ])

    sla_breached = len([
        ticket for ticket in department_tickets
        if ticket.sla_status == "SLA Breached"
    ])

    return {
        "department": department,
        "total_department_tickets": total_department_tickets,
        "assigned_to_me": assigned_to_me,
        "unassigned_tickets": unassigned_tickets,
        "high_priority_tickets": high_priority_tickets,
        "sla_active": sla_active,
        "sla_near_breach": sla_near_breach,
        "sla_breached": sla_breached
    }