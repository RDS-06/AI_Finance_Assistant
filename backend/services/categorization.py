import json
import logging
import re

from google.genai import types

from config import settings
from models.transaction import ALLOWED_CATEGORIES
from services.gemini_client import GEMINI_MODEL, get_gemini_client

logger = logging.getLogger(__name__)

BATCH_SIZE = 30
DEFAULT_CATEGORY = "Other"

CATEGORIZATION_JSON_SCHEMA = {
    "type": "array",
    "items": {
        "type": "object",
        "properties": {
            "description": {"type": "string"},
            "category": {"type": "string", "enum": ALLOWED_CATEGORIES},
        },
        "required": ["description", "category"],
    },
}


def _extract_json_array(text: str) -> list:
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)

    start = text.find("[")
    end = text.rfind("]")
    if start == -1 or end == -1:
        raise ValueError("No JSON array found in Gemini response")

    return json.loads(text[start : end + 1])


def _normalize_category(value: str) -> str:
    cleaned = value.strip()
    for category in ALLOWED_CATEGORIES:
        if cleaned.lower() == category.lower():
            return category
    return DEFAULT_CATEGORY


def _get_gemini_client():
    return get_gemini_client()


def _categorize_batch(descriptions: list[str]) -> dict[str, str]:
    client = _get_gemini_client()
    if client is None:
        return {description: DEFAULT_CATEGORY for description in descriptions}

    prompt = f"""Categorize each transaction description into exactly one category.

Allowed categories (use ONLY these exact names):
{json.dumps(ALLOWED_CATEGORIES)}

Rules:
- Return ONLY valid JSON.
- Return a JSON array of objects with keys "description" and "category".
- Use ONLY categories from the allowed list.
- Categorize based on the transaction description.
- If uncertain, use "Other".
- Do not include explanations or extra text.

Descriptions to categorize:
{json.dumps(descriptions)}
"""

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_json_schema=CATEGORIZATION_JSON_SCHEMA,
        ),
    )

    raw_text = response.text or ""
    parsed = _extract_json_array(raw_text)

    mapping: dict[str, str] = {}
    for index, item in enumerate(parsed):
        category = DEFAULT_CATEGORY
        description = descriptions[index] if index < len(descriptions) else None

        if isinstance(item, dict):
            if item.get("description") in descriptions:
                description = item["description"]
            category = _normalize_category(str(item.get("category", DEFAULT_CATEGORY)))

        if description:
            mapping[description] = category

    for description in descriptions:
        if description not in mapping:
            mapping[description] = DEFAULT_CATEGORY

    return mapping


def categorize_descriptions(descriptions: list[str]) -> tuple[dict[str, str], bool, bool]:
    """
    Categorize descriptions in batches.
    Returns (mapping, ai_available, fallback_used).
    """
    if not descriptions:
        return {}, bool(settings.gemini_api_key), False

    unique_descriptions = list(dict.fromkeys(descriptions))
    mapping: dict[str, str] = {}
    ai_available = bool(settings.gemini_api_key)
    fallback_used = not ai_available

    if not ai_available:
        return {description: DEFAULT_CATEGORY for description in unique_descriptions}, False, True

    for index in range(0, len(unique_descriptions), BATCH_SIZE):
        batch = unique_descriptions[index : index + BATCH_SIZE]
        try:
            batch_mapping = _categorize_batch(batch)
            mapping.update(batch_mapping)
        except Exception as exc:
            logger.error("Gemini categorization failed for batch starting at index %s: %s", index, exc)
            fallback_used = True
            for description in batch:
                mapping.setdefault(description, DEFAULT_CATEGORY)

    for description in unique_descriptions:
        mapping.setdefault(description, DEFAULT_CATEGORY)

    return mapping, ai_available, fallback_used
