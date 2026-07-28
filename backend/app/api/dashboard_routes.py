from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db, require_admin, require_agent, require_user
from app.models.user_model import User
from app.schemas.dashboard_schema import (
    AdminDashboardResponse,
    AgentDashboardResponse,
    UserDashboardResponse,
)
from app.services.dashboard_service import (
    get_admin_dashboard,
    get_agent_dashboard,
    get_user_dashboard,
)


router = APIRouter(
    prefix="/api/dashboard",
    tags=["Dashboard and Analytics"]
)


@router.get("/user", response_model=UserDashboardResponse)
def user_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_user)
):
    try:
        return get_user_dashboard(db, current_user)
    except PermissionError as e:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e)
        )


@router.get("/agent", response_model=AgentDashboardResponse)
def agent_dashboard(
    db: Session = Depends(get_db),
    current_agent: User = Depends(require_agent)
):
    try:
        return get_agent_dashboard(db, current_agent)
    except PermissionError as e:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e)
        )


@router.get("/admin", response_model=AdminDashboardResponse)
def admin_dashboard(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    try:
        return get_admin_dashboard(db, current_admin)
    except PermissionError as e:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e)
        )