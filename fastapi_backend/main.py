import os
import uuid
import math
import json
from typing import Optional, List
from uuid import UUID

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, validator
from dotenv import load_dotenv
from openai import AsyncOpenAI

# ───────────────────────────────────────────────────────────────
# Setup
# ───────────────────────────────────────────────────────────────

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    raise RuntimeError("OPENAI_API_KEY not found in environment")

client = AsyncOpenAI(api_key=OPENAI_API_KEY)

app = FastAPI(title="AI Middleware BFF", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPPORTED_LANGUAGES = {"en", "es", "fr", "de", "it", "pt", "ja", "zh", "ko", "ar"}
PAGE_SIZE = 5
VAGUE_TERMS = {"stuff", "things", "something", "anything", "idk", "dunno", "whatever"}

# ───────────────────────────────────────────────────────────────
# Models
# ───────────────────────────────────────────────────────────────

class PromptRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    targetLanguage: str
    contextId: Optional[UUID] = None

    @validator("prompt")
    def validate_prompt(cls, v):
        if not v.strip():
            raise ValueError("Prompt cannot be blank")
        return v.strip()

    @validator("targetLanguage")
    def validate_language(cls, v):
        v = v.lower().strip()
        if v not in SUPPORTED_LANGUAGES:
            raise ValueError("Language not supported")
        return v


class PaginationMeta(BaseModel):
    page: int
    pageSize: int
    total: int
    totalPages: int
    hasNext: bool
    hasPrev: bool


class InsightResponse(BaseModel):
    status: str
    data: List[dict]
    pagination: PaginationMeta
    contextId: str


class ClarificationResponse(BaseModel):
    status: str
    message: str


# ───────────────────────────────────────────────────────────────
# Helpers
# ───────────────────────────────────────────────────────────────

def needs_clarification(prompt: str) -> bool:
    if len(prompt) < 5:
        return True
    words = set(prompt.lower().split())
    if words & VAGUE_TERMS:
        return True
    meaningful = [w for w in words if len(w) > 2]
    if len(meaningful) < 2:
        return True
    return False


async def generate_ai_insights(prompt: str, language: str) -> List[dict]:
    """
    Calls GPT-3.5 Turbo and returns structured insights.
    """

    system_prompt = f"""
You are a professional AI business analyst.

Generate exactly 12 structured insights about the user topic.
Respond fully in {language.upper()}.

Each insight must include:
- title
- content (2-3 sentences)
- category
- confidence (0.6 to 0.95 float)

Return ONLY valid JSON array in this format:
[
  {{
    "title": "...",
    "content": "...",
    "category": "...",
    "confidence": 0.82
  }}
]
"""

    try:
        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            temperature=0.7,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": prompt},
            ],
        )
    except Exception:
        raise HTTPException(status_code=500, detail="AI service unavailable")

    raw_output = response.choices[0].message.content

    try:
        parsed = json.loads(raw_output)
    except Exception:
        raise HTTPException(status_code=500, detail="AI returned invalid JSON")

    insights = []
    for item in parsed:
        insights.append({
            "id": str(uuid.uuid4()),
            "title": item.get("title"),
            "content": item.get("content"),
            "language": language,
            "confidence": item.get("confidence", 0.75),
            "category": item.get("category", "General"),
            "created_at": "2026-01-01T00:00:00Z",
        })

    return insights


# ───────────────────────────────────────────────────────────────
# Endpoints
# ───────────────────────────────────────────────────────────────

@app.post("/api/prompt", response_model=None)
async def handle_prompt(body: PromptRequest, page: int = 1):

    if needs_clarification(body.prompt):
        return ClarificationResponse(
            status="NEEDS_CLARIFICATION",
            message="Your prompt is too vague. Please provide more detailed context."
        )

    all_insights = await generate_ai_insights(
        body.prompt,
        body.targetLanguage
    )

    total = len(all_insights)
    total_pages = math.ceil(total / PAGE_SIZE)
    page = max(1, min(page, total_pages))

    start = (page - 1) * PAGE_SIZE
    end = start + PAGE_SIZE
    paginated = all_insights[start:end]

    return InsightResponse(
        status="SUCCESS",
        data=paginated,
        pagination=PaginationMeta(
            page=page,
            pageSize=PAGE_SIZE,
            total=total,
            totalPages=total_pages,
            hasNext=page < total_pages,
            hasPrev=page > 1,
        ),
        contextId=str(body.contextId or uuid.uuid4()),
    )


@app.get("/api/health")
async def health():
    return {"status": "ok"}


# ───────────────────────────────────────────────────────────────
# Custom Validation Errors
# ───────────────────────────────────────────────────────────────

@app.exception_handler(RequestValidationError)
async def validation_error_handler(request, exc):
    errors = exc.errors()
    first = errors[0] if errors else {}
    field = ".".join(str(x) for x in first.get("loc", []))
    msg = first.get("msg", "Validation error")

    if "targetLanguage" in field:
        return JSONResponse(
            status_code=422,
            content={"error": "INVALID_LANGUAGE", "message": msg},
        )

    if "prompt" in field:
        return JSONResponse(
            status_code=400,
            content={"error": "INVALID_PROMPT", "message": msg},
        )

    return JSONResponse(
        status_code=422,
        content={"error": "VALIDATION_ERROR", "message": msg},
    )