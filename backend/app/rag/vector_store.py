import json
import os
from pathlib import Path

import faiss
import numpy as np

from app.rag.embedding_service import create_embedding, create_embeddings


VECTOR_DB_DIR = "vector_db/faiss_index"
INDEX_FILE = os.path.join(VECTOR_DB_DIR, "kb.index")
METADATA_FILE = os.path.join(VECTOR_DB_DIR, "kb_metadata.json")

EMBEDDING_DIMENSION = 384


def ensure_vector_db_dir():
    Path(VECTOR_DB_DIR).mkdir(parents=True, exist_ok=True)


def load_metadata():
    ensure_vector_db_dir()

    if not os.path.exists(METADATA_FILE):
        return []

    with open(METADATA_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def save_metadata(metadata):
    ensure_vector_db_dir()

    with open(METADATA_FILE, "w", encoding="utf-8") as file:
        json.dump(metadata, file, indent=4)


def load_or_create_index():
    ensure_vector_db_dir()

    if os.path.exists(INDEX_FILE):
        return faiss.read_index(INDEX_FILE)

    return faiss.IndexFlatIP(EMBEDDING_DIMENSION)


def normalize_embeddings(embeddings):
    embeddings = np.array(embeddings).astype("float32")
    faiss.normalize_L2(embeddings)
    return embeddings


def add_chunks_to_vector_store(chunks: list[dict]):
    """
    chunks format:
    [
        {
            "document_id": 1,
            "title": "VPN Guide",
            "department": "IT",
            "chunk": "text..."
        }
    ]
    """

    if not chunks:
        return

    index = load_or_create_index()
    metadata = load_metadata()

    chunk_texts = [item["chunk"] for item in chunks]
    embeddings = create_embeddings(chunk_texts)
    embeddings = normalize_embeddings(embeddings)

    index.add(embeddings)

    for item in chunks:
        metadata.append(item)

    faiss.write_index(index, INDEX_FILE)
    save_metadata(metadata)


def search_vector_store(question: str, top_k: int = 3):
    if not os.path.exists(INDEX_FILE):
        return []

    index = load_or_create_index()
    metadata = load_metadata()

    if index.ntotal == 0:
        return []

    question_embedding = create_embedding(question)
    question_embedding = normalize_embeddings([question_embedding])

    scores, indices = index.search(question_embedding, top_k)

    results = []

    for score, idx in zip(scores[0], indices[0]):
        if idx == -1:
            continue

        if idx >= len(metadata):
            continue

        item = metadata[idx]
        item["similarity_score"] = float(score)
        results.append(item)

    return results


def reset_vector_store():
    ensure_vector_db_dir()

    if os.path.exists(INDEX_FILE):
        os.remove(INDEX_FILE)

    if os.path.exists(METADATA_FILE):
        os.remove(METADATA_FILE)

    return {
        "success": True,
        "message": "Vector store reset successfully"
    }