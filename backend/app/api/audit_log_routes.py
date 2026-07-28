from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db, require_admin
from app.models.user_model import User
from app.schemas.audit_log_schema import (
    AuditLogResponse,
    AuditLogSummaryResponse,
)
from app.services.audit_log_service import (
    get_all_audit_logs,
    get_audit_log_summary,
    get_audit_logs_by_action,
    get_audit_logs_by_entity,
    get_my_audit_logs,
)


router = APIRouter(
    prefix="/api/audit-logs",
    tags=["Audit Logs"]
)


@router.get("/admin/all", response_model=list[AuditLogResponse])
def admin_list_all_audit_logs(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_audit_logs(db)


@router.get("/admin/summary", response_model=AuditLogSummaryResponse)
def admin_audit_log_summary(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_audit_log_summary(db)


@router.get("/admin/by-action", response_model=list[AuditLogResponse])
def admin_audit_logs_by_action(
    action: str = Query(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_audit_logs_by_action(db, action)


@router.get("/admin/by-entity", response_model=list[AuditLogResponse])
def admin_audit_logs_by_entity(
    entity_type: str = Query(...),
    entity_id: int = Query(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_audit_logs_by_entity(db, entity_type, entity_id)


@router.get("/my", response_model=list[AuditLogResponse])
def my_audit_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_my_audit_logs(db, current_user)