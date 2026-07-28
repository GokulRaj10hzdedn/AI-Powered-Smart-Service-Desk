from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.models.faq_model import FAQ
from app.schemas.faq_schema import FAQCreateRequest, FAQUpdateRequest
from app.services.audit_log_service import create_audit_log

ALLOWED_DEPARTMENTS = ["IT", "HR", "Facilities", "General"]


def create_faq(db: Session, request: FAQCreateRequest):
    if request.department not in ALLOWED_DEPARTMENTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid department. Use IT, HR, Facilities, or General"
        )

    faq = FAQ(
        question=request.question,
        answer=request.answer,
        department=request.department,
        is_active=True
    )

    db.add(faq)
    db.commit()
    db.refresh(faq)

    return faq


def get_all_faqs(db: Session):
    return db.query(FAQ).order_by(FAQ.created_at.desc()).all()


def get_active_faqs(db: Session):
    return (
        db.query(FAQ)
        .filter(FAQ.is_active == True)
        .order_by(FAQ.created_at.desc())
        .all()
    )


def search_faqs(db: Session, query: str, department: str | None = None):
    faq_query = db.query(FAQ).filter(FAQ.is_active == True)

    if department:
        faq_query = faq_query.filter(FAQ.department == department)

    if query:
        search_text = f"%{query}%"
        faq_query = faq_query.filter(
            or_(
                FAQ.question.ilike(search_text),
                FAQ.answer.ilike(search_text),
                FAQ.department.ilike(search_text)
            )
        )

    return faq_query.order_by(FAQ.created_at.desc()).all()


def update_faq(db: Session, faq_id: int, request: FAQUpdateRequest):
    faq = db.query(FAQ).filter(FAQ.id == faq_id).first()

    if not faq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="FAQ not found"
        )

    if request.department and request.department not in ALLOWED_DEPARTMENTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid department"
        )

    if request.question is not None:
        faq.question = request.question

    if request.answer is not None:
        faq.answer = request.answer

    if request.department is not None:
        faq.department = request.department

    if request.is_active is not None:
        faq.is_active = request.is_active

    db.commit()
    db.refresh(faq)

    return faq


def delete_faq(db: Session, faq_id: int):
    faq = db.query(FAQ).filter(FAQ.id == faq_id).first()

    if not faq:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="FAQ not found"
        )

    db.delete(faq)
    db.commit()

    return {
        "success": True,
        "message": "FAQ deleted successfully"
    }