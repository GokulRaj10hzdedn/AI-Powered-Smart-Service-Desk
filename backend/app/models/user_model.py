from sqlalchemy import Boolean, Column, DateTime, Integer, String
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)

    role = Column(String(20), nullable=False, default="user")
    # roles: user, agent, admin

    department = Column(String(50), nullable=True)
    # for agents: IT, HR, Facilities

    agent_level = Column(String(50), nullable=True)
    # for agents: L1, L2, Manager

    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    created_tickets = relationship(
        "Ticket",
        foreign_keys="Ticket.created_by_id",
        back_populates="created_by"
    )

    assigned_tickets = relationship(
        "Ticket",
        foreign_keys="Ticket.assigned_to_id",
        back_populates="assigned_to"
    )

    ticket_messages = relationship(
        "TicketMessage",
        back_populates="sender"
    )