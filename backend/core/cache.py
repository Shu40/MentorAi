# backend/core/cache.py
import hashlib
import json
from cachetools import TTLCache
from loguru import logger
from backend.core.config import settings

_cache: TTLCache = TTLCache(
    maxsize=settings.CACHE_MAX_SIZE,
    ttl=settings.CACHE_TTL_SECONDS,
)


def _make_key(prefix: str, code: str, language: str, extra: str = "") -> str:
    raw = f"{prefix}:{language}:{code}:{extra}"
    return hashlib.sha256(raw.encode()).hexdigest()


def get_cached(prefix: str, code: str, language: str, extra: str = ""):
    key = _make_key(prefix, code, language, extra)
    value = _cache.get(key)
    if value is not None:
        logger.debug(f"Cache HIT for key prefix={prefix}")
    return value


def set_cached(prefix: str, code: str, language: str, data: dict, extra: str = ""):
    key = _make_key(prefix, code, language, extra)
    _cache[key] = data
    logger.debug(f"Cache SET for key prefix={prefix}")


def clear_cache():
    _cache.clear()
    logger.info("Cache cleared.")


def cache_stats() -> dict:
    return {
        "size": len(_cache),
        "maxsize": _cache.maxsize,
        "ttl": _cache.ttl,
    }
