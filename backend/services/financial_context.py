from datetime import date
from decimal import Decimal

from models.transaction import ALLOWED_CATEGORIES
from services.analytics import (
    calculate_category_totals,
    calculate_monthly_totals,
    calculate_summary,
    get_recent_transactions,
    rolling_month_keys,
)


def _month_key(value) -> str:
    if isinstance(value, str):
        return value[:7]
    return value.strftime("%Y-%m")


def _decimal(value: Decimal | float | int) -> float:
    return float(value)


def _percent_change(current: Decimal, previous: Decimal) -> float | None:
    if previous == 0:
        return None
    return float(((current - previous) / previous) * 100)


def _filter_by_month(transactions: list[dict], month_key: str) -> list[dict]:
    return [row for row in transactions if _month_key(row["transaction_date"]) == month_key]


def _month_income_expenses(transactions: list[dict]) -> tuple[Decimal, Decimal]:
    income = Decimal("0")
    expenses = Decimal("0")
    for row in transactions:
        amount = Decimal(str(row["amount"]))
        if row["type"] == "income":
            income += amount
        else:
            expenses += amount
    return income, expenses


def _category_totals(transactions: list[dict]) -> list[dict]:
    expense_rows = [row for row in transactions if row["type"] == "expense"]
    totals = calculate_category_totals(expense_rows)
    existing = {item["category"]: item["total"] for item in totals}
    return [
        {"category": category, "total": existing.get(category, 0.0)}
        for category in ALLOWED_CATEGORIES
        if existing.get(category, 0.0) > 0
    ] or totals


def _largest_expense(transactions: list[dict]) -> dict | None:
    expenses = [row for row in transactions if row["type"] == "expense"]
    if not expenses:
        return None

    largest = max(expenses, key=lambda row: Decimal(str(row["amount"])))
    return {
        "description": largest.get("description"),
        "category": largest.get("category"),
        "amount": _decimal(largest["amount"]),
        "transaction_date": largest.get("transaction_date"),
    }


def _serialize_transaction(row: dict) -> dict:
    return {
        "description": row.get("description"),
        "category": row.get("category"),
        "type": row.get("type"),
        "amount": _decimal(row["amount"]),
        "transaction_date": row.get("transaction_date"),
    }


def build_financial_context(transactions: list[dict], reference: date | None = None) -> dict:
    reference = reference or date.today()
    month_keys = rolling_month_keys(6, reference)
    current_month = month_keys[-1]
    previous_month = month_keys[-2] if len(month_keys) > 1 else month_keys[-1]

    summary = calculate_summary(transactions, reference)
    current_rows = _filter_by_month(transactions, current_month)
    previous_rows = _filter_by_month(transactions, previous_month)

    current_income, current_expenses = _month_income_expenses(current_rows)
    previous_income, previous_expenses = _month_income_expenses(previous_rows)

    categories_all_time = calculate_category_totals(transactions)
    categories_current_month = _category_totals(current_rows)
    categories_previous_month = _category_totals(previous_rows)
    monthly_totals = calculate_monthly_totals(transactions, month_keys)

    return {
        "reference_date": reference.isoformat(),
        "transaction_count": len(transactions),
        "has_transactions": len(transactions) > 0,
        "currency": "INR",
        "totals": {
            "total_income": _decimal(summary["total_income"]),
            "total_expenses": _decimal(summary["total_expenses"]),
            "balance": _decimal(summary["balance"]),
        },
        "current_month": {
            "month": current_month,
            "income": _decimal(current_income),
            "expenses": _decimal(current_expenses),
        },
        "previous_month": {
            "month": previous_month,
            "income": _decimal(previous_income),
            "expenses": _decimal(previous_expenses),
        },
        "month_over_month": {
            "expense_change_amount": _decimal(current_expenses - previous_expenses),
            "expense_change_percent": _percent_change(current_expenses, previous_expenses),
            "income_change_amount": _decimal(current_income - previous_income),
            "income_change_percent": _percent_change(current_income, previous_income),
        },
        "spending_by_category_all_time": categories_all_time,
        "spending_by_category_current_month": categories_current_month,
        "spending_by_category_previous_month": categories_previous_month,
        "top_spending_categories_all_time": categories_all_time[:5],
        "top_spending_categories_current_month": categories_current_month[:5],
        "monthly_totals_last_6_months": monthly_totals,
        "largest_expense_all_time": _largest_expense(transactions),
        "largest_expense_current_month": _largest_expense(current_rows),
        "recent_transactions": [
            _serialize_transaction(row) for row in get_recent_transactions(transactions, limit=10)
        ],
        "note": (
            "This assistant only knows transactions recorded in the application. "
            "Balance represents recorded income minus recorded expenses, not an external bank balance."
        ),
    }
