"""Standings API routes."""
from fastapi import APIRouter
from app.core.data_store import data_store

router = APIRouter()


@router.get("/")
async def get_all_standings():
    """Get standings for all groups."""
    return {
        group: teams
        for group, teams in data_store.standings.items()
    }


@router.get("/{group}")
async def get_group_standings(group: str):
    """Get standings for a specific group."""
    group = group.upper()
    if group not in data_store.standings:
        return {"error": f"Group {group} not found"}
    return {
        "group": group,
        "standings": data_store.standings[group]
    }
