from fastapi import APIRouter

from app.config import settings


router = APIRouter(
    prefix="/api/health",
    tags=["Health"]
)


@router.get("/")
def health_check():
    return {
        "success": True,
        "message": "AI Powered Smart Service Desk backend is running",
        "app_name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT
    }