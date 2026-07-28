from sqlalchemy.orm import Session

from app.models.notification_model import Notification
from app.models.user_model import User


def create_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    notification_type: str,
    related_ticket_id: int | None = None,
):
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message,
        notification_type=notification_type,
        related_ticket_id=related_ticket_id,
        is_read=False,
    )

    db.add(notification)
    db.flush()

    return notification


def notify_admins(
    db: Session,
    title: str,
    message: str,
    notification_type: str,
    related_ticket_id: int | None = None,
):
    admins = (
        db.query(User)
        .filter(User.role == "admin")
        .filter(User.is_active == True)
        .all()
    )

    notifications = []

    for admin in admins:
        notification = create_notification(
            db=db,
            user_id=admin.id,
            title=title,
            message=message,
            notification_type=notification_type,
            related_ticket_id=related_ticket_id,
        )
        notifications.append(notification)

    return notifications


def notify_department_agents(
    db: Session,
    department: str,
    title: str,
    message: str,
    notification_type: str,
    related_ticket_id: int | None = None,
):
    agents = (
        db.query(User)
        .filter(User.role == "agent")
        .filter(User.department == department)
        .filter(User.is_active == True)
        .all()
    )

    notifications = []

    for agent in agents:
        notification = create_notification(
            db=db,
            user_id=agent.id,
            title=title,
            message=message,
            notification_type=notification_type,
            related_ticket_id=related_ticket_id,
        )
        notifications.append(notification)

    return notifications


def get_my_notifications(db: Session, current_user: User):
    return (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .all()
    )


def get_unread_notifications(db: Session, current_user: User):
    return (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .filter(Notification.is_read == False)
        .order_by(Notification.created_at.desc())
        .all()
    )


def get_unread_notification_count(db: Session, current_user: User):
    count = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .filter(Notification.is_read == False)
        .count()
    )

    return {
        "unread_count": count
    }


def mark_notification_as_read(
    db: Session,
    notification_id: int,
    current_user: User
):
    notification = (
        db.query(Notification)
        .filter(Notification.id == notification_id)
        .filter(Notification.user_id == current_user.id)
        .first()
    )

    if not notification:
        return None

    notification.is_read = True

    db.commit()
    db.refresh(notification)

    return notification


def mark_all_notifications_as_read(db: Session, current_user: User):
    notifications = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .filter(Notification.is_read == False)
        .all()
    )

    for notification in notifications:
        notification.is_read = True

    db.commit()

    return {
        "success": True,
        "message": "All notifications marked as read",
        "updated_count": len(notifications)
    }


def delete_my_notification(
    db: Session,
    notification_id: int,
    current_user: User
):
    notification = (
        db.query(Notification)
        .filter(Notification.id == notification_id)
        .filter(Notification.user_id == current_user.id)
        .first()
    )

    if not notification:
        return None

    db.delete(notification)
    db.commit()

    return {
        "success": True,
        "message": "Notification deleted successfully"
    }