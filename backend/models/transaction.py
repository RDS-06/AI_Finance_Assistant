from datetime import date, datetime
from decimal import Decimal
from enum import Enum
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

ALLOWED_CATEGORIES = [
    "Food",
    "Transportation",
    "Shopping",
    "Entertainment",
    "Bills",
    "Healthcare",
    "Education",
    "Travel",
    "Rent",
    "Investments",
    "Salary",
    "Other",
]


class TransactionType(str, Enum):
    income = "income"
    expense = "expense"


class TransactionCreate(BaseModel):
    amount: Decimal = Field(gt=0, decimal_places=2)
    type: TransactionType
    category: str = Field(max_length=50)
    description: str | None = None
    transaction_date: date

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        if value not in ALLOWED_CATEGORIES:
            raise ValueError(f"Category must be one of: {', '.join(ALLOWED_CATEGORIES)}")
        return value


class TransactionUpdate(BaseModel):
    amount: Decimal | None = Field(default=None, gt=0, decimal_places=2)
    type: TransactionType | None = None
    category: str | None = Field(default=None, max_length=50)
    description: str | None = None
    transaction_date: date | None = None

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str | None) -> str | None:
        if value is not None and value not in ALLOWED_CATEGORIES:
            raise ValueError(f"Category must be one of: {', '.join(ALLOWED_CATEGORIES)}")
        return value


class TransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID
    amount: Decimal
    type: TransactionType
    category: str
    description: str | None
    transaction_date: date
    created_at: datetime


class ImportTransactionItem(BaseModel):
    amount: Decimal = Field(gt=0, decimal_places=2)
    type: TransactionType
    category: str = Field(max_length=50)
    description: str = Field(min_length=1)
    transaction_date: date

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        if value not in ALLOWED_CATEGORIES:
            raise ValueError(f"Category must be one of: {', '.join(ALLOWED_CATEGORIES)}")
        return value


class ImportTransactionsRequest(BaseModel):
    transactions: list[ImportTransactionItem] = Field(min_length=1, max_length=500)


class ImportTransactionsResponse(BaseModel):
    imported_count: int
    message: str
