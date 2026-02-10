"""
CodeTeacher Backend - FastAPI application entry point.
Provides API endpoints for code explanation, repository management, and chat.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import repos, files, explain, chat

app = FastAPI(
    title="CodeTeacher API",
    description="Educational code explanation API powered by frontier AI models",
    version="1.0.0",
)

# Configure CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(repos.router, prefix="/api/repos", tags=["repositories"])
app.include_router(files.router, prefix="/api/files", tags=["files"])
app.include_router(explain.router, prefix="/api/explain", tags=["explanations"])
app.include_router(chat.router, prefix="/api/chat", tags=["chat"])


@app.get("/")
async def root():
    """Health check endpoint."""
    return {"status": "ok", "service": "CodeTeacher API"}


@app.get("/api/health")
async def health_check():
    """Detailed health check."""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "features": {
            "streaming": True,
            "local_repos": True,
            "github_clone": True,
        },
    }
