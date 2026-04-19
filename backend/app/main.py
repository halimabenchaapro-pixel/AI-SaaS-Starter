from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from app.config import settings
from app.routers import auth, ai, billing, users, documents

limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="ScribeAI API",
    description="AI-powered text tool API",
    version="1.0.0",
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(ai.router)
app.include_router(billing.router)
app.include_router(users.router)
app.include_router(documents.router)


@app.get("/")
async def root():
    return {"message": "ScribeAI API is running", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "healthy"}
