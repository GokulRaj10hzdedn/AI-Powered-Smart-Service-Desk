from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_db, require_admin
from app.models.user_model import User
from app.schemas.missing_kb_schema import (
    MissingKBStatusUpdateRequest,
    MissingKBTopicResponse
)
from app.services.missing_kb_service import (
    delete_missing_kb_topic,
    get_all_missing_kb_topics,
    get_open_missing_kb_topics,
    update_missing_kb_status
)


router = APIRouter(
    prefix="/api/missing-kb",
    tags=["Missing KB Topics"]
)


@router.get("/admin/all", response_model=list[MissingKBTopicResponse])
def admin_list_all_missing_kb_topics(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_missing_kb_topics(db)


@router.get("/admin/open", response_model=list[MissingKBTopicResponse])
def admin_list_open_missing_kb_topics(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_open_missing_kb_topics(db)


@router.patch("/admin/{topic_id}/status", response_model=MissingKBTopicResponse)
def admin_update_missing_kb_topic_status(
    topic_id: int,
    request: MissingKBStatusUpdateRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return update_missing_kb_status(db, topic_id, request.status)


@router.delete("/admin/{topic_id}")
def admin_delete_missing_kb_topic(
    topic_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return delete_missing_kb_topic(db, topic_id)