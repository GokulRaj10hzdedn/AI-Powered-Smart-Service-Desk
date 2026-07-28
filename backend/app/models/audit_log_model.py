from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)

    actor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    actor_role = Column(String(50), nullable=True)

    action = Column(String(100), nullable=False)
    # ticket_created, ticket_replied, ticket_status_updated,
    # ticket_escalated, faq_created, kb_uploaded, feedback_submitted

    entity_type = Column(String(100), nullable=False)
    # Ticket, FAQ, KnowledgeBaseDocument, Feedback, User, Agent

    entity_id = Column(Integer, nullable=True)

    description = Column(Text, nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())