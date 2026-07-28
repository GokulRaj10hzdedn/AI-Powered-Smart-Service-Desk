from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class MissingKBTopicResponse(BaseModel):
    id: int
    question: str
    normalized_question: str
    department: Optional[str] = None
    count: int
    status: str
    latest_answer: Optional[str] = None
    confidence: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class MissingKBStatusUpdateRequest(BaseModel):
    status: str