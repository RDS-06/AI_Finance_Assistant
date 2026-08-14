from supabase import Client, create_client

from config import settings


def get_supabase_client() -> Client | None:
    """Return a Supabase client when credentials are configured."""
    if not settings.supabase_url or not settings.supabase_key:
        return None
    return create_client(settings.supabase_url, settings.supabase_key)


def get_user_supabase_client(access_token: str) -> Client:
    """Return a Supabase client scoped to the authenticated user (RLS enforced)."""
    if not settings.supabase_url or not settings.db_key:
        raise RuntimeError("Supabase is not configured")

    client = create_client(settings.supabase_url, settings.db_key)
    client.postgrest.auth(access_token)
    return client
