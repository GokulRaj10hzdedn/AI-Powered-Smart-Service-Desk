from datetime import timedelta

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.config import settings
from app.models.user_model import User
from app.schemas.auth_schema import CreateAgentRequest, RegisterRequest
from app.utils.jwt_handler import create_access_token
from app.utils.password_hashing import hash_password, verify_password
from app.services.audit_log_service import create_audit_log

def get_user_by_email(db: Session, email: str):
    return db.query(User).filter(User.email == email).first()


def register_user(db: Session, request: RegisterRequest):
    existing_user = get_user_by_email(db, request.email)

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    new_user = User(
        full_name=request.full_name,
        email=request.email,
        password_hash=hash_password(request.password),
        role="user",
        is_active=True
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    create_audit_log(
        db=db,
        actor=new_user,
        action="user_registered",
        entity_type="User",
        entity_id=new_user.id,
        description=f"New user registered: {new_user.email}"
    )

    db.commit()

    return new_user


def create_agent(db: Session, request: CreateAgentRequest):
    existing_user = get_user_by_email(db, request.email)

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    allowed_departments = ["IT", "HR", "Facilities"]
    allowed_levels = ["L1", "L2", "Manager"]

    if request.department not in allowed_departments:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid department. Use IT, HR, or Facilities"
        )

    if request.agent_level not in allowed_levels:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid agent level. Use L1, L2, or Manager"
        )

    new_agent = User(
        full_name=request.full_name,
        email=request.email,
        password_hash=hash_password(request.password),
        role="agent",
        department=request.department,
        agent_level=request.agent_level,
        is_active=True
    )

    db.add(new_agent)
    db.commit()
    db.refresh(new_agent)

    create_audit_log(
        db=db,
        actor=new_agent,
        action="agent_created",
        entity_type="Agent",
        entity_id=new_agent.id,
        description=f"New agent created: {new_agent.email}, department: {new_agent.department}"
    )

    db.commit()

    return new_agent


def create_default_admin(db: Session):
    admin_email = "admin@smartdesk.com"
    existing_admin = get_user_by_email(db, admin_email)

    if existing_admin:
        return existing_admin

    admin = User(
        full_name="System Admin",
        email=admin_email,
        password_hash=hash_password("admin123"),
        role="admin",
        is_active=True
    )

    db.add(admin)
    db.commit()
    db.refresh(admin)

    return admin


def authenticate_user(db: Session, email: str, password: str):
    user = get_user_by_email(db, email)

    if not user:
        return None

    if not verify_password(password, user.password_hash):
        return None

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive"
        )

    return user


def login_user(db: Session, email: str, password: str):
    user = authenticate_user(db, email, password)

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    access_token_expires = timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    access_token = create_access_token(
        data={
            "sub": user.email,
            "user_id": user.id,
            "role": user.role
        },
        expires_delta=access_token_expires
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }