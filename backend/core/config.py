# backend/core/config.py
import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()


class Settings(BaseSettings):
    # App
    APP_NAME: str = "Bitmeex Mentor Backend"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    HOST: str = "127.0.0.1"
    PORT: int = 8765

    # Gemini AI
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = "gemini-3.5-flash"
    GEMINI_MAX_TOKENS: int = 8192
    GEMINI_TEMPERATURE: float = 0.3

    # Cache
    CACHE_TTL_SECONDS: int = 3600  # 1 hour
    CACHE_MAX_SIZE: int = 512

    # Analysis
    MAX_CODE_LENGTH: int = 500_000  # ~5000+ lines
    ANALYSIS_TIMEOUT: int = 30

    # CORS
    ALLOWED_ORIGINS: list[str] = ["vscode-webview://*", "http://localhost:*"]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
