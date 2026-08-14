from datetime import date
from decimal import Decimal

from pydantic import BaseModel


class SummaryResponse(BaseModel):
    total_income: Decimal
    total_expenses: Decimal
    balance: Decimal
    this_month_expenses: Decimal
    has_transactions: bool
    recent_transactions: list[dict]


class CategoryTotal(BaseModel):
    category: str
    total: Decimal


class MonthlyTotal(BaseModel):
    month: str
    income: Decimal
    expenses: Decimal
