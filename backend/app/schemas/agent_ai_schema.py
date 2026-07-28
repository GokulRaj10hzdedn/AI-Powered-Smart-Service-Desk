from typing import List, Optional

from pydantic import BaseModel


class SimilarResolvedTicketResponse(BaseModel):
    ticket_id: int
    subject: str
    description: str
    solution: Optional[str] = None
    request_type: Optional[str] = None
    priority: Optional[str] = None
    similarity_score: float


class TicketSummaryResponse(BaseModel):
    ticket_id: int
    summary: str


class ReplySuggestionResponse(BaseModel):
    ticket_id: int
    suggested_reply: str


class EscalationSuggestionResponse(BaseModel):
    ticket_id: int
    should_escalate: bool
    recommended_level: str
    reason: str


class ClosureRecommendationResponse(BaseModel):
    ticket_id: int
    can_close: bool
    reason: str


class AgentAssistantFullResponse(BaseModel):
    ticket_id: int
    summary: str
    suggested_reply: str
    should_escalate: bool
    recommended_level: str
    escalation_reason: str
    can_close: bool
    closure_reason: str
    similar_resolved_tickets: List[SimilarResolvedTicketResponse]