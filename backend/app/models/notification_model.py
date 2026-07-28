from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.sql import func

from app.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)

    notification_type = Column(String(50), nullable=False)
    # ticket_created, ticket_assigned, agent_replied, user_replied,
    # ticket_closed, ticket_escalated, sla_near_breach, sla_breached

    related_ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=True)

    is_read = Column(Boolean, default=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())