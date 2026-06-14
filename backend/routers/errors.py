# backend/routers/errors.py
from fastapi import APIRouter
from loguru import logger
from backend.models.schemas import CodeRequest, ExplainErrorResponse
from backend.core.cache import get_cached, set_cached
from backend.ai import gemini_client, prompt_builder, fallback

router = APIRouter(prefix="/api/explain", tags=["errors"])


@router.post("/error", response_model=ExplainErrorResponse)
async def explain_error(request: CodeRequest):
    cached = get_cached("explain_error", request.code, request.language)
    if cached:
        cached["from_cache"] = True
        return cached

    try:
        if gemini_client.is_available():
            prompt = prompt_builder.explain_error_prompt(request.code, request.language)
            raw = await gemini_client.generate_content(prompt)
            data = gemini_client.extract_json(raw)
            if not data:
                raise ValueError("Could not parse Gemini response")
        else:
            data = fallback.fallback_explain_error(request.code, request.language)

        data["from_cache"] = False
        set_cached("explain_error", request.code, request.language, data)
        return data

    except Exception as e:
        logger.error(f"explain_error error: {e}")
        data = fallback.fallback_explain_error(request.code, request.language)
        data["from_cache"] = False
        return data
