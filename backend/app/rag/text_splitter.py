def split_text_into_chunks(
    text: str,
    chunk_size: int = 700,
    chunk_overlap: int = 100
):
    if not text:
        return []

    text = " ".join(text.split())

    chunks = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end]

        if chunk.strip():
            chunks.append(chunk.strip())

        start = end - chunk_overlap

        if start < 0:
            start = 0

        if start >= len(text):
            break

    return chunks