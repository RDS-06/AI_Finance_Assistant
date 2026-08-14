from fastapi import APIRouter, Depends, HTTPException, status

from database import get_user_supabase_client
from models.ai import AskRequest, AskResponse, CategorizeRequest, CategorizeResponse, CategorizeResultItem
from services.analytics import fetch_user_transactions
from services.assistant import ask_finance_question
from services.categorization import categorize_descriptions
from services.financial_context import build_financial_context
from utils.auth import AuthContext, get_auth_context

router = APIRouter(prefix="/ai", tags=["ai"])


def _get_client(auth: AuthContext):
    try:
        return get_user_supabase_client(auth.token)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database service is not configured",
        ) from exc


def _load_transactions(auth: AuthContext) -> list[dict]:
    client = _get_client(auth)
    try:
        return fetch_user_transactions(client)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to fetch financial data",
        ) from exc


@router.post("/categorize", response_model=CategorizeResponse)
def categorize_transactions(
    payload: CategorizeRequest,
    _auth: AuthContext = Depends(get_auth_context),
):
    unique_descriptions = list(dict.fromkeys(payload.descriptions))
    mapping, ai_available, fallback_used = categorize_descriptions(unique_descriptions)

    results = [
        CategorizeResultItem(
            description=description,
            category=mapping.get(description, "Other"),
        )
        for description in payload.descriptions
    ]

    message = None
    if not ai_available:
        message = "AI categorization unavailable. Using 'Other' for all descriptions."
    elif fallback_used:
        message = "Some descriptions could not be categorized by AI and were set to 'Other'."

    return CategorizeResponse(
        results=results,
        ai_available=ai_available,
        fallback_used=fallback_used,
        message=message,
    )


@router.post("/ask", response_model=AskResponse)
def ask_assistant(
    payload: AskRequest,
    auth: AuthContext = Depends(get_auth_context),
):
    question = payload.question.strip()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question cannot be empty",
        )

    transactions = _load_transactions(auth)
    context = build_financial_context(transactions)

    try:
        answer = ask_finance_question(question, context)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc

    return AskResponse(answer=answer, data=context)
