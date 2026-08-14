import json
import logging

from google.genai import types

from services.gemini_client import GEMINI_MODEL, get_gemini_client

logger = logging.getLogger(__name__)

SYSTEM_INSTRUCTION = """You are an AI personal finance assistant.

You answer questions using ONLY the financial context provided by the application.

Never invent transactions, amounts, categories, income, or expenses.

Do not claim access to bank accounts or external financial information.

If the provided context does not contain enough information to answer the question, clearly say that the available data is insufficient.

Financial calculations such as totals, balances, percentages, and comparisons are calculated by the backend and should be treated as authoritative.

You may interpret the data and provide observations, explanations, and suggestions.

For savings recommendations, clearly label them as suggestions rather than guaranteed savings.

Do not provide regulated financial advice such as specific investment recommendations.

Keep answers concise, useful, and easy to understand.

Use Indian Rupees (INR) when mentioning amounts unless the context uses another currency."""


def ask_finance_question(question: str, context: dict) -> str:
    client = get_gemini_client()
    if client is None:
        raise RuntimeError("Gemini API key is not configured")

    user_prompt = f"""User question:
{question.strip()}

Financial context (authoritative, calculated by the backend):
{json.dumps(context, indent=2)}

Answer the user's question based ONLY on this context."""

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
            ),
        )
    except Exception as exc:
        logger.error("Gemini assistant request failed: %s", exc)
        raise RuntimeError("Failed to generate an assistant response") from exc

    answer = (response.text or "").strip()
    if not answer:
        raise RuntimeError("Gemini returned an empty response")

    return answer
