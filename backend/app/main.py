from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.v1 import api_router
from app.core.config import settings
from app.core.database import init_db

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("skillbridge")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting %s in %s mode", settings.APP_NAME, settings.ENVIRONMENT)
    try:
        init_db()
    except Exception as exc:  # noqa: BLE001
        logger.warning("init_db skipped: %s", exc)
    yield
    logger.info("Shutting down")


app = FastAPI(
    title=f"{settings.APP_NAME} API",
    version="1.0.0",
    description="AI-Powered Student Skill & Micro-Job Ecosystem",
    lifespan=lifespan,
)

@app.middleware("http")
async def unhandled_exception_middleware(request, call_next):
    """Catch unhandled exceptions inside the CORS layer so error responses
    still carry CORS headers (otherwise browsers report them as CORS failures)."""
    try:
        return await call_next(request)
    except Exception:  # noqa: BLE001
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return JSONResponse(status_code=500, content={"detail": "Internal server error"})


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/")
def root() -> JSONResponse:
    return JSONResponse(
        {
            "name": settings.APP_NAME,
            "status": "ok",
            "docs": "/docs",
            "version": app.version,
        }
    )


@app.get("/health")
def health() -> dict:
    return {"status": "healthy"}
