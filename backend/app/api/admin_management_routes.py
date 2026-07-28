from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, require_admin
from app.models.user_model import User
from app.schemas.admin_management_schema import (
    AdminManagementSummaryResponse,
    AdminUserResponse,
    AgentWorkloadResponse,
    UpdateAgentRequest,
    UpdateUserStatusRequest,
    UserTicketHistoryResponse,
)
from app.services.admin_management_service import (
    get_admin_management_summary,
    get_agent_workload,
    get_all_admins,
    get_all_agent_workloads,
    get_all_agents,
    get_all_users,
    get_user_ticket_history,
    search_agents,
    search_users,
    update_agent_details,
    update_user_active_status,
)


router = APIRouter(
    prefix="/api/admin-management",
    tags=["Admin User and Agent Management"]
)


@router.get("/summary", response_model=AdminManagementSummaryResponse)
def admin_management_summary(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_admin_management_summary(db)


@router.get("/users", response_model=list[AdminUserResponse])
def admin_list_users(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_users(db)


@router.get("/users/search", response_model=list[AdminUserResponse])
def admin_search_users(
    q: str = Query(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return search_users(db, q)


@router.patch("/users/{user_id}/status", response_model=AdminUserResponse)
def admin_update_user_status(
    user_id: int,
    request: UpdateUserStatusRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return update_user_active_status(
        db=db,
        user_id=user_id,
        is_active=request.is_active,
        current_admin=current_admin
    )


@router.get("/users/{user_id}/tickets", response_model=UserTicketHistoryResponse)
def admin_user_ticket_history(
    user_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_user_ticket_history(db, user_id)


@router.get("/agents", response_model=list[AdminUserResponse])
def admin_list_agents(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_agents(db)


@router.get("/agents/search", response_model=list[AdminUserResponse])
def admin_search_agents(
    q: str = Query(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return search_agents(db, q)


@router.patch("/agents/{agent_id}", response_model=AdminUserResponse)
def admin_update_agent(
    agent_id: int,
    request: UpdateAgentRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return update_agent_details(
        db=db,
        agent_id=agent_id,
        full_name=request.full_name,
        department=request.department,
        agent_level=request.agent_level,
        is_active=request.is_active,
        current_admin=current_admin
    )


@router.get("/agents/{agent_id}/workload", response_model=AgentWorkloadResponse)
def admin_agent_workload(
    agent_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_agent_workload(db, agent_id)


@router.get("/agents-workload", response_model=list[AgentWorkloadResponse])
def admin_all_agent_workloads(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_agent_workloads(db)


@router.get("/admins", response_model=list[AdminUserResponse])
def admin_list_admins(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_admins(db)