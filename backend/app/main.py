from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routers import auth, ai, billing, users, documents

app = FastAPI(
    title="ScribeAI API",
    description="AI-powered text tool API",
    version="1.0.0",
)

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
