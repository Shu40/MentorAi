# backend/routers/fix.py
from fastapi import APIRouter
from loguru import logger
from backend.models.schemas import CodeRequest, SuggestFixResponse
from backend.core.cache import get_cached, set_cached
from backend.ai import gemini_client, prompt_builder, fallback

router = APIRouter(prefix="/api", tags=["fix"])


@router.post("/fix", response_model=SuggestFixResponse)
async def suggest_fix(request: CodeRequest):
    cached = get_cached("suggest_fix", request.code, request.language)
    if cached:
        cached["from_cache"] = True
        return cached

    try:
        if gemini_client.is_available():
            prompt = prompt_builder.suggest_fix_prompt(request.code, request.language)
            raw = await gemini_client.generate_content(prompt)
            data = gemini_client.extract_json(raw)
            if not data:
                raise ValueError("Could not parse Gemini response")
        else:
            data = fallback.fallback_suggest_fix(request.code, request.language)

        data["original_code"] = request.code
        data["from_cache"] = False
        set_cached("suggest_fix", request.code, request.language, data)
        return data

    except Exception as e:
        logger.error(f"suggest_fix error: {e}")
        data = fallback.fallback_suggest_fix(request.code, request.language)
        data["from_cache"] = False
        return data
