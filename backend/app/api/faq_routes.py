from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.dependencies import get_db, require_admin
from app.models.user_model import User
from app.schemas.faq_schema import FAQCreateRequest, FAQResponse, FAQUpdateRequest
from app.services.faq_service import (
    create_faq,
    delete_faq,
    get_active_faqs,
    get_all_faqs,
    search_faqs,
    update_faq
)
from app.services.audit_log_service import create_audit_log

router = APIRouter(
    prefix="/api/faqs",
    tags=["FAQs"]
)


@router.get("/", response_model=list[FAQResponse])
def list_active_faqs(db: Session = Depends(get_db)):
    return get_active_faqs(db)


@router.get("/search", response_model=list[FAQResponse])
def search_faq(
    q: str = Query("", description="Search keyword"),
    department: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    return search_faqs(db, q, department)


@router.get("/admin/all", response_model=list[FAQResponse])
def admin_list_all_faqs(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_faqs(db)


@router.post("/admin", response_model=FAQResponse)
def admin_create_faq(
    request: FAQCreateRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    # check 
    faq = create_faq(db, request)

    create_audit_log(
        db=db,
        actor=current_admin,
        action="faq_created",
        entity_type="FAQ",
        entity_id=faq.id,
        description=f"Admin created FAQ: {faq.question}"
    )

    db.commit()
    db.refresh(faq)

    return faq


@router.patch("/admin/{faq_id}", response_model=FAQResponse)
def admin_update_faq(
    faq_id: int,
    request: FAQUpdateRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    faq = update_faq(db, faq_id, request)

    create_audit_log(
        db=db,
        actor=current_admin,
        action="faq_updated",
        entity_type="FAQ",
        entity_id=faq.id,
        description=f"Admin updated FAQ: {faq.question}"
    )

    db.commit()
    db.refresh(faq)

    return faq


@router.delete("/admin/{faq_id}")
def admin_delete_faq(
    faq_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    result = delete_faq(db, faq_id)

    create_audit_log(
        db=db,
        actor=current_admin,
        action="faq_deleted",
        entity_type="FAQ",
        entity_id=faq_id,
        description=f"Admin deleted FAQ ID {faq_id}"
    )

    db.commit()

    return result