from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.ai.agent_assistant import (
    generate_closure_recommendation,
    generate_escalation_suggestion,
    generate_reply_suggestion,
    generate_ticket_summary,
)
from app.models.ticket_model import Ticket
from app.models.ticket_message_model import TicketMessage
from app.models.user_model import User
from app.rag.ticket_vector_store import search_similar_tickets
from app.services.sla_service import calculate_sla_status


def get_ticket_for_agent_ai(db: Session, ticket_id: int, current_user: User):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if current_user.role == "agent":
        can_access = (
            ticket.assigned_to_id == current_user.id
            or ticket.request_type == current_user.department
        )

        if not can_access:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can use AI assistant only for tickets from your department"
            )

    elif current_user.role == "admin":
        pass

    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents and admins can use AI assistant"
        )

    latest_sla_status = calculate_sla_status(ticket.sla_due_at, ticket.status)

    if latest_sla_status and latest_sla_status != ticket.sla_status:
        ticket.sla_status = latest_sla_status
        db.commit()
        db.refresh(ticket)

    return ticket


def build_ticket_context(db: Session, ticket: Ticket):
    messages = (
        db.query(TicketMessage)
        .filter(TicketMessage.ticket_id == ticket.id)
        .order_by(TicketMessage.created_at.asc())
        .all()
    )

    lines = []

    lines.append(f"Ticket ID: {ticket.id}")
    lines.append(f"Subject: {ticket.subject}")
    lines.append(f"Description: {ticket.description}")
    lines.append(f"Status: {ticket.status}")
    lines.append(f"Request Type: {ticket.request_type}")
    lines.append(f"Priority: {ticket.priority}")
    lines.append(f"SLA Status: {ticket.sla_status}")
    lines.append(f"Escalation Level: {ticket.escalation_level}")
    lines.append("Conversation:")

    for message in messages:
        sender_name = message.sender.full_name if message.sender else "Unknown"
        sender_role = message.sender.role if message.sender else "unknown"

        note_label = "Internal Note" if message.is_internal_note else "Message"

        lines.append(
            f"- {note_label} from {sender_name} ({sender_role}): {message.message}"
        )

    return "\n".join(lines)


def get_similar_resolved_tickets_for_ticket(ticket: Ticket):
    query_text = f"""
Subject: {ticket.subject}
Description: {ticket.description}
Request Type: {ticket.request_type}
Priority: {ticket.priority}
"""

    results = search_similar_tickets(query_text, top_k=3)

    return results


def get_ticket_summary(db: Session, ticket_id: int, current_user: User):
    ticket = get_ticket_for_agent_ai(db, ticket_id, current_user)
    context = build_ticket_context(db, ticket)

    summary = generate_ticket_summary(context)

    return {
        "ticket_id": ticket.id,
        "summary": summary,
    }


def get_reply_suggestion(db: Session, ticket_id: int, current_user: User):
    ticket = get_ticket_for_agent_ai(db, ticket_id, current_user)
    context = build_ticket_context(db, ticket)

    suggested_reply = generate_reply_suggestion(context)

    return {
        "ticket_id": ticket.id,
        "suggested_reply": suggested_reply,
    }


def get_escalation_suggestion(db: Session, ticket_id: int, current_user: User):
    ticket = get_ticket_for_agent_ai(db, ticket_id, current_user)
    context = build_ticket_context(db, ticket)

    result = generate_escalation_suggestion(
        ticket_context=context,
        ticket_status=ticket.status,
        priority=ticket.priority or "Medium",
        sla_status=ticket.sla_status or "SLA Active",
    )

    return {
        "ticket_id": ticket.id,
        "should_escalate": result["should_escalate"],
        "recommended_level": result["recommended_level"],
        "reason": result["reason"],
    }


def get_closure_recommendation(db: Session, ticket_id: int, current_user: User):
    ticket = get_ticket_for_agent_ai(db, ticket_id, current_user)
    context = build_ticket_context(db, ticket)

    result = generate_closure_recommendation(
        ticket_context=context,
        ticket_status=ticket.status,
    )

    return {
        "ticket_id": ticket.id,
        "can_close": result["can_close"],
        "reason": result["reason"],
    }


def get_similar_resolved_tickets(db: Session, ticket_id: int, current_user: User):
    ticket = get_ticket_for_agent_ai(db, ticket_id, current_user)

    results = get_similar_resolved_tickets_for_ticket(ticket)

    return {
        "ticket_id": ticket.id,
        "similar_resolved_tickets": results,
    }


def get_full_agent_assistant(db: Session, ticket_id: int, current_user: User):
    ticket = get_ticket_for_agent_ai(db, ticket_id, current_user)
    context = build_ticket_context(db, ticket)

    summary = generate_ticket_summary(context)
    suggested_reply = generate_reply_suggestion(context)

    escalation = generate_escalation_suggestion(
        ticket_context=context,
        ticket_status=ticket.status,
        priority=ticket.priority or "Medium",
        sla_status=ticket.sla_status or "SLA Active",
    )

    closure = generate_closure_recommendation(
        ticket_context=context,
        ticket_status=ticket.status,
    )

    similar_tickets = get_similar_resolved_tickets_for_ticket(ticket)

    return {
        "ticket_id": ticket.id,
        "summary": summary,
        "suggested_reply": suggested_reply,
        "should_escalate": escalation["should_escalate"],
        "recommended_level": escalation["recommended_level"],
        "escalation_reason": escalation["reason"],
        "can_close": closure["can_close"],
        "closure_reason": closure["reason"],
        "similar_resolved_tickets": similar_tickets,
    }