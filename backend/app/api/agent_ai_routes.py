from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.user_model import User
from app.schemas.agent_ai_schema import (
    AgentAssistantFullResponse,
    ClosureRecommendationResponse,
    EscalationSuggestionResponse,
    ReplySuggestionResponse,
    TicketSummaryResponse,
)
from app.services.agent_ai_service import (
    get_closure_recommendation,
    get_escalation_suggestion,
    get_full_agent_assistant,
    get_reply_suggestion,
    get_ticket_summary,
)


router = APIRouter(
    prefix="/api/agent-ai",
    tags=["Agent AI Assistant"]
)


@router.get("/{ticket_id}/summary", response_model=TicketSummaryResponse)
def ai_ticket_summary(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_ticket_summary(db, ticket_id, current_user)


@router.get("/{ticket_id}/reply-suggestion", response_model=ReplySuggestionResponse)
def ai_reply_suggestion(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_reply_suggestion(db, ticket_id, current_user)


@router.get("/{ticket_id}/escalation-suggestion", response_model=EscalationSuggestionResponse)
def ai_escalation_suggestion(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_escalation_suggestion(db, ticket_id, current_user)


@router.get("/{ticket_id}/closure-recommendation", response_model=ClosureRecommendationResponse)
def ai_closure_recommendation(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_closure_recommendation(db, ticket_id, current_user)


@router.get("/{ticket_id}/full", response_model=AgentAssistantFullResponse)
def ai_full_agent_assistant(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_full_agent_assistant(db, ticket_id, current_user)