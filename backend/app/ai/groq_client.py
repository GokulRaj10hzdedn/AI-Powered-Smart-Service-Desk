from groq import Groq

from app.config import settings


def get_groq_client():
    if not settings.GROQ_API_KEY or settings.GROQ_API_KEY == "your_groq_api_key_here":
        return None

    return Groq(api_key=settings.GROQ_API_KEY)