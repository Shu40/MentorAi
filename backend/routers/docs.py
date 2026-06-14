# backend/routers/docs.py
from fastapi import APIRouter
from loguru import logger
from backend.models.schemas import GenerateDocsRequest, GenerateDocsResponse
from backend.core.cache import get_cached, set_cached
from backend.ai import gemini_client, prompt_builder, fallback

router = APIRouter(prefix="/api", tags=["docs"])


@router.post("/docs", response_model=GenerateDocsResponse)
async def generate_docs(request: GenerateDocsRequest):
    cached = get_cached("docs", request.code, request.language, request.style)
    if cached:
        cached["from_cache"] = True
        return cached

    try:
        if gemini_client.is_available():
            prompt = prompt_builder.generate_docs_prompt(request.code, request.language)
            raw = await gemini_client.generate_content(prompt)
            data = gemini_client.extract_json(raw)
            if not data:
                raise ValueError("Could not parse Gemini response")
        else:
            data = fallback.fallback_generate_docs(request.code, request.language)

        data["from_cache"] = False
        set_cached("docs", request.code, request.language, data, request.style)
        return data

    except Exception as e:
        logger.error(f"generate_docs error: {e}")
        data = fallback.fallback_generate_docs(request.code, request.language)
        data["from_cache"] = False
        return data
