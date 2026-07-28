from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class FAQCreateRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=300)
    answer: str = Field(..., min_length=3)
    department: str = "General"


class FAQUpdateRequest(BaseModel):
    question: Optional[str] = Field(None, min_length=3, max_length=300)
    answer: Optional[str] = Field(None, min_length=3)
    department: Optional[str] = None
    is_active: Optional[bool] = None


class FAQResponse(BaseModel):
    id: int
    question: str
    answer: str
    department: str
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True