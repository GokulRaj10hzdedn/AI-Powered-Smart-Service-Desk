from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import (
    admin_management_routes,
    agent_ai_routes,
    audit_log_routes,
    auth_routes,
    dashboard_routes,
    faq_routes,
    feedback_routes,
    health_routes,
    kb_routes,
    missing_kb_routes,
    notification_routes,
    ticket_routes,
)
from app.config import settings
from app.database import SessionLocal, create_tables
from app.services.auth_service import create_default_admin


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Backend API for AI Powered Smart Service Desk using FastAPI, RAG, Generative AI and Agentic AI"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    create_tables()

    db = SessionLocal()
    try:
        create_default_admin(db)
    finally:
        db.close()


@app.get("/")
def root():
    return {
        "success": True,
        "message": "Welcome to AI Powered Smart Service Desk API"
    }


app.include_router(health_routes.router)
app.include_router(auth_routes.router)
app.include_router(ticket_routes.router)
app.include_router(faq_routes.router)
app.include_router(kb_routes.router)
app.include_router(missing_kb_routes.router)
app.include_router(agent_ai_routes.router)
app.include_router(notification_routes.router)
app.include_router(feedback_routes.router)
app.include_router(dashboard_routes.router)
app.include_router(audit_log_routes.router)
app.include_router(admin_management_routes.router)