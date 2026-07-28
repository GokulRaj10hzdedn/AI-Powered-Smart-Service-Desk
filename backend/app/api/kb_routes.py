from fastapi import APIRouter, Depends, File, Form, UploadFile
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db, require_admin
from app.models.user_model import User
from app.schemas.kb_schema import (
    KBDocumentResponse,
    RAGQueryRequest,
    RAGQueryResponse
)
from app.services.kb_service import (
    ask_knowledge_base,
    delete_kb_document,
    get_all_kb_documents,
    rebuild_vector_store_from_db,
    upload_kb_document
)
from app.services.audit_log_service import create_audit_log

router = APIRouter(
    prefix="/api/kb",
    tags=["Knowledge Base / RAG"]
)


@router.post("/admin/upload", response_model=KBDocumentResponse)
def admin_upload_kb_document(
    title: str = Form(...),
    department: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    # return upload_kb_document(db, title, department, file)
    document = upload_kb_document(db, title, department, file)

    create_audit_log(
        db=db,
        actor=current_admin,
        action="kb_document_uploaded",
        entity_type="KnowledgeBaseDocument",
        entity_id=document.id,
        description=f"Admin uploaded KB document: {document.title}"
    )

    db.commit()
    db.refresh(document)

    return document

@router.get("/admin/documents", response_model=list[KBDocumentResponse])
def admin_list_kb_documents(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    return get_all_kb_documents(db)


@router.delete("/admin/documents/{document_id}")
def admin_delete_kb_document(
    document_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    # return delete_kb_document(db, document_id)
    result = delete_kb_document(db, document_id)

    create_audit_log(
        db=db,
        actor=current_admin,
        action="kb_document_deleted",
        entity_type="KnowledgeBaseDocument",
        entity_id=document_id,
        description=f"Admin deleted KB document ID {document_id}"
    )

    db.commit()

    return result

@router.post("/admin/rebuild-vector-store")
def admin_rebuild_vector_store(
    db: Session = Depends(get_db),
    current_admin: User = Depends(require_admin)
):
    # return rebuild_vector_store_from_db(db)
    result = rebuild_vector_store_from_db(db)

    create_audit_log(
        db=db,
        actor=current_admin,
        action="kb_vector_store_rebuilt",
        entity_type="KnowledgeBaseDocument",
        entity_id=None,
        description="Admin rebuilt KB vector store"
    )

    db.commit()

    return result

@router.post("/ask", response_model=RAGQueryResponse)
def ask_kb_question(
    request: RAGQueryRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return ask_knowledge_base(db, request.question)