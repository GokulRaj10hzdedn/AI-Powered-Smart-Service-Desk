from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user, require_admin
from app.models.user_model import User
from app.schemas.auth_schema import (
    CreateAgentRequest,
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse
)
from app.services.auth_service import create_agent, login_user, register_user


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


@router.post("/register", response_model=UserResponse)
def register(request: RegisterRequest, db: Session = Depends(get_db)):
    return register_user(db, request)


@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    return login_user(db, request.email, request.password)


@router.get("/me", response_model=UserResponse)
def get_my_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.post("/agents", response_model=UserResponse)
def create_agent_by_admin(
    request: CreateAgentRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return create_agent(db, request)


@router.get("/admin-only")
def admin_only_test(current_admin: User = Depends(require_admin)):
    return {
        "success": True,
        "message": "You are an admin",
        "admin": current_admin.email
    }