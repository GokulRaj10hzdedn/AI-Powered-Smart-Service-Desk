from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class AuditLogResponse(BaseModel):
    id: int
    actor_id: Optional[int] = None
    actor_role: Optional[str] = None
    action: str
    entity_type: str
    entity_id: Optional[int] = None
    description: str
    created_at: datetime

    class Config:
        from_attributes = True


class AuditLogSummaryResponse(BaseModel):
    total_logs: int
    ticket_actions: int
    faq_actions: int
    kb_actions: int
    feedback_actions: int
    auth_actions: int