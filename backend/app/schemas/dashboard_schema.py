from typing import List, Optional

from pydantic import BaseModel


class UserDashboardResponse(BaseModel):
    total_tickets: int
    open_tickets: int
    in_progress_tickets: int
    resolved_tickets: int
    closed_tickets: int
    escalated_tickets: int
    recent_tickets: list


class AgentDashboardResponse(BaseModel):
    assigned_tickets: int
    open_tickets: int
    in_progress_tickets: int
    waiting_for_user_tickets: int
    escalated_tickets: int
    resolved_tickets: int
    closed_tickets: int

    high_priority_tickets: int
    medium_priority_tickets: int
    low_priority_tickets: int

    sla_active: int
    sla_near_breach: int
    sla_breached: int

    average_rating: float
    total_feedbacks: int

    recent_assigned_tickets: list


class DepartmentTicketCount(BaseModel):
    department: str
    count: int


class PriorityTicketCount(BaseModel):
    priority: str
    count: int


class StatusTicketCount(BaseModel):
    status: str
    count: int


class AgentPerformanceResponse(BaseModel):
    agent_id: int
    agent_name: str
    department: Optional[str] = None
    assigned_tickets: int
    closed_tickets: int
    escalated_tickets: int
    total_feedbacks: int
    average_rating: float


class AdminDashboardResponse(BaseModel):
    total_users: int
    total_agents: int
    total_admins: int

    total_tickets: int
    open_tickets: int
    assigned_tickets: int
    in_progress_tickets: int
    waiting_for_user_tickets: int
    escalated_tickets: int
    resolved_tickets: int
    closed_tickets: int

    high_priority_tickets: int
    medium_priority_tickets: int
    low_priority_tickets: int

    sla_active: int
    sla_near_breach: int
    sla_breached: int

    total_faqs: int
    total_kb_documents: int
    open_missing_kb_topics: int
    total_feedbacks: int
    average_rating: float

    department_ticket_counts: List[DepartmentTicketCount]
    priority_ticket_counts: List[PriorityTicketCount]
    status_ticket_counts: List[StatusTicketCount]
    agent_performance: List[AgentPerformanceResponse]