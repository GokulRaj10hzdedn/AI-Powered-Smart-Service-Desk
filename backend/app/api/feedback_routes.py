from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db, require_admin, require_agent
from app.models.user_model import User
from app.schemas.feedback_schema import (
    AgentRatingResponse,
    FeedbackCreateRequest,
    FeedbackResponse,
    FeedbackSummaryResponse,
)
from app.services.feedback_service import (
    create_ticket_feedback,
    get_agent_own_feedbacks,
    get_agent_rating_summary,
    get_all_feedbacks_for_admin,
    get_feedback_summary,
    get_low_rating_feedbacks,
    get_my_feedbacks,
)


router = APIRouter(
    prefix="/api/feedback",
    tags=["Feedback and Ratings"]
)


@router.post("/ticket/{ticket_id}", response_model=FeedbackResponse)
def submit_ticket_feedback(
    ticket_id: int,
    request: FeedbackCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return create_ticket_feedback(
        db=db,
        ticket_id=ticket_id,
        rating=request.rating,
        comment=request.comment,
        current_user=current_user
    )


@router.get("/my", response_model=list[FeedbackResponse])
def list_my_feedbacks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_my_feedbacks(db, current_user)


@router.get("/agent/my", response_model=list[FeedbackResponse])
def list_agent_own_feedbacks(
    db: Session = Depends(get_db),
    current_agent: User = Depends(require_agent)
):
    return get_agent_own_feedbacks(db, current_agent)


@router.get("/admin/all", response_model=list[FeedbackResponse])
def admin_list_all_feedbacks(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_feedbacks_for_admin(db)


@router.get("/admin/agent-ratings", response_model=list[AgentRatingResponse])
def admin_agent_rating_summary(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_agent_rating_summary(db)


@router.get("/admin/summary", response_model=FeedbackSummaryResponse)
def admin_feedback_summary(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_feedback_summary(db)


@router.get("/admin/low-ratings", response_model=list[FeedbackResponse])
def admin_low_rating_feedbacks(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_low_rating_feedbacks(db)