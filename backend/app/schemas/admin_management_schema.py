from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class AdminUserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    department: Optional[str] = None
    agent_level: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class UpdateUserStatusRequest(BaseModel):
    is_active: bool


class UpdateAgentRequest(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=100)
    department: Optional[str] = None
    agent_level: Optional[str] = None
    is_active: Optional[bool] = None


class UserTicketHistoryResponse(BaseModel):
    user_id: int
    full_name: str
    email: EmailStr
    total_tickets: int
    tickets: list


class AgentWorkloadResponse(BaseModel):
    agent_id: int
    full_name: str
    email: EmailStr
    department: Optional[str] = None
    agent_level: Optional[str] = None
    is_active: bool

    total_assigned_tickets: int
    active_tickets: int
    open_tickets: int
    in_progress_tickets: int
    waiting_for_user_tickets: int
    escalated_tickets: int
    resolved_tickets: int
    closed_tickets: int

    high_priority_tickets: int
    medium_priority_tickets: int
    low_priority_tickets: int

    average_rating: float
    total_feedbacks: int


class AdminManagementSummaryResponse(BaseModel):
    total_users: int
    active_users: int
    inactive_users: int

    total_agents: int
    active_agents: int
    inactive_agents: int

    it_agents: int
    hr_agents: int
    facilities_agents: int