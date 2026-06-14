# backend/ai/gemini_client.py
"""
Gemini AI client with retry logic and structured output parsing.
"""
import json
import re
from loguru import logger
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from backend.core.config import settings

try:
    import google.generativeai as genai

    genai.configure(api_key=settings.GEMINI_API_KEY)
    _model = genai.GenerativeModel(
        model_name=settings.GEMINI_MODEL,
        generation_config=genai.types.GenerationConfig(
            temperature=settings.GEMINI_TEMPERATURE,
            max_output_tokens=settings.GEMINI_MAX_TOKENS,
        ),
    )
    GEMINI_AVAILABLE = bool(settings.GEMINI_API_KEY)
except Exception as e:
    logger.warning(f"Gemini not available: {e}")
    _model = None
    GEMINI_AVAILABLE = False


def is_available() -> bool:
    return GEMINI_AVAILABLE and _model is not None


@retry(
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=1, min=2, max=10),
    retry=retry_if_exception_type(Exception),
    reraise=True,
)
async def generate_content(prompt: str) -> str:
    if not is_available():
        raise RuntimeError("Gemini API not available.")
    try:
        response = _model.generate_content(prompt)
        return response.text
    except Exception as e:
        logger.error(f"Gemini generation error: {e}")
        raise


def extract_json(text: str) -> dict | list | None:
    """Extract JSON from model response even when wrapped in markdown fences."""
    # Try direct parse
    try:
        return json.loads(text)
    except Exception:
        pass

    # Try extracting from ```json ... ```
    match = re.search(r"```(?:json)?\s*(\{.*?\}|\[.*?\])\s*```", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1))
        except Exception:
            pass

    # Try finding first { ... } or [ ... ]
    match = re.search(r"(\{.*\}|\[.*\])", text, re.DOTALL)
    if match:
        try:
            return json.loads(match.group(1))
        except Exception:
            pass

    return None
