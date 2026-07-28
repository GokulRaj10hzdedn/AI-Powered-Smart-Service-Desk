from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.feedback_model import Feedback
from app.models.ticket_model import Ticket
from app.models.user_model import User
from app.services.audit_log_service import create_audit_log


ALLOWED_DEPARTMENTS = ["IT", "HR", "Facilities"]
ALLOWED_AGENT_LEVELS = ["L1", "L2", "Manager"]


ACTIVE_TICKET_STATUSES = [
    "Open",
    "Assigned",
    "In Progress",
    "Waiting for User",
    "Escalated"
]


def calculate_average_rating(feedbacks):
    if not feedbacks:
        return 0.0

    return round(sum(item.rating for item in feedbacks) / len(feedbacks), 2)


def count_by_status(tickets, status: str):
    return len([ticket for ticket in tickets if ticket.status == status])


def count_by_priority(tickets, priority: str):
    return len([ticket for ticket in tickets if ticket.priority == priority])


def get_all_users(db: Session):
    return (
        db.query(User)
        .filter(User.role == "user")
        .order_by(User.created_at.desc())
        .all()
    )


def get_all_agents(db: Session):
    return (
        db.query(User)
        .filter(User.role == "agent")
        .order_by(User.created_at.desc())
        .all()
    )


def get_all_admins(db: Session):
    return (
        db.query(User)
        .filter(User.role == "admin")
        .order_by(User.created_at.desc())
        .all()
    )


def search_users(db: Session, keyword: str):
    search_text = f"%{keyword}%"

    return (
        db.query(User)
        .filter(User.role == "user")
        .filter(
            (User.full_name.ilike(search_text)) |
            (User.email.ilike(search_text))
        )
        .order_by(User.created_at.desc())
        .all()
    )


def search_agents(db: Session, keyword: str):
    search_text = f"%{keyword}%"

    return (
        db.query(User)
        .filter(User.role == "agent")
        .filter(
            (User.full_name.ilike(search_text)) |
            (User.email.ilike(search_text)) |
            (User.department.ilike(search_text)) |
            (User.agent_level.ilike(search_text))
        )
        .order_by(User.created_at.desc())
        .all()
    )


def update_user_active_status(
    db: Session,
    user_id: int,
    is_active: bool,
    current_admin: User
):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .filter(User.role == "user")
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    user.is_active = is_active

    create_audit_log(
        db=db,
        actor=current_admin,
        action="user_status_updated",
        entity_type="User",
        entity_id=user.id,
        description=f"Admin updated user status to {is_active}: {user.email}"
    )

    db.commit()
    db.refresh(user)

    return user


def update_agent_details(
    db: Session,
    agent_id: int,
    full_name: str | None,
    department: str | None,
    agent_level: str | None,
    is_active: bool | None,
    current_admin: User
):
    agent = (
        db.query(User)
        .filter(User.id == agent_id)
        .filter(User.role == "agent")
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent not found"
        )

    if department is not None and department not in ALLOWED_DEPARTMENTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid department. Use IT, HR, or Facilities"
        )

    if agent_level is not None and agent_level not in ALLOWED_AGENT_LEVELS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid agent level. Use L1, L2, or Manager"
        )

    if full_name is not None:
        agent.full_name = full_name

    if department is not None:
        agent.department = department

    if agent_level is not None:
        agent.agent_level = agent_level

    if is_active is not None:
        agent.is_active = is_active

    create_audit_log(
        db=db,
        actor=current_admin,
        action="agent_updated",
        entity_type="Agent",
        entity_id=agent.id,
        description=f"Admin updated agent: {agent.email}"
    )

    db.commit()
    db.refresh(agent)

    return agent


def get_user_ticket_history(db: Session, user_id: int):
    user = (
        db.query(User)
        .filter(User.id == user_id)
        .filter(User.role == "user")
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    tickets = (
        db.query(Ticket)
        .filter(Ticket.created_by_id == user.id)
        .order_by(Ticket.created_at.desc())
        .all()
    )

    return {
        "user_id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "total_tickets": len(tickets),
        "tickets": [
            {
                "id": ticket.id,
                "subject": ticket.subject,
                "status": ticket.status,
                "request_type": ticket.request_type,
                "priority": ticket.priority,
                "sla_status": ticket.sla_status,
                "assigned_to_id": ticket.assigned_to_id,
                "created_at": ticket.created_at,
                "closed_at": ticket.closed_at,
            }
            for ticket in tickets
        ]
    }


def get_agent_workload(db: Session, agent_id: int):
    agent = (
        db.query(User)
        .filter(User.id == agent_id)
        .filter(User.role == "agent")
        .first()
    )

    if not agent:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Agent not found"
        )

    tickets = (
        db.query(Ticket)
        .filter(Ticket.assigned_to_id == agent.id)
        .all()
    )

    feedbacks = (
        db.query(Feedback)
        .filter(Feedback.agent_id == agent.id)
        .all()
    )

    active_tickets = [
        ticket for ticket in tickets
        if ticket.status in ACTIVE_TICKET_STATUSES
    ]

    return {
        "agent_id": agent.id,
        "full_name": agent.full_name,
        "email": agent.email,
        "department": agent.department,
        "agent_level": agent.agent_level,
        "is_active": agent.is_active,

        "total_assigned_tickets": len(tickets),
        "active_tickets": len(active_tickets),
        "open_tickets": count_by_status(tickets, "Open"),
        "in_progress_tickets": count_by_status(tickets, "In Progress"),
        "waiting_for_user_tickets": count_by_status(tickets, "Waiting for User"),
        "escalated_tickets": count_by_status(tickets, "Escalated"),
        "resolved_tickets": count_by_status(tickets, "Resolved"),
        "closed_tickets": count_by_status(tickets, "Closed"),

        "high_priority_tickets": count_by_priority(tickets, "High"),
        "medium_priority_tickets": count_by_priority(tickets, "Medium"),
        "low_priority_tickets": count_by_priority(tickets, "Low"),

        "average_rating": calculate_average_rating(feedbacks),
        "total_feedbacks": len(feedbacks),
    }


def get_all_agent_workloads(db: Session):
    agents = (
        db.query(User)
        .filter(User.role == "agent")
        .order_by(User.created_at.desc())
        .all()
    )

    return [
        get_agent_workload(db, agent.id)
        for agent in agents
    ]


def get_admin_management_summary(db: Session):
    users = db.query(User).filter(User.role == "user").all()
    agents = db.query(User).filter(User.role == "agent").all()

    return {
        "total_users": len(users),
        "active_users": len([user for user in users if user.is_active]),
        "inactive_users": len([user for user in users if not user.is_active]),

        "total_agents": len(agents),
        "active_agents": len([agent for agent in agents if agent.is_active]),
        "inactive_agents": len([agent for agent in agents if not agent.is_active]),

        "it_agents": len([agent for agent in agents if agent.department == "IT"]),
        "hr_agents": len([agent for agent in agents if agent.department == "HR"]),
        "facilities_agents": len([
            agent for agent in agents
            if agent.department == "Facilities"
        ]),
    }