# backend/routers/interview.py
from fastapi import APIRouter
from loguru import logger
from backend.models.schemas import InterviewQuestionsRequest, InterviewQuestionsResponse
from backend.core.cache import get_cached, set_cached
from backend.ai import gemini_client, prompt_builder, fallback

router = APIRouter(prefix="/api", tags=["interview"])


@router.post("/interview", response_model=InterviewQuestionsResponse)
async def generate_interview_questions(request: InterviewQuestionsRequest):
    cached = get_cached("interview", request.code, request.language)
    if cached:
        cached["from_cache"] = True
        return cached

    try:
        if gemini_client.is_available():
            prompt = prompt_builder.interview_questions_prompt(request.code, request.language)
            raw = await gemini_client.generate_content(prompt)
            data = gemini_client.extract_json(raw)
            if not data:
                raise ValueError("Could not parse Gemini response")
        else:
            data = fallback.fallback_interview_questions(request.code, request.language)

        data["language"] = request.language
        data["from_cache"] = False
        set_cached("interview", request.code, request.language, data)
        return data

    except Exception as e:
        logger.error(f"interview_questions error: {e}")
        data = fallback.fallback_interview_questions(request.code, request.language)
        data["language"] = request.language
        data["from_cache"] = False
        return data
