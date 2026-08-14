from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    supabase_url: str = ""
    supabase_key: str = ""
    supabase_anon_key: str = ""
    gemini_api_key: str = ""

    @property
    def db_key(self) -> str:
        """Prefer anon key for user-scoped queries so RLS applies."""
        return self.supabase_anon_key or self.supabase_key


settings = Settings()
