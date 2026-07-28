from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.ticket_message_model import TicketMessage
from app.models.ticket_model import Ticket
from app.models.user_model import User
from app.services.audit_log_service import create_audit_log
from app.services.sla_service import calculate_sla_status
from app.services.notification_service import create_notification, notify_admins

ALLOWED_ESCALATION_LEVELS = ["L1", "L2", "Admin"]


def can_access_ticket_for_escalation(ticket: Ticket, current_user: User):
    if current_user.role == "admin":
        return True

    if current_user.role == "agent":
        return (
            ticket.assigned_to_id == current_user.id
            or ticket.request_type == current_user.department
        )

    return False


def escalate_ticket(
    db: Session,
    ticket_id: int,
    escalation_level: str,
    reason: str,
    current_user: User
):
    if escalation_level not in ALLOWED_ESCALATION_LEVELS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid escalation level. Use L1, L2, or Admin"
        )

    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if not can_access_ticket_for_escalation(ticket, current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to escalate this ticket"
        )

    if ticket.status in ["Resolved", "Closed"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resolved or closed tickets cannot be escalated"
        )

    ticket.escalation_level = escalation_level
    ticket.escalation_reason = reason
    ticket.escalated_at = datetime.now(timezone.utc)
    ticket.status = "Escalated"

    ticket.sla_status = calculate_sla_status(
        ticket.sla_due_at,
        ticket.status
    )

    internal_note = TicketMessage(
        ticket_id=ticket.id,
        sender_id=current_user.id,
        message=f"Ticket escalated to {escalation_level}. Reason: {reason}",
        is_internal_note=True
    )

    db.add(internal_note)

    # check 
    create_notification(
        db=db,
        user_id=ticket.created_by_id,
        title="Ticket escalated",
        message=f"Your ticket has been escalated to {escalation_level}: {ticket.subject}",
        notification_type="ticket_escalated",
        related_ticket_id=ticket.id,
    )

    if ticket.assigned_to_id:
        create_notification(
            db=db,
            user_id=ticket.assigned_to_id,
            title="Ticket escalated",
            message=f"Ticket escalated to {escalation_level}: {ticket.subject}",
            notification_type="ticket_escalated",
            related_ticket_id=ticket.id,
        )

    if escalation_level == "Admin":
        notify_admins(
            db=db,
            title="Ticket escalated to Admin",
            message=f"Ticket requires admin attention: {ticket.subject}",
            notification_type="ticket_escalated",
            related_ticket_id=ticket.id,
        )

    create_audit_log(
        db=db,
        actor=current_user,
        action="ticket_escalated",
        entity_type="Ticket",
        entity_id=ticket.id,
        description=f"Ticket escalated to {escalation_level}. Reason: {reason}"
    )        
    db.commit()
    db.refresh(ticket)

    return ticket


def auto_escalate_ticket_if_needed(
    db: Session,
    ticket: Ticket,
    current_user: User | None = None
):
    if ticket.status in ["Resolved", "Closed"]:
        return ticket

    latest_sla_status = calculate_sla_status(
        ticket.sla_due_at,
        ticket.status
    )

    if latest_sla_status:
        ticket.sla_status = latest_sla_status

    should_escalate = False
    escalation_level = ticket.escalation_level or "L1"
    reason = None

    if ticket.sla_status == "SLA Breached":
        should_escalate = True
        escalation_level = "Admin"
        reason = "SLA breached. Ticket requires admin or manager attention."

    elif ticket.sla_status == "SLA Near Breach":
        should_escalate = True
        escalation_level = "L2"
        reason = "SLA is near breach. Ticket should be reviewed by Level 2 support."

    elif ticket.priority == "High" and ticket.status in ["Open", "Assigned", "In Progress"]:
        should_escalate = False
        # We do not immediately escalate all high tickets.
        # Manual escalation or SLA rules will handle it.

    if should_escalate:
        ticket.status = "Escalated"
        ticket.escalation_level = escalation_level
        ticket.escalation_reason = reason
        ticket.escalated_at = datetime.now(timezone.utc)

        system_sender_id = current_user.id if current_user else ticket.assigned_to_id or ticket.created_by_id

        internal_note = TicketMessage(
            ticket_id=ticket.id,
            sender_id=system_sender_id,
            message=f"Auto escalation triggered to {escalation_level}. Reason: {reason}",
            is_internal_note=True
        )

        db.add(internal_note)

        # check 
        create_notification(
            db=db,
            user_id=ticket.created_by_id,
            title="Ticket auto-escalated",
            message=f"Your ticket was auto-escalated to {escalation_level}: {ticket.subject}",
            notification_type="ticket_escalated",
            related_ticket_id=ticket.id,
        )

        if ticket.assigned_to_id:
            create_notification(
                db=db,
                user_id=ticket.assigned_to_id,
                title="Ticket auto-escalated",
                message=f"Ticket auto-escalated to {escalation_level}: {ticket.subject}",
                notification_type="ticket_escalated",
                related_ticket_id=ticket.id,
            )

        if escalation_level == "Admin":
            notify_admins(
                db=db,
                title="SLA breached ticket escalated",
                message=f"SLA breached ticket requires admin attention: {ticket.subject}",
                notification_type="sla_breached",
                related_ticket_id=ticket.id,
            )

        # check impo 
        create_audit_log(
            db=db,
            actor=current_user,
            action="ticket_auto_escalated",
            entity_type="Ticket",
            entity_id=ticket.id,
            description=f"Ticket auto-escalated to {escalation_level}. Reason: {reason}"
        )

    db.commit()
    db.refresh(ticket)

    return ticket


def run_auto_escalation_check(db: Session, current_user: User):
    if current_user.role not in ["admin", "agent"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents or admins can run escalation check"
        )

    query = db.query(Ticket).filter(
        Ticket.status.in_([
            "Open",
            "Assigned",
            "In Progress",
            "Waiting for User",
            "Escalated"
        ])
    )

    if current_user.role == "agent":
        query = query.filter(Ticket.request_type == current_user.department)

    tickets = query.all()

    checked_count = 0
    escalated_count = 0

    for ticket in tickets:
        old_status = ticket.status
        old_level = ticket.escalation_level

        updated_ticket = auto_escalate_ticket_if_needed(
            db=db,
            ticket=ticket,
            current_user=current_user
        )

        checked_count += 1

        if (
            updated_ticket.status == "Escalated"
            and (
                old_status != "Escalated"
                or old_level != updated_ticket.escalation_level
            )
        ):
            escalated_count += 1

    return {
        "success": True,
        "checked_count": checked_count,
        "escalated_count": escalated_count
    }


def get_escalated_tickets_for_admin(db: Session):
    return (
        db.query(Ticket)
        .filter(Ticket.status == "Escalated")
        .order_by(Ticket.escalated_at.desc())
        .all()
    )


def get_escalated_tickets_for_agent(db: Session, current_user: User):
    if current_user.role != "agent":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents can view department escalated tickets"
        )

    return (
        db.query(Ticket)
        .filter(Ticket.status == "Escalated")
        .filter(Ticket.request_type == current_user.department)
        .order_by(Ticket.escalated_at.desc())
        .all()
    )