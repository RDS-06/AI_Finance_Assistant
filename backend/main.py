from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routes.ai import router as ai_router
from routes.analytics import router as analytics_router
from routes.auth import router as auth_router
from routes.transactions import router as transactions_router

app = FastAPI(
    title="AI Finance Assistant API",
    description="Backend API for the AI Finance Assistant application",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(transactions_router)
app.include_router(analytics_router)
app.include_router(ai_router)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "AI Finance Assistant API",
        "supabase_configured": bool(settings.supabase_url and settings.supabase_key),
        "gemini_configured": bool(settings.gemini_api_key),
    }
