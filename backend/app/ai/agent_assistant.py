import json
import re

from groq import Groq

from app.ai.prompts import (
    AGENT_CLOSURE_RECOMMENDATION_PROMPT,
    AGENT_ESCALATION_SUGGESTION_PROMPT,
    AGENT_REPLY_SUGGESTION_PROMPT,
    AGENT_TICKET_SUMMARY_PROMPT,
)
from app.config import settings


def get_groq_client_or_none():
    if not settings.GROQ_API_KEY or settings.GROQ_API_KEY == "your_groq_api_key_here":
        return None

    return Groq(api_key=settings.GROQ_API_KEY)


def extract_json_from_text(text: str):
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass

    match = re.search(r"\{.*\}", text, re.DOTALL)

    if not match:
        raise ValueError("No JSON found in AI response")

    return json.loads(match.group())


def call_groq_agent_ai(system_prompt: str, user_prompt: str, max_tokens: int = 500):
    client = get_groq_client_or_none()

    if client is None:
        return None

    response = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=[
            {
                "role": "system",
                "content": system_prompt,
            },
            {
                "role": "user",
                "content": user_prompt,
            },
        ],
        temperature=0.2,
        max_tokens=max_tokens,
    )

    return response.choices[0].message.content


def fallback_summary(ticket_context: str):
    return (
        "AI summary fallback: The ticket contains a user support request and related conversation. "
        "Please review the thread for full details. Groq API is not configured or unavailable."
    )


def fallback_reply_suggestion(ticket_context: str):
    return (
        "Thank you for the update. Please confirm the exact error message you are seeing and whether "
        "you have already tried the basic troubleshooting steps. I will check and guide you further."
    )


def fallback_escalation(ticket_status: str, priority: str, sla_status: str):
    should_escalate = False
    recommended_level = "L1"
    reason = "No escalation required based on current status."

    if priority == "High" and ticket_status not in ["Resolved", "Closed"]:
        should_escalate = True
        recommended_level = "L2"
        reason = "High priority ticket is still unresolved."

    if sla_status in ["SLA Near Breach", "SLA Breached"]:
        should_escalate = True
        recommended_level = "Admin" if sla_status == "SLA Breached" else "L2"
        reason = f"Ticket has SLA status: {sla_status}."

    return {
        "should_escalate": should_escalate,
        "recommended_level": recommended_level,
        "reason": reason,
    }


def fallback_closure(ticket_status: str):
    if ticket_status in ["Resolved", "Closed"]:
        return {
            "can_close": True,
            "reason": "Ticket status indicates the issue has been resolved."
        }

    return {
        "can_close": False,
        "reason": "Ticket is not marked as resolved and may still require action."
    }


def generate_ticket_summary(ticket_context: str):
    user_prompt = f"""
Summarize this support ticket conversation:

{ticket_context}
"""

    try:
        result = call_groq_agent_ai(
            system_prompt=AGENT_TICKET_SUMMARY_PROMPT,
            user_prompt=user_prompt,
            max_tokens=400,
        )

        if result is None:
            return fallback_summary(ticket_context)

        return result.strip()

    except Exception:
        return fallback_summary(ticket_context)


def generate_reply_suggestion(ticket_context: str):
    user_prompt = f"""
Suggest the next best support agent reply for this ticket:

{ticket_context}
"""

    try:
        result = call_groq_agent_ai(
            system_prompt=AGENT_REPLY_SUGGESTION_PROMPT,
            user_prompt=user_prompt,
            max_tokens=400,
        )

        if result is None:
            return fallback_reply_suggestion(ticket_context)

        return result.strip()

    except Exception:
        return fallback_reply_suggestion(ticket_context)


def generate_escalation_suggestion(
    ticket_context: str,
    ticket_status: str,
    priority: str,
    sla_status: str
):
    user_prompt = f"""
Ticket status: {ticket_status}
Priority: {priority}
SLA status: {sla_status}

Ticket conversation:
{ticket_context}
"""

    try:
        result = call_groq_agent_ai(
            system_prompt=AGENT_ESCALATION_SUGGESTION_PROMPT,
            user_prompt=user_prompt,
            max_tokens=250,
        )

        if result is None:
            return fallback_escalation(ticket_status, priority, sla_status)

        parsed = extract_json_from_text(result)

        should_escalate = bool(parsed.get("should_escalate", False))
        recommended_level = parsed.get("recommended_level", "L1")
        reason = parsed.get("reason", "Escalation analysis completed.")

        if recommended_level not in ["L1", "L2", "Admin"]:
            recommended_level = "L1"

        return {
            "should_escalate": should_escalate,
            "recommended_level": recommended_level,
            "reason": reason,
        }

    except Exception:
        return fallback_escalation(ticket_status, priority, sla_status)


def generate_closure_recommendation(ticket_context: str, ticket_status: str):
    user_prompt = f"""
Ticket status: {ticket_status}

Ticket conversation:
{ticket_context}
"""

    try:
        result = call_groq_agent_ai(
            system_prompt=AGENT_CLOSURE_RECOMMENDATION_PROMPT,
            user_prompt=user_prompt,
            max_tokens=250,
        )

        if result is None:
            return fallback_closure(ticket_status)

        parsed = extract_json_from_text(result)

        return {
            "can_close": bool(parsed.get("can_close", False)),
            "reason": parsed.get("reason", "Closure recommendation completed."),
        }

    except Exception:
        return fallback_closure(ticket_status)