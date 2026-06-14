# backend/routers/hindi.py
from fastapi import APIRouter
from loguru import logger
from backend.models.schemas import CodeRequest, HindiExplainResponse
from backend.core.cache import get_cached, set_cached
from backend.ai import gemini_client, prompt_builder, fallback

router = APIRouter(prefix="/api", tags=["hindi"])


@router.post("/hindi", response_model=HindiExplainResponse)
async def hindi_explain(request: CodeRequest):
    cached = get_cached("hindi", request.code, request.language)
    if cached:
        cached["from_cache"] = True
        return cached

    try:
        if gemini_client.is_available():
            prompt = prompt_builder.hindi_explain_prompt(request.code, request.language)
            raw = await gemini_client.generate_content(prompt)
            data = gemini_client.extract_json(raw)
            if not data:
                raise ValueError("Could not parse Gemini response")
        else:
            data = fallback.fallback_hindi_explain(request.code, request.language)

        data["from_cache"] = False
        set_cached("hindi", request.code, request.language, data)
        return data

    except Exception as e:
        logger.error(f"hindi_explain error: {e}")
        data = fallback.fallback_hindi_explain(request.code, request.language)
        data["from_cache"] = False
        return data
