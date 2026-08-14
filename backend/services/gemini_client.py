"""Shared Gemini client configuration."""

from google import genai

from config import settings

GEMINI_MODEL = "gemini-2.5-flash"


def get_gemini_client() -> genai.Client | None:
    if not settings.gemini_api_key:
        return None
    return genai.Client(api_key=settings.gemini_api_key)
