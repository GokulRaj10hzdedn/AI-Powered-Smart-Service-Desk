from sqlalchemy.orm import Session

from app.models.faq_model import FAQ
from app.models.feedback_model import Feedback
from app.models.kb_model import KnowledgeBaseDocument
from app.models.missing_kb_model import MissingKBTopic
from app.models.ticket_model import Ticket
from app.models.user_model import User
from app.services.sla_service import calculate_sla_status


ACTIVE_STATUSES = [
    "Open",
    "Assigned",
    "In Progress",
    "Waiting for User",
    "Escalated"
]


def refresh_ticket_sla(db: Session, ticket: Ticket):
    latest_status = calculate_sla_status(ticket.sla_due_at, ticket.status)

    if latest_status and latest_status != ticket.sla_status:
        ticket.sla_status = latest_status
        db.commit()
        db.refresh(ticket)

    return ticket


def refresh_all_active_sla(db: Session):
    tickets = (
        db.query(Ticket)
        .filter(Ticket.status.in_(ACTIVE_STATUSES))
        .all()
    )

    for ticket in tickets:
        refresh_ticket_sla(db, ticket)


def count_tickets_by_status(tickets, status: str):
    return len([ticket for ticket in tickets if ticket.status == status])


def count_tickets_by_priority(tickets, priority: str):
    return len([ticket for ticket in tickets if ticket.priority == priority])


def count_tickets_by_sla(tickets, sla_status: str):
    return len([ticket for ticket in tickets if ticket.sla_status == sla_status])


def calculate_average_rating(feedbacks):
    if not feedbacks:
        return 0.0

    return round(sum(item.rating for item in feedbacks) / len(feedbacks), 2)


def get_user_dashboard(db: Session, current_user: User):
    if current_user.role != "user":
        raise PermissionError("Only users can access user dashboard")

    tickets = (
        db.query(Ticket)
        .filter(Ticket.created_by_id == current_user.id)
        .order_by(Ticket.created_at.desc())
        .all()
    )

    for ticket in tickets:
        refresh_ticket_sla(db, ticket)

    recent_tickets = tickets[:5]

    return {
        "total_tickets": len(tickets),
        "open_tickets": count_tickets_by_status(tickets, "Open"),
        "in_progress_tickets": count_tickets_by_status(tickets, "In Progress"),
        "resolved_tickets": count_tickets_by_status(tickets, "Resolved"),
        "closed_tickets": count_tickets_by_status(tickets, "Closed"),
        "escalated_tickets": count_tickets_by_status(tickets, "Escalated"),
        "recent_tickets": [
            {
                "id": ticket.id,
                "subject": ticket.subject,
                "status": ticket.status,
                "request_type": ticket.request_type,
                "priority": ticket.priority,
                "sla_status": ticket.sla_status,
                "created_at": ticket.created_at,
            }
            for ticket in recent_tickets
        ]
    }


def get_agent_dashboard(db: Session, current_user: User):
    if current_user.role != "agent":
        raise PermissionError("Only agents can access agent dashboard")

    assigned_tickets = (
        db.query(Ticket)
        .filter(Ticket.assigned_to_id == current_user.id)
        .order_by(Ticket.created_at.desc())
        .all()
    )

    for ticket in assigned_tickets:
        refresh_ticket_sla(db, ticket)

    feedbacks = (
        db.query(Feedback)
        .filter(Feedback.agent_id == current_user.id)
        .all()
    )

    recent_assigned_tickets = assigned_tickets[:5]

    return {
        "assigned_tickets": len(assigned_tickets),

        "open_tickets": count_tickets_by_status(assigned_tickets, "Open"),
        "in_progress_tickets": count_tickets_by_status(assigned_tickets, "In Progress"),
        "waiting_for_user_tickets": count_tickets_by_status(assigned_tickets, "Waiting for User"),
        "escalated_tickets": count_tickets_by_status(assigned_tickets, "Escalated"),
        "resolved_tickets": count_tickets_by_status(assigned_tickets, "Resolved"),
        "closed_tickets": count_tickets_by_status(assigned_tickets, "Closed"),

        "high_priority_tickets": count_tickets_by_priority(assigned_tickets, "High"),
        "medium_priority_tickets": count_tickets_by_priority(assigned_tickets, "Medium"),
        "low_priority_tickets": count_tickets_by_priority(assigned_tickets, "Low"),

        "sla_active": count_tickets_by_sla(assigned_tickets, "SLA Active"),
        "sla_near_breach": count_tickets_by_sla(assigned_tickets, "SLA Near Breach"),
        "sla_breached": count_tickets_by_sla(assigned_tickets, "SLA Breached"),

        "average_rating": calculate_average_rating(feedbacks),
        "total_feedbacks": len(feedbacks),

        "recent_assigned_tickets": [
            {
                "id": ticket.id,
                "subject": ticket.subject,
                "status": ticket.status,
                "request_type": ticket.request_type,
                "priority": ticket.priority,
                "sla_status": ticket.sla_status,
                "created_at": ticket.created_at,
            }
            for ticket in recent_assigned_tickets
        ]
    }


def get_department_ticket_counts(tickets):
    departments = ["IT", "HR", "Facilities", "General"]

    return [
        {
            "department": department,
            "count": len([ticket for ticket in tickets if ticket.request_type == department])
        }
        for department in departments
    ]


def get_priority_ticket_counts(tickets):
    priorities = ["High", "Medium", "Low"]

    return [
        {
            "priority": priority,
            "count": len([ticket for ticket in tickets if ticket.priority == priority])
        }
        for priority in priorities
    ]


def get_status_ticket_counts(tickets):
    statuses = [
        "Open",
        "Assigned",
        "In Progress",
        "Waiting for User",
        "Escalated",
        "Resolved",
        "Closed"
    ]

    return [
        {
            "status": status,
            "count": len([ticket for ticket in tickets if ticket.status == status])
        }
        for status in statuses
    ]


def get_agent_performance(db: Session):
    agents = (
        db.query(User)
        .filter(User.role == "agent")
        .all()
    )

    performance = []

    for agent in agents:
        assigned_tickets = (
            db.query(Ticket)
            .filter(Ticket.assigned_to_id == agent.id)
            .all()
        )

        feedbacks = (
            db.query(Feedback)
            .filter(Feedback.agent_id == agent.id)
            .all()
        )

        performance.append({
            "agent_id": agent.id,
            "agent_name": agent.full_name,
            "department": agent.department,
            "assigned_tickets": len(assigned_tickets),
            "closed_tickets": count_tickets_by_status(assigned_tickets, "Closed"),
            "escalated_tickets": count_tickets_by_status(assigned_tickets, "Escalated"),
            "total_feedbacks": len(feedbacks),
            "average_rating": calculate_average_rating(feedbacks),
        })

    performance.sort(key=lambda item: item["average_rating"], reverse=True)

    return performance


def get_admin_dashboard(db: Session, current_user: User):
    if current_user.role != "admin":
        raise PermissionError("Only admins can access admin dashboard")

    refresh_all_active_sla(db)

    users = db.query(User).all()
    tickets = db.query(Ticket).all()
    feedbacks = db.query(Feedback).all()

    total_faqs = db.query(FAQ).count()
    total_kb_documents = db.query(KnowledgeBaseDocument).count()
    open_missing_kb_topics = (
        db.query(MissingKBTopic)
        .filter(MissingKBTopic.status == "Open")
        .count()
    )

    return {
        "total_users": len([user for user in users if user.role == "user"]),
        "total_agents": len([user for user in users if user.role == "agent"]),
        "total_admins": len([user for user in users if user.role == "admin"]),

        "total_tickets": len(tickets),
        "open_tickets": count_tickets_by_status(tickets, "Open"),
        "assigned_tickets": count_tickets_by_status(tickets, "Assigned"),
        "in_progress_tickets": count_tickets_by_status(tickets, "In Progress"),
        "waiting_for_user_tickets": count_tickets_by_status(tickets, "Waiting for User"),
        "escalated_tickets": count_tickets_by_status(tickets, "Escalated"),
        "resolved_tickets": count_tickets_by_status(tickets, "Resolved"),
        "closed_tickets": count_tickets_by_status(tickets, "Closed"),

        "high_priority_tickets": count_tickets_by_priority(tickets, "High"),
        "medium_priority_tickets": count_tickets_by_priority(tickets, "Medium"),
        "low_priority_tickets": count_tickets_by_priority(tickets, "Low"),

        "sla_active": count_tickets_by_sla(tickets, "SLA Active"),
        "sla_near_breach": count_tickets_by_sla(tickets, "SLA Near Breach"),
        "sla_breached": count_tickets_by_sla(tickets, "SLA Breached"),

        "total_faqs": total_faqs,
        "total_kb_documents": total_kb_documents,
        "open_missing_kb_topics": open_missing_kb_topics,
        "total_feedbacks": len(feedbacks),
        "average_rating": calculate_average_rating(feedbacks),

        "department_ticket_counts": get_department_ticket_counts(tickets),
        "priority_ticket_counts": get_priority_ticket_counts(tickets),
        "status_ticket_counts": get_status_ticket_counts(tickets),
        "agent_performance": get_agent_performance(db),
    }