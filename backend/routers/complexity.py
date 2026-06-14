# backend/routers/complexity.py
from fastapi import APIRouter
from loguru import logger
from backend.models.schemas import CodeRequest, ComplexityAnalysisResponse
from backend.core.cache import get_cached, set_cached
from backend.ai import gemini_client, prompt_builder, fallback

router = APIRouter(prefix="/api", tags=["complexity"])


@router.post("/complexity", response_model=ComplexityAnalysisResponse)
async def analyze_complexity(request: CodeRequest):
    cached = get_cached("complexity", request.code, request.language)
    if cached:
        cached["from_cache"] = True
        return cached

    try:
        if gemini_client.is_available():
            prompt = prompt_builder.complexity_prompt(request.code, request.language)
            raw = await gemini_client.generate_content(prompt)
            data = gemini_client.extract_json(raw)
            if not data:
                raise ValueError("Could not parse Gemini response")
        else:
            data = fallback.fallback_complexity(request.code, request.language)

        data["from_cache"] = False
        set_cached("complexity", request.code, request.language, data)
        return data

    except Exception as e:
        logger.error(f"analyze_complexity error: {e}")
        data = fallback.fallback_complexity(request.code, request.language)
        data["from_cache"] = False
        return data
