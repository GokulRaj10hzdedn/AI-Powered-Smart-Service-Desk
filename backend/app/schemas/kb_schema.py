from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class KBDocumentResponse(BaseModel):
    id: int
    title: str
    department: str
    file_name: str
    file_path: str
    file_type: str
    created_at: datetime

    class Config:
        from_attributes = True


class RAGQueryRequest(BaseModel):
    question: str = Field(..., min_length=3)


class RAGSourceResponse(BaseModel):
    document_id: Optional[int] = None
    title: Optional[str] = None
    department: Optional[str] = None
    chunk: str
    similarity_score: float


class RAGQueryResponse(BaseModel):
    success: bool
    question: str
    answer: str
    confidence: float
    sources: List[RAGSourceResponse]
    should_record_missing_kb: bool = False