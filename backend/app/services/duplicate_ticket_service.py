from sqlalchemy.orm import Session

from app.models.ticket_model import Ticket
from app.models.ticket_message_model import TicketMessage
from app.rag.ticket_vector_store import (
    add_ticket_to_vector_store,
    reset_ticket_vector_store,
    search_similar_tickets
)


SIMILARITY_THRESHOLD = 0.70


def get_ticket_solution_text(ticket: Ticket):
    """
    Simple solution extraction:
    use the last non-internal message from agent/admin as solution.
    """

    if not ticket.messages:
        return None

    visible_messages = [
        message for message in ticket.messages
        if not message.is_internal_note
    ]

    if not visible_messages:
        return None

    # Prefer latest message from agent/admin
    for message in reversed(visible_messages):
        if message.sender and message.sender.role in ["agent", "admin"]:
            return message.message

    # Fallback to last visible message
    return visible_messages[-1].message


def index_resolved_ticket(db: Session, ticket: Ticket):
    if ticket.status not in ["Resolved", "Closed"]:
        return None

    solution = get_ticket_solution_text(ticket)

    if not solution:
        solution = "No solution message available."

    ticket_data = {
        "ticket_id": ticket.id,
        "subject": ticket.subject,
        "description": ticket.description,
        "solution": solution,
        "request_type": ticket.request_type,
        "priority": ticket.priority
    }

    add_ticket_to_vector_store(ticket_data)

    return ticket_data


def check_duplicate_ticket(subject: str, description: str):
    query_text = f"""
Subject: {subject}
Description: {description}
"""

    results = search_similar_tickets(query_text, top_k=3)

    strong_matches = [
        item for item in results
        if item.get("similarity_score", 0) >= SIMILARITY_THRESHOLD
    ]

    if strong_matches:
        return {
            "is_duplicate_possible": True,
            "message": "Similar resolved ticket found. Please try the suggested solution before creating a new ticket.",
            "similar_tickets": strong_matches
        }

    return {
        "is_duplicate_possible": False,
        "message": "No strong duplicate ticket found. You can create a new ticket.",
        "similar_tickets": results
    }


def rebuild_ticket_vector_store_from_db(db: Session):
    reset_ticket_vector_store()

    resolved_tickets = (
        db.query(Ticket)
        .filter(Ticket.status.in_(["Resolved", "Closed"]))
        .all()
    )

    indexed_count = 0

    for ticket in resolved_tickets:
        indexed_ticket = index_resolved_ticket(db, ticket)

        if indexed_ticket:
            indexed_count += 1

    return {
        "success": True,
        "message": "Ticket vector store rebuilt successfully",
        "indexed_count": indexed_count
    }