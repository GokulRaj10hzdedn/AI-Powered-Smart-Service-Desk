import json
import os
from pathlib import Path

import faiss
import numpy as np

from app.rag.embedding_service import create_embedding, create_embeddings


TICKET_VECTOR_DB_DIR = "vector_db/ticket_index"
TICKET_INDEX_FILE = os.path.join(TICKET_VECTOR_DB_DIR, "tickets.index")
TICKET_METADATA_FILE = os.path.join(TICKET_VECTOR_DB_DIR, "ticket_metadata.json")

EMBEDDING_DIMENSION = 384


def ensure_ticket_vector_db_dir():
    Path(TICKET_VECTOR_DB_DIR).mkdir(parents=True, exist_ok=True)


def load_ticket_metadata():
    ensure_ticket_vector_db_dir()

    if not os.path.exists(TICKET_METADATA_FILE):
        return []

    with open(TICKET_METADATA_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def save_ticket_metadata(metadata):
    ensure_ticket_vector_db_dir()

    with open(TICKET_METADATA_FILE, "w", encoding="utf-8") as file:
        json.dump(metadata, file, indent=4)


def load_or_create_ticket_index():
    ensure_ticket_vector_db_dir()

    if os.path.exists(TICKET_INDEX_FILE):
        return faiss.read_index(TICKET_INDEX_FILE)

    return faiss.IndexFlatIP(EMBEDDING_DIMENSION)


def normalize_embeddings(embeddings):
    embeddings = np.array(embeddings).astype("float32")
    faiss.normalize_L2(embeddings)
    return embeddings


def add_ticket_to_vector_store(ticket_data: dict):
    """
    ticket_data format:
    {
        "ticket_id": 1,
        "subject": "...",
        "description": "...",
        "solution": "...",
        "request_type": "IT",
        "priority": "High"
    }
    """

    index = load_or_create_ticket_index()
    metadata = load_ticket_metadata()

    text = f"""
Subject: {ticket_data.get("subject", "")}
Description: {ticket_data.get("description", "")}
Solution: {ticket_data.get("solution", "")}
Request Type: {ticket_data.get("request_type", "")}
Priority: {ticket_data.get("priority", "")}
"""

    embedding = create_embedding(text)
    embedding = normalize_embeddings([embedding])

    index.add(embedding)
    metadata.append(ticket_data)

    faiss.write_index(index, TICKET_INDEX_FILE)
    save_ticket_metadata(metadata)


def search_similar_tickets(query_text: str, top_k: int = 3):
    if not os.path.exists(TICKET_INDEX_FILE):
        return []

    index = load_or_create_ticket_index()
    metadata = load_ticket_metadata()

    if index.ntotal == 0:
        return []

    query_embedding = create_embedding(query_text)
    query_embedding = normalize_embeddings([query_embedding])

    scores, indices = index.search(query_embedding, top_k)

    results = []

    for score, idx in zip(scores[0], indices[0]):
        if idx == -1:
            continue

        if idx >= len(metadata):
            continue

        item = metadata[idx].copy()
        item["similarity_score"] = float(score)
        results.append(item)

    return results


def reset_ticket_vector_store():
    ensure_ticket_vector_db_dir()

    if os.path.exists(TICKET_INDEX_FILE):
        os.remove(TICKET_INDEX_FILE)

    if os.path.exists(TICKET_METADATA_FILE):
        os.remove(TICKET_METADATA_FILE)

    return {
        "success": True,
        "message": "Ticket vector store reset successfully"
    }