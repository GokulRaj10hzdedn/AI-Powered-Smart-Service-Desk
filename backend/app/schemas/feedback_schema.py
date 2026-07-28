from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class FeedbackCreateRequest(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None


class FeedbackResponse(BaseModel):
    id: int
    ticket_id: int
    user_id: int
    agent_id: Optional[int] = None
    rating: int
    comment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AgentRatingResponse(BaseModel):
    agent_id: int
    agent_name: str
    department: Optional[str] = None
    total_feedbacks: int
    average_rating: float


class FeedbackSummaryResponse(BaseModel):
    total_feedbacks: int
    average_rating: float
    five_star_count: int
    four_star_count: int
    three_star_count: int
    two_star_count: int
    one_star_count: int