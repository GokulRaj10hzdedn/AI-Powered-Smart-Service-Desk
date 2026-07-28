from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)

    subject = Column(String(200), nullable=False)
    description = Column(Text, nullable=False)

    status = Column(String(50), default="Open", nullable=False)
    # Open, Assigned, In Progress, Waiting for User, Escalated, Resolved, Closed

    request_type = Column(String(50), nullable=True)
    # IT, HR, Facilities

    priority = Column(String(50), nullable=True)
    # High, Medium, Low

    ai_confidence = Column(Float, nullable=True)
    ai_reason = Column(Text, nullable=True)

    sla_status = Column(String(50), nullable=True)
    # SLA Active, SLA Near Breach, SLA Breached, SLA Completed

    sla_due_at = Column(DateTime(timezone=True), nullable=True)

    escalation_level = Column(String(50), default="L1")
    # L1, L2, Admin

    escalation_reason = Column(Text, nullable=True)
    escalated_at = Column(DateTime(timezone=True), nullable=True)

    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assigned_to_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    closed_at = Column(DateTime(timezone=True), nullable=True)

    created_by = relationship(
        "User",
        foreign_keys=[created_by_id],
        back_populates="created_tickets"
    )

    assigned_to = relationship(
        "User",
        foreign_keys=[assigned_to_id],
        back_populates="assigned_tickets"
    )

    messages = relationship(
        "TicketMessage",
        back_populates="ticket",
        cascade="all, delete-orphan"
    )