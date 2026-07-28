from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.ticket_model import Ticket
from app.models.user_model import User


ACTIVE_TICKET_STATUSES = [
    "Open",
    "Assigned",
    "In Progress",
    "Waiting for User",
    "Escalated"
]


def find_best_agent_for_ticket(db: Session, request_type: str):
    if not request_type:
        return None

    agents = (
        db.query(User)
        .filter(User.role == "agent")
        .filter(User.department == request_type)
        .filter(User.is_active == True)
        .all()
    )

    if not agents:
        return None

    best_agent = None
    lowest_open_count = None

    for agent in agents:
        open_count = (
            db.query(func.count(Ticket.id))
            .filter(Ticket.assigned_to_id == agent.id)
            .filter(Ticket.status.in_(ACTIVE_TICKET_STATUSES))
            .scalar()
        )

        if lowest_open_count is None or open_count < lowest_open_count:
            lowest_open_count = open_count
            best_agent = agent

    return best_agent


def auto_assign_ticket(db: Session, ticket: Ticket):
    best_agent = find_best_agent_for_ticket(db, ticket.request_type)

    if not best_agent:
        ticket.status = "Open"
        ticket.assigned_to_id = None
        return ticket

    ticket.assigned_to_id = best_agent.id
    ticket.status = "Assigned"

    return ticket