from fastapi import APIRouter, Depends

from utils.auth import AuthenticatedUser, get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


@router.get("/me")
def read_current_user(current_user: AuthenticatedUser = Depends(get_current_user)):
    """Return the authenticated user derived from the Supabase JWT."""
    return {
        "id": current_user.id,
        "email": current_user.email,
    }
