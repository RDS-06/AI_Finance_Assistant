from fastapi import APIRouter, Depends, HTTPException, status

from database import get_user_supabase_client
from models.analytics import CategoryTotal, MonthlyTotal, SummaryResponse
from services.analytics import (
    calculate_category_totals,
    calculate_monthly_totals,
    calculate_summary,
    fetch_user_transactions,
    get_recent_transactions,
    month_start,
    rolling_month_keys,
)
from utils.auth import AuthContext, get_auth_context

router = APIRouter(prefix="/analytics", tags=["analytics"])


def _get_client(auth: AuthContext):
    try:
        return get_user_supabase_client(auth.token)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database service is not configured",
        ) from exc


def _load_transactions(auth: AuthContext, months: int | None = None) -> list[dict]:
    client = _get_client(auth)
    start_date = None
    if months is not None:
        month_keys = rolling_month_keys(months)
        start_date = month_start(month_keys[0])

    try:
        return fetch_user_transactions(client, start_date)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to fetch analytics data",
        ) from exc


@router.get("/summary", response_model=SummaryResponse)
def analytics_summary(auth: AuthContext = Depends(get_auth_context)):
    transactions = _load_transactions(auth)
    summary = calculate_summary(transactions)
    recent = get_recent_transactions(transactions, limit=5)

    return SummaryResponse(
        total_income=summary["total_income"],
        total_expenses=summary["total_expenses"],
        balance=summary["balance"],
        this_month_expenses=summary["this_month_expenses"],
        has_transactions=summary["has_transactions"],
        recent_transactions=recent,
    )


@router.get("/categories", response_model=list[CategoryTotal])
def analytics_categories(auth: AuthContext = Depends(get_auth_context)):
    transactions = _load_transactions(auth)
    categories = calculate_category_totals(transactions)
    return [CategoryTotal(category=item["category"], total=item["total"]) for item in categories]


@router.get("/monthly", response_model=list[MonthlyTotal])
def analytics_monthly(auth: AuthContext = Depends(get_auth_context)):
    month_keys = rolling_month_keys(6)
    transactions = _load_transactions(auth, months=6)
    monthly = calculate_monthly_totals(transactions, month_keys)
    return [
        MonthlyTotal(month=item["month"], income=item["income"], expenses=item["expenses"])
        for item in monthly
    ]
