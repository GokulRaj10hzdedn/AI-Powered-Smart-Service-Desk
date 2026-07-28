import json
import re
from typing import Dict

from app.ai.groq_client import get_groq_client
from app.ai.prompts import TICKET_CLASSIFICATION_SYSTEM_PROMPT
from app.config import settings


VALID_REQUEST_TYPES = ["IT", "HR", "Facilities"]
VALID_PRIORITIES = ["High", "Medium", "Low"]


def fallback_ticket_classifier(subject: str, description: str) -> Dict:
    text = f"{subject} {description}".lower()

    it_keywords = [
        "laptop", "computer", "vpn", "network", "wifi", "email", "password",
        "software", "hardware", "login", "printer", "server", "application",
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

    high_keywords = [
        "urgent", "immediately", "not working", "blocked", "client meeting",
        "deadline", "security", "cannot login", "not turning on", "critical"
    ]

    medium_keywords = [
        "issue", "problem", "delay", "request", "not able", "error"
    ]

    request_type = "IT"

    if any(keyword in text for keyword in hr_keywords):
        request_type = "HR"
    elif any(keyword in text for keyword in facilities_keywords):
        request_type = "Facilities"
    elif any(keyword in text for keyword in it_keywords):
        request_type = "IT"

    priority = "Low"

    if any(keyword in text for keyword in high_keywords):
        priority = "High"
    elif any(keyword in text for keyword in medium_keywords):
        priority = "Medium"

    return {
        "request_type": request_type,
        "priority": priority,
        "confidence": 0.65,
        "reason": "Fallback rule-based classification used because AI service was unavailable"
    }


def extract_json_from_text(text: str) -> Dict:
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    match = re.search(r"\{.*\}", text, re.DOTALL)

    if not match:
        raise ValueError("No JSON object found in AI response")

    return json.loads(match.group())


def validate_classification(data: Dict) -> Dict:
    request_type = data.get("request_type", "IT")
    priority = data.get("priority", "Medium")
    confidence = data.get("confidence", 0.7)
    reason = data.get("reason", "AI classification completed")

    if request_type not in VALID_REQUEST_TYPES:
        request_type = "IT"

    if priority not in VALID_PRIORITIES:
        priority = "Medium"

    try:
        confidence = float(confidence)
    except Exception:
        confidence = 0.7

    confidence = max(0.0, min(confidence, 1.0))

    return {
        "request_type": request_type,
        "priority": priority,
        "confidence": confidence,
        "reason": str(reason)
    }


def classify_ticket_with_ai(subject: str, description: str) -> Dict:
    client = get_groq_client()

    if client is None:
        return fallback_ticket_classifier(subject, description)

    user_prompt = f"""
Classify this support ticket.

Subject:
{subject}

Description:
{description}
"""

    try:
        response = client.chat.completions.create(
            model=settings.GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": TICKET_CLASSIFICATION_SYSTEM_PROMPT
                },
                {
                    "role": "user",
                    "content": user_prompt
                }
            ],
            temperature=0.1,
            max_tokens=300
        )

        content = response.choices[0].message.content
        parsed_data = extract_json_from_text(content)

        return validate_classification(parsed_data)

    except Exception as e:
        fallback_result = fallback_ticket_classifier(subject, description)
        fallback_result["reason"] = f"AI classification failed. Fallback used. Error: {str(e)}"
        return fallback_result