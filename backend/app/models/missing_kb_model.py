from sqlalchemy import Column, DateTime, Integer, String, Text
from sqlalchemy.sql import func

from app.database import Base


class MissingKBTopic(Base):
    __tablename__ = "missing_kb_topics"

    id = Column(Integer, primary_key=True, index=True)

    question = Column(Text, nullable=False)
    normalized_question = Column(String(300), nullable=False, index=True)

    department = Column(String(50), nullable=True)

    count = Column(Integer, default=1)

    status = Column(String(50), default="Open")
    # Open, Reviewed, Resolved

    latest_answer = Column(Text, nullable=True)
    confidence = Column(String(20), nullable=True)
    # Low, Medium, High

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())