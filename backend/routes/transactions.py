from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status

from database import get_user_supabase_client
from models.transaction import (
    ImportTransactionsRequest,
    ImportTransactionsResponse,
    TransactionCreate,
    TransactionResponse,
    TransactionUpdate,
)
from utils.auth import AuthContext, get_auth_context

router = APIRouter(prefix="/transactions", tags=["transactions"])


def _get_client(auth: AuthContext):
    try:
        return get_user_supabase_client(auth.token)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database service is not configured",
        ) from exc


def _map_transaction(row: dict) -> TransactionResponse:
    return TransactionResponse.model_validate(row)


@router.get("", response_model=list[TransactionResponse])
def list_transactions(
    auth: AuthContext = Depends(get_auth_context),
    category: str | None = Query(default=None),
    type: str | None = Query(default=None, pattern="^(income|expense)$"),
    search: str | None = Query(default=None, min_length=1),
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
):
    client = _get_client(auth)
    query = client.table("transactions").select("*")

    if category:
        query = query.eq("category", category)
    if type:
        query = query.eq("type", type)
    if search:
        query = query.ilike("description", f"%{search}%")
    if start_date:
        query = query.gte("transaction_date", start_date.isoformat())
    if end_date:
        query = query.lte("transaction_date", end_date.isoformat())

    query = query.order("transaction_date", desc=True).order("created_at", desc=True)

    try:
        result = query.execute()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to fetch transactions",
        ) from exc

    return [_map_transaction(row) for row in result.data or []]


@router.post("/import", response_model=ImportTransactionsResponse, status_code=status.HTTP_201_CREATED)
def import_transactions(
    payload: ImportTransactionsRequest,
    auth: AuthContext = Depends(get_auth_context),
):
    client = _get_client(auth)
    records = [
        {
            "user_id": auth.user.id,
            "amount": float(item.amount),
            "type": item.type.value,
            "category": item.category,
            "description": item.description.strip(),
            "transaction_date": item.transaction_date.isoformat(),
        }
        for item in payload.transactions
    ]

    try:
        result = client.table("transactions").insert(records).execute()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to import transactions",
        ) from exc

    imported_count = len(result.data or [])
    if imported_count == 0:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="No transactions were imported",
        )

    return ImportTransactionsResponse(
        imported_count=imported_count,
        message=f"Successfully imported {imported_count} transaction(s).",
    )


@router.post("", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
def create_transaction(
    payload: TransactionCreate,
    auth: AuthContext = Depends(get_auth_context),
):
    client = _get_client(auth)
    record = {
        "user_id": auth.user.id,
        "amount": float(payload.amount),
        "type": payload.type.value,
        "category": payload.category,
        "description": payload.description,
        "transaction_date": payload.transaction_date.isoformat(),
    }

    try:
        result = client.table("transactions").insert(record).execute()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to create transaction",
        ) from exc

    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Transaction was not created",
        )

    return _map_transaction(result.data[0])


@router.put("/{transaction_id}", response_model=TransactionResponse)
def update_transaction(
    transaction_id: UUID,
    payload: TransactionUpdate,
    auth: AuthContext = Depends(get_auth_context),
):
    updates = payload.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided to update",
        )

    if "amount" in updates:
        updates["amount"] = float(updates["amount"])
    if "type" in updates:
        updates["type"] = updates["type"].value
    if "transaction_date" in updates:
        updates["transaction_date"] = updates["transaction_date"].isoformat()

    client = _get_client(auth)

    try:
        result = (
            client.table("transactions")
            .update(updates)
            .eq("id", str(transaction_id))
            .execute()
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to update transaction",
        ) from exc

    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found",
        )

    return _map_transaction(result.data[0])


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: UUID,
    auth: AuthContext = Depends(get_auth_context),
):
    client = _get_client(auth)

    try:
        result = (
            client.table("transactions")
            .delete()
            .eq("id", str(transaction_id))
            .execute()
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to delete transaction",
        ) from exc

    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found",
        )

    return None
