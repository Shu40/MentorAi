# backend/routers/bugs.py
from fastapi import APIRouter
from loguru import logger
from backend.models.schemas import CodeRequest, FindBugsResponse
from backend.core.cache import get_cached, set_cached
from backend.ai import gemini_client, prompt_builder, fallback

router = APIRouter(prefix="/api", tags=["bugs"])


@router.post("/bugs", response_model=FindBugsResponse)
async def find_bugs(request: CodeRequest):
    cached = get_cached("bugs", request.code, request.language)
    if cached:
        cached["from_cache"] = True
        return cached

    try:
        if gemini_client.is_available():
            prompt = prompt_builder.find_bugs_prompt(request.code, request.language)
            raw = await gemini_client.generate_content(prompt)
            data = gemini_client.extract_json(raw)
            if not data:
                raise ValueError("Could not parse Gemini response")
            data["total_bugs"] = len(data.get("bugs", []))
        else:
            data = fallback.fallback_find_bugs(request.code, request.language)

        data["from_cache"] = False
        set_cached("bugs", request.code, request.language, data)
        return data

    except Exception as e:
        logger.error(f"find_bugs error: {e}")
        data = fallback.fallback_find_bugs(request.code, request.language)
        data["from_cache"] = False
        return data
