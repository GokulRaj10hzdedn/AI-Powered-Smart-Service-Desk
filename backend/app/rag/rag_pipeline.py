from groq import Groq

from app.config import settings
from app.rag.vector_store import search_vector_store


def generate_answer_with_groq(question: str, context: str):
    if not settings.GROQ_API_KEY or settings.GROQ_API_KEY == "your_groq_api_key_here":
        return (
            "I found relevant knowledge base content, but Groq API key is not configured. "
            "Please add your GROQ_API_KEY to generate a final AI answer."
        )

    client = Groq(api_key=settings.GROQ_API_KEY)

    system_prompt = """
You are an AI assistant for an enterprise smart service desk.

Answer the user's question using only the provided company knowledge base context.

Rules:
- If the context contains the answer, explain it clearly.
- If the context is not enough, say that the knowledge base does not contain enough information.
- Do not hallucinate.
- Keep the answer helpful and professional.
"""

    user_prompt = f"""
User question:
{question}

Knowledge base context:
{context}
"""

    response = client.chat.completions.create(
        model=settings.GROQ_MODEL,
        messages=[
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": user_prompt
            }
        ],
        temperature=0.2,
        max_tokens=700
    )

    return response.choices[0].message.content


def calculate_confidence(results):
    if not results:
        return 0.0

    top_score = results[0]["similarity_score"]

    if top_score >= 0.70:
        return 0.90

    if top_score >= 0.55:
        return 0.70

    if top_score >= 0.40:
        return 0.50

    return 0.25


def ask_rag(question: str):
    results = search_vector_store(question, top_k=3)

    if not results:
        return {
            "success": True,
            "question": question,
            "answer": "I could not find a relevant answer in the knowledge base. You may contact a support agent.",
            "confidence": 0.0,
            "sources": [],
            "should_record_missing_kb": True
        }

    confidence = calculate_confidence(results)

    context = "\n\n".join([
        f"Source: {item.get('title')} | Department: {item.get('department')}\n{item.get('chunk')}"
        for item in results
    ])

    if confidence < 0.4:
        return {
            "success": True,
            "question": question,
            "answer": "I found some related content, but I am not confident that it fully answers your question. You may contact a support agent.",
            "confidence": confidence,
            "sources": results,
            "should_record_missing_kb": True
        }

    answer = generate_answer_with_groq(question, context)

    return {
        "success": True,
        "question": question,
        "answer": answer,
        "confidence": confidence,
        "sources": results,
        "should_record_missing_kb": False
    }