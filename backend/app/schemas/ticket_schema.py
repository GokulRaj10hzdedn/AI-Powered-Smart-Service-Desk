from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class TicketCreateRequest(BaseModel):
    subject: str = Field(..., min_length=3, max_length=200)
    description: str = Field(..., min_length=5)


class TicketUpdateStatusRequest(BaseModel):
    status: str


class TicketReplyRequest(BaseModel):
    message: str = Field(..., min_length=1)


class InternalNoteRequest(BaseModel):
    message: str = Field(..., min_length=1)


class AssignTicketRequest(BaseModel):
    agent_id: int


class EscalateTicketRequest(BaseModel):
    escalation_level: str = Field(..., min_length=2, max_length=20)
    reason: str = Field(..., min_length=3)


class TicketMessageResponse(BaseModel):
    id: int
    ticket_id: int
    sender_id: int
    message: str
    is_internal_note: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TicketResponse(BaseModel):
    id: int
    subject: str
    description: str
    status: str

    request_type: Optional[str] = None
    priority: Optional[str] = None
    ai_confidence: Optional[float] = None
    ai_reason: Optional[str] = None

    sla_status: Optional[str] = None
    sla_due_at: Optional[datetime] = None

    escalation_level: Optional[str] = None
    escalation_reason: Optional[str] = None
    escalated_at: Optional[datetime] = None

    created_by_id: int
    assigned_to_id: Optional[int] = None

    created_at: datetime
    updated_at: Optional[datetime] = None
    closed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class TicketDetailResponse(TicketResponse):
    messages: List[TicketMessageResponse] = []


class AgentQueueStatsResponse(BaseModel):
    department: str
    total_department_tickets: int
    assigned_to_me: int
    unassigned_tickets: int
    high_priority_tickets: int
    sla_active: int
    sla_near_breach: int
    sla_breached: int


class DuplicateTicketCheckRequest(BaseModel):
    subject: str = Field(..., min_length=3, max_length=200)
    description: str = Field(..., min_length=5)


class SimilarTicketResponse(BaseModel):
    ticket_id: int
    subject: str
    description: str
    solution: str | None = None
    request_type: str | None = None
    priority: str | None = None
    similarity_score: float


class DuplicateTicketCheckResponse(BaseModel):
    is_duplicate_possible: bool
    message: str
    similar_tickets: list[SimilarTicketResponse]