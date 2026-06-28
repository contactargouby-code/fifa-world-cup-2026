"""Matches API routes."""
from fastapi import APIRouter, Query
from typing import Optional
from app.core.data_store import data_store

router = APIRouter()


@router.get("/")
async def get_matches(
    group: Optional[str] = None,
    status: Optional[str] = None,
    team: Optional[str] = None,
):
    """Get matches with optional filters."""
    matches = data_store.matches
    if group:
        matches = [m for m in matches if m.get("group", "").upper() == group.upper()]
    if status:
        matches = [m for m in matches if m["status"].upper() == status.upper()]
    if team:
        matches = [m for m in matches if team in (m["home_team"], m["away_team"])]
    return matches


@router.get("/live")
async def get_live_matches():
    """Get currently live matches."""
    return [m for m in data_store.matches if m["status"] in ("1H", "HT", "2H")]


@router.get("/upcoming")
async def get_upcoming_matches():
    """Get scheduled upcoming matches."""
    return [m for m in data_store.matches if m["status"] == "NS"][:10]


@router.get("/results")
async def get_finished_matches():
    """Get all finished matches."""
    return [m for m in data_store.matches if m["status"] == "FT"]


@router.get("/{match_id}")
async def get_match(match_id: int):
    """Get a specific match by ID."""
    for match in data_store.matches:
        if match["id"] == match_id:
            return match
    return {"error": "Match not found"}
