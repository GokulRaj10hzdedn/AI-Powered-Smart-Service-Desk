from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.feedback_model import Feedback
from app.models.ticket_model import Ticket
from app.models.user_model import User
from app.services.notification_service import create_notification, notify_admins
from app.services.audit_log_service import create_audit_log

def create_ticket_feedback(
    db: Session,
    ticket_id: int,
    rating: int,
    comment: str | None,
    current_user: User
):
    if current_user.role != "user":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only users can submit feedback"
        )

    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found"
        )

    if ticket.created_by_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can give feedback only for your own ticket"
        )

    if ticket.status != "Closed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Feedback can be submitted only after ticket is closed"
        )

    existing_feedback = (
        db.query(Feedback)
        .filter(Feedback.ticket_id == ticket_id)
        .first()
    )

    if existing_feedback:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Feedback already submitted for this ticket"
        )

    feedback = Feedback(
        ticket_id=ticket.id,
        user_id=current_user.id,
        agent_id=ticket.assigned_to_id,
        rating=rating,
        comment=comment
    )

    db.add(feedback)
    db.flush()

    if ticket.assigned_to_id:
        create_notification(
            db=db,
            user_id=ticket.assigned_to_id,
            title="New feedback received",
            message=f"You received {rating}/5 rating for ticket: {ticket.subject}",
            notification_type="feedback_received",
            related_ticket_id=ticket.id
        )

    notify_admins(
        db=db,
        title="New ticket feedback",
        message=f"User submitted {rating}/5 feedback for ticket: {ticket.subject}",
        notification_type="feedback_received",
        related_ticket_id=ticket.id
    )

    create_audit_log(
        db=db,
        actor=current_user,
        action="feedback_submitted",
        entity_type="Feedback",
        entity_id=feedback.id,
        description=f"User submitted {rating}/5 feedback for ticket ID {ticket.id}"
    )
    db.commit()
    db.refresh(feedback)

    return feedback


def get_my_feedbacks(db: Session, current_user: User):
    if current_user.role != "user":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only users can view their submitted feedback"
        )

    return (
        db.query(Feedback)
        .filter(Feedback.user_id == current_user.id)
        .order_by(Feedback.created_at.desc())
        .all()
    )


def get_agent_own_feedbacks(db: Session, current_user: User):
    if current_user.role != "agent":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only agents can view their feedback"
        )

    return (
        db.query(Feedback)
        .filter(Feedback.agent_id == current_user.id)
        .order_by(Feedback.created_at.desc())
        .all()
    )


def get_all_feedbacks_for_admin(db: Session):
    return (
        db.query(Feedback)
        .order_by(Feedback.created_at.desc())
        .all()
    )


def get_agent_rating_summary(db: Session):
    agents = (
        db.query(User)
        .filter(User.role == "agent")
        .all()
    )

    results = []

    for agent in agents:
        feedbacks = (
            db.query(Feedback)
            .filter(Feedback.agent_id == agent.id)
            .all()
        )

        total_feedbacks = len(feedbacks)

        if total_feedbacks == 0:
            average_rating = 0.0
        else:
            average_rating = sum(item.rating for item in feedbacks) / total_feedbacks

        results.append({
            "agent_id": agent.id,
            "agent_name": agent.full_name,
            "department": agent.department,
            "total_feedbacks": total_feedbacks,
            "average_rating": round(average_rating, 2)
        })

    results.sort(key=lambda item: item["average_rating"], reverse=True)

    return results


def get_feedback_summary(db: Session):
    feedbacks = db.query(Feedback).all()

    total_feedbacks = len(feedbacks)

    if total_feedbacks == 0:
        average_rating = 0.0
    else:
        average_rating = sum(item.rating for item in feedbacks) / total_feedbacks

    return {
        "total_feedbacks": total_feedbacks,
        "average_rating": round(average_rating, 2),
        "five_star_count": len([item for item in feedbacks if item.rating == 5]),
        "four_star_count": len([item for item in feedbacks if item.rating == 4]),
        "three_star_count": len([item for item in feedbacks if item.rating == 3]),
        "two_star_count": len([item for item in feedbacks if item.rating == 2]),
        "one_star_count": len([item for item in feedbacks if item.rating == 1]),
    }


def get_low_rating_feedbacks(db: Session):
    return (
        db.query(Feedback)
        .filter(Feedback.rating <= 2)
        .order_by(Feedback.created_at.desc())
        .all()
    )