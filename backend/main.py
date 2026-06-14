# backend/main.py
"""
Bitmeex Mentor – FastAPI Backend
Production-grade async backend with static analysis + Gemini AI.
"""
import sys
import os

# Make sure backend package imports work
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from loguru import logger

from backend.core.config import settings
from backend.core.cache import cache_stats, clear_cache
from backend.models.schemas import HealthResponse
from backend.ai.gemini_client import is_available
from backend.routers import explain, errors, fix, optimize, bugs, complexity, docs, hindi, interview

# ─── Logging ──────────────────────────────────────────────────────────────────
logger.remove()
logger.add(
    sys.stdout,
    colorize=True,
    format="<green>{time:HH:mm:ss}</green> | <level>{level: <8}</level> | <cyan>{name}</cyan> - <level>{message}</level>",
    level="DEBUG" if settings.DEBUG else "INFO",
)

# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Production-grade code analysis and AI explanation backend.",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # VS Code webview needs wildcard
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

# ─── Exception Handler ────────────────────────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}")
    return JSONResponse(
        status_code=500,
        content={"error": "Internal Server Error", "detail": str(exc), "code": 500},
    )

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(explain.router)
app.include_router(errors.router)
app.include_router(fix.router)
app.include_router(optimize.router)
app.include_router(bugs.router)
app.include_router(complexity.router)
app.include_router(docs.router)
app.include_router(hindi.router)
app.include_router(interview.router)

# ─── Health & Meta ────────────────────────────────────────────────────────────
@app.get("/health", response_model=HealthResponse, tags=["meta"])
async def health():
    return {
        "status": "ok",
        "version": settings.APP_VERSION,
        "cache_stats": cache_stats(),
        "ai_available": is_available(),
    }


@app.post("/api/cache/clear", tags=["meta"])
async def clear():
    clear_cache()
    return {"message": "Cache cleared successfully."}


@app.get("/", tags=["meta"])
async def root():
    return {
        "name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "docs": "/docs",
        "health": "/health",
    }


# ─── Entry Point ──────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    logger.info(f"Starting {settings.APP_NAME} on {settings.HOST}:{settings.PORT}")
    uvicorn.run(
        "backend.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="debug" if settings.DEBUG else "info",
    )
