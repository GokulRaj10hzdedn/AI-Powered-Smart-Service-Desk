from sqlalchemy.orm import Session

from app.models.audit_log_model import AuditLog
from app.models.user_model import User


def create_audit_log(
    db: Session,
    action: str,
    entity_type: str,
    description: str,
    actor: User | None = None,
    entity_id: int | None = None,
):
    audit_log = AuditLog(
        actor_id=actor.id if actor else None,
        actor_role=actor.role if actor else None,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        description=description,
    )

    db.add(audit_log)
    db.flush()

    return audit_log


def get_all_audit_logs(db: Session):
    return (
        db.query(AuditLog)
        .order_by(AuditLog.created_at.desc())
        .all()
    )


def get_audit_logs_by_action(db: Session, action: str):
    return (
        db.query(AuditLog)
        .filter(AuditLog.action == action)
        .order_by(AuditLog.created_at.desc())
        .all()
    )


def get_audit_logs_by_entity(db: Session, entity_type: str, entity_id: int):
    return (
        db.query(AuditLog)
        .filter(AuditLog.entity_type == entity_type)
        .filter(AuditLog.entity_id == entity_id)
        .order_by(AuditLog.created_at.desc())
        .all()
    )


def get_my_audit_logs(db: Session, current_user: User):
    return (
        db.query(AuditLog)
        .filter(AuditLog.actor_id == current_user.id)
        .order_by(AuditLog.created_at.desc())
        .all()
    )


def get_audit_log_summary(db: Session):
    logs = db.query(AuditLog).all()

    return {
        "total_logs": len(logs),
        "ticket_actions": len([
            log for log in logs
            if log.entity_type == "Ticket"
        ]),
        "faq_actions": len([
            log for log in logs
            if log.entity_type == "FAQ"
        ]),
        "kb_actions": len([
            log for log in logs
            if log.entity_type == "KnowledgeBaseDocument"
        ]),
        "feedback_actions": len([
            log for log in logs
            if log.entity_type == "Feedback"
        ]),
        "auth_actions": len([
            log for log in logs
            if log.entity_type in ["User", "Agent", "Admin"]
        ]),
    }