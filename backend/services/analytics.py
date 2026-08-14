from datetime import date
from decimal import Decimal

from supabase import Client


def rolling_month_keys(count: int = 6, reference: date | None = None) -> list[str]:
    """Return YYYY-MM strings for the current month and previous months."""
    reference = reference or date.today()
    months: list[str] = []
    year, month = reference.year, reference.month

    for _ in range(count):
        months.append(f"{year:04d}-{month:02d}")
        month -= 1
        if month == 0:
            month = 12
            year -= 1

    months.reverse()
    return months


def month_start(month_key: str) -> date:
    year, month = map(int, month_key.split("-"))
    return date(year, month, 1)


def fetch_user_transactions(client: Client, start_date: date | None = None) -> list[dict]:
    query = client.table("transactions").select(
        "id,user_id,amount,type,category,description,transaction_date,created_at"
    )
    if start_date:
        query = query.gte("transaction_date", start_date.isoformat())

    result = query.execute()
    return result.data or []


def calculate_summary(transactions: list[dict], reference: date | None = None) -> dict:
    reference = reference or date.today()
    current_month = f"{reference.year:04d}-{reference.month:02d}"

    total_income = Decimal("0")
    total_expenses = Decimal("0")
    this_month_expenses = Decimal("0")

    for row in transactions:
        amount = Decimal(str(row["amount"]))
        if row["type"] == "income":
            total_income += amount
        else:
            total_expenses += amount
            tx_date = row["transaction_date"]
            month_key = tx_date[:7] if isinstance(tx_date, str) else tx_date.strftime("%Y-%m")
            if month_key == current_month:
                this_month_expenses += amount

    return {
        "total_income": total_income,
        "total_expenses": total_expenses,
        "balance": total_income - total_expenses,
        "this_month_expenses": this_month_expenses,
        "has_transactions": len(transactions) > 0,
    }


def calculate_category_totals(transactions: list[dict]) -> list[dict]:
    totals: dict[str, Decimal] = {}

    for row in transactions:
        if row["type"] != "expense":
            continue
        category = row["category"]
        totals[category] = totals.get(category, Decimal("0")) + Decimal(str(row["amount"]))

    return [
        {"category": category, "total": float(total)}
        for category, total in sorted(totals.items(), key=lambda item: item[1], reverse=True)
    ]


def calculate_monthly_totals(
    transactions: list[dict],
    month_keys: list[str],
) -> list[dict]:
    income_by_month = {key: Decimal("0") for key in month_keys}
    expenses_by_month = {key: Decimal("0") for key in month_keys}

    for row in transactions:
        tx_date = row["transaction_date"]
        month_key = tx_date[:7] if isinstance(tx_date, str) else tx_date.strftime("%Y-%m")
        if month_key not in income_by_month:
            continue

        amount = Decimal(str(row["amount"]))
        if row["type"] == "income":
            income_by_month[month_key] += amount
        else:
            expenses_by_month[month_key] += amount

    return [
        {
            "month": month_key,
            "income": float(income_by_month[month_key]),
            "expenses": float(expenses_by_month[month_key]),
        }
        for month_key in month_keys
    ]


def get_recent_transactions(transactions: list[dict], limit: int = 5) -> list[dict]:
    sorted_rows = sorted(
        transactions,
        key=lambda row: (row["transaction_date"], row.get("created_at", "")),
        reverse=True,
    )
    return sorted_rows[:limit]
