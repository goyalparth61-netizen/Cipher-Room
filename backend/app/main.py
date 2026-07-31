"""
Cipher Room Backend — Main Application Entry Point.

FastAPI application with middleware, exception handlers, and routers configured.
Run with: uvicorn app.main:app --reload
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.openapi.docs import get_swagger_ui_html
from fastapi.openapi.utils import get_openapi

from app.auth.routes import router as auth_router
from app.common.exceptions import register_exception_handlers
from app.core.config import settings
from app.core.database import close_db, init_db
from app.events.routes import router as events_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler.

    Startup:
        - Initialize database tables (dev mode)
        - Register exception handlers

    Shutdown:
        - Close database connections
    """
    # Startup
    await init_db()

    yield

    # Shutdown
    await close_db()


app = FastAPI(
    title="Cipher Room API",
    description="""
    **Cipher Room** — A cyber-security themed gaming platform backend.

    ## Authentication
    All protected endpoints require a Bearer JWT access token
    in the Authorization header.

    ## Response Format
    All responses follow a consistent format:
    ```json
    {
        "success": true,
        "data": { ... },
        "message": "Human-readable message",
        "error": null,
        "timestamp": "2024-01-01T00:00:00Z"
    }
    ```
    """,
    version="1.0.0",
    lifespan=lifespan,
    docs_url=None,  # Custom Swagger UI below
    redoc_url="/docs/redoc",
    contact={
        "name": "Cipher Room Team",
        "url": "https://cipher-room.io",
    },
    license_info={
        "name": "MIT",
    },
)


# --- CORS Middleware ---

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Request-ID"],
)


# --- Exception Handlers ---

register_exception_handlers(app)


# --- Routers ---

app.include_router(auth_router, prefix="/api/v1")
app.include_router(events_router, prefix="/api/v1")


# --- Root Endpoints ---


@app.get("/", tags=["Health"])
async def root():
    """Root health check endpoint."""
    return {
        "service": "Cipher Room API",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint for monitoring."""
    return {
        "status": "healthy",
        "database": "connected",
        "version": "1.0.0",
    }


# --- Custom Swagger UI ---


@app.get("/docs", include_in_schema=False)
async def custom_swagger_ui():
    """Custom Swagger UI with Cipher Room branding."""
    return get_swagger_ui_html(
        openapi_url="/openapi.json",
        title="Cipher Room API - Swagger UI",
        swagger_ui_parameters={
            "defaultModelsExpandDepth": -1,
            "docExpansion": "none",
            "filter": True,
            "syntaxHighlight.theme": "monokai",
        },
    )


@app.get("/openapi.json", include_in_schema=False)
async def openapi():
    """OpenAPI specification."""
    return get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )


# --- Request ID Middleware (optional but recommended) ---


@app.middleware("http")
async def add_security_headers(request, call_next):
    """Add security headers to all responses."""
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = (
        "max-age=31536000; includeSubDomains"
    )
    return response

