import os
import shutil
from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.models.kb_model import KnowledgeBaseDocument
from app.rag.document_loader import extract_text_from_file
from app.rag.text_splitter import split_text_into_chunks
from app.rag.vector_store import add_chunks_to_vector_store, reset_vector_store
from app.rag.rag_pipeline import ask_rag

from sqlalchemy.orm import Session

from app.services.missing_kb_service import record_missing_kb_topic


ALLOWED_DEPARTMENTS = ["IT", "HR", "Facilities", "General"]
ALLOWED_EXTENSIONS = [".pdf", ".txt", ".docx"]

UPLOAD_DIR = "app/uploads/kb_documents"


def save_uploaded_file(file: UploadFile):
    Path(UPLOAD_DIR).mkdir(parents=True, exist_ok=True)

    file_extension = Path(file.filename).suffix.lower()

    if file_extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Use PDF, TXT, or DOCX."
        )

    file_path = os.path.join(UPLOAD_DIR, file.filename)

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return file_path, file_extension


def upload_kb_document(
    db: Session,
    title: str,
    department: str,
    file: UploadFile
):
    if department not in ALLOWED_DEPARTMENTS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid department. Use IT, HR, Facilities, or General"
        )

    file_path, file_extension = save_uploaded_file(file)

    try:
        extracted_text = extract_text_from_file(file_path)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Could not extract text from document: {str(e)}"
        )

    if not extracted_text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No text found in document"
        )

    document = KnowledgeBaseDocument(
        title=title,
        department=department,
        file_name=file.filename,
        file_path=file_path,
        file_type=file_extension.replace(".", ""),
        extracted_text=extracted_text
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    chunks = split_text_into_chunks(extracted_text)

    chunk_payload = []

    for chunk in chunks:
        chunk_payload.append({
            "document_id": document.id,
            "title": document.title,
            "department": document.department,
            "chunk": chunk
        })

    add_chunks_to_vector_store(chunk_payload)

    return document


def get_all_kb_documents(db: Session):
    return (
        db.query(KnowledgeBaseDocument)
        .order_by(KnowledgeBaseDocument.created_at.desc())
        .all()
    )


def delete_kb_document(db: Session, document_id: int):
    document = (
        db.query(KnowledgeBaseDocument)
        .filter(KnowledgeBaseDocument.id == document_id)
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Knowledge base document not found"
        )

    if os.path.exists(document.file_path):
        os.remove(document.file_path)

    db.delete(document)
    db.commit()

    # Simple student-project approach:
    # After deletion, rebuild whole vector store from remaining documents.
    rebuild_vector_store_from_db(db)

    return {
        "success": True,
        "message": "Knowledge base document deleted successfully"
    }


def rebuild_vector_store_from_db(db: Session):
    reset_vector_store()

    documents = db.query(KnowledgeBaseDocument).all()

    for document in documents:
        chunks = split_text_into_chunks(document.extracted_text or "")

        chunk_payload = []

        for chunk in chunks:
            chunk_payload.append({
                "document_id": document.id,
                "title": document.title,
                "department": document.department,
                "chunk": chunk
            })

        add_chunks_to_vector_store(chunk_payload)

    return {
        "success": True,
        "message": "Vector store rebuilt successfully"
    }


def ask_knowledge_base(db: Session, question: str):
    rag_result = ask_rag(question)

    if rag_result.get("should_record_missing_kb"):
        record_missing_kb_topic(
            db=db,
            question=question,
            answer=rag_result.get("answer", ""),
            confidence_score=rag_result.get("confidence", 0.0)
        )

    return rag_result