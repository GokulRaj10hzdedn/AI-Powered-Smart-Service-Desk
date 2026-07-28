import re
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.missing_kb_model import MissingKBTopic


ALLOWED_MISSING_KB_STATUSES = ["Open", "Reviewed", "Resolved"]


def normalize_question(question: str) -> str:
    text = question.lower().strip()
    text = re.sub(r"[^a-z0-9\s]", "", text)
    text = re.sub(r"\s+", " ", text)

    # Keep only first 300 chars for indexing
    return text[:300]


def guess_department_from_question(question: str) -> Optional[str]:
    text = question.lower()

    it_keywords = [
        "vpn", "laptop", "computer", "wifi", "network", "email", "password",
        "login", "software", "hardware", "printer", "server", "application",
        "system", "internet", "access"
    ]

    hr_keywords = [
        "salary", "payroll", "leave", "attendance", "benefits", "onboarding",
        "resignation", "reimbursement", "policy", "employee", "hr"
    ]

    facilities_keywords = [
        "chair", "desk", "light", "lighting", "ac", "parking", "id card",
        "access card", "cleaning", "meeting room", "office", "washroom",
        "facility", "facilities"
    ]

    if any(keyword in text for keyword in it_keywords):
        return "IT"

    if any(keyword in text for keyword in hr_keywords):
        return "HR"

    if any(keyword in text for keyword in facilities_keywords):
        return "Facilities"

    return "General"


def confidence_label(confidence_score: float) -> str:
    if confidence_score >= 0.7:
        return "High"

    if confidence_score >= 0.4:
        return "Medium"

    return "Low"


def record_missing_kb_topic(
    db: Session,
    question: str,
    answer: str,
    confidence_score: float,
    department: Optional[str] = None
):
    normalized = normalize_question(question)

    if not department:
        department = guess_department_from_question(question)

    existing_topic = (
        db.query(MissingKBTopic)
        .filter(MissingKBTopic.normalized_question == normalized)
        .first()
    )

    if existing_topic:
        existing_topic.count += 1
        existing_topic.latest_answer = answer
        existing_topic.confidence = confidence_label(confidence_score)

        if existing_topic.status == "Resolved":
            existing_topic.status = "Open"

        db.commit()
        db.refresh(existing_topic)

        return existing_topic

    new_topic = MissingKBTopic(
        question=question,
        normalized_question=normalized,
        department=department,
        count=1,
        status="Open",
        latest_answer=answer,
        confidence=confidence_label(confidence_score)
    )

    db.add(new_topic)
    db.commit()
    db.refresh(new_topic)

    return new_topic


def get_all_missing_kb_topics(db: Session):
    return (
        db.query(MissingKBTopic)
        .order_by(MissingKBTopic.count.desc(), MissingKBTopic.created_at.desc())
        .all()
    )


def get_open_missing_kb_topics(db: Session):
    return (
        db.query(MissingKBTopic)
        .filter(MissingKBTopic.status == "Open")
        .order_by(MissingKBTopic.count.desc(), MissingKBTopic.created_at.desc())
        .all()
    )


def update_missing_kb_status(db: Session, topic_id: int, new_status: str):
    if new_status not in ALLOWED_MISSING_KB_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid status. Use Open, Reviewed, or Resolved"
        )

    topic = (
        db.query(MissingKBTopic)
        .filter(MissingKBTopic.id == topic_id)
        .first()
    )

    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Missing KB topic not found"
        )

    topic.status = new_status

    db.commit()
    db.refresh(topic)

    return topic


def delete_missing_kb_topic(db: Session, topic_id: int):
    topic = (
        db.query(MissingKBTopic)
        .filter(MissingKBTopic.id == topic_id)
        .first()
    )

    if not topic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Missing KB topic not found"
        )

    db.delete(topic)
    db.commit()

    return {
        "success": True,
        "message": "Missing KB topic deleted successfully"
    }