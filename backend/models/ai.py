from pydantic import BaseModel, Field


class CategorizeRequest(BaseModel):
    descriptions: list[str] = Field(min_length=1, max_length=500)


class CategorizeResultItem(BaseModel):
    description: str
    category: str


class CategorizeResponse(BaseModel):
    results: list[CategorizeResultItem]
    ai_available: bool
    fallback_used: bool
    message: str | None = None


class AskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)


class AskResponse(BaseModel):
    answer: str
    data: dict
