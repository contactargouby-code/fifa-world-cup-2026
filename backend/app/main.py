"""
FIFA World Cup 2026 Prediction Platform - FastAPI Backend
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from contextlib import asynccontextmanager
import logging

from app.api.routes import predictions, teams, matches, websocket, standings
from app.core.config import settings
from app.core.data_store import data_store
from app.core.live_updater import live_scraper

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    logger.info("🚀 Starting FIFA World Cup 2026 Prediction API...")
    await data_store.initialize()
    logger.info("✅ Data store initialized with 2026 World Cup data")
    await live_scraper.start()
    yield
    live_scraper.stop()
    logger.info("🛑 Shutting down API...")


app = FastAPI(
    title="FIFA World Cup 2026 - Prediction API",
    description="Advanced AI-powered prediction platform for the 2026 FIFA World Cup",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Routes
app.include_router(teams.router, prefix="/api/v1/teams", tags=["Teams"])
app.include_router(matches.router, prefix="/api/v1/matches", tags=["Matches"])
app.include_router(predictions.router, prefix="/api/v1/predictions", tags=["Predictions"])
app.include_router(standings.router, prefix="/api/v1/standings", tags=["Standings"])
app.include_router(websocket.router, prefix="/ws", tags=["WebSocket"])


@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0", "tournament": "FIFA World Cup 2026"}


@app.get("/")
async def root():
    return {"message": "FIFA World Cup 2026 Prediction API", "docs": "/api/docs"}
