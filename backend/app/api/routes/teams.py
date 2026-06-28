"""Teams API routes."""
from fastapi import APIRouter, HTTPException
from app.core.data_store import data_store

router = APIRouter()


@router.get("/")
async def get_all_teams():
    """Get all 48 qualified teams."""
    teams = []
    for name, data in data_store.teams.items():
        teams.append({
            "name": name,
            "flag": data.get("flag", "🏳"),
            "confederation": data.get("confederation", ""),
            "elo": data.get("elo", 1800),
            "fifa_rank": data.get("fifa_rank", 50),
            "color": data.get("color", "#888"),
            "players": data.get("players", []),
            "coach": data.get("coach", ""),
        })
    return sorted(teams, key=lambda x: x["elo"], reverse=True)


@router.get("/{team_name}")
async def get_team(team_name: str):
    """Get a specific team by name."""
    team = data_store.teams.get(team_name)
    if not team:
        raise HTTPException(status_code=404, detail=f"Team '{team_name}' not found")
    return {"name": team_name, **team}


@router.get("/{team_name}/stats")
async def get_team_stats(team_name: str):
    """Get detailed stats for a team."""
    team = data_store.teams.get(team_name)
    if not team:
        raise HTTPException(status_code=404, detail=f"Team '{team_name}' not found")

    team_matches = [
        m for m in data_store.matches
        if m["home_team"] == team_name or m["away_team"] == team_name
    ]
    played = [m for m in team_matches if m["status"] == "FT"]
    wins = sum(
        1 for m in played
        if (m["home_team"] == team_name and m["home_score"] > m["away_score"]) or
           (m["away_team"] == team_name and m["away_score"] > m["home_score"])
    )
    goals_for = sum(
        m["home_score"] if m["home_team"] == team_name else m["away_score"]
        for m in played
    )

    return {
        "team": team_name,
        "elo": team.get("elo"),
        "fifa_rank": team.get("fifa_rank"),
        "matches_played": len(played),
        "wins": wins,
        "goals_scored": goals_for,
        "upcoming_matches": [m for m in team_matches if m["status"] == "NS"],
    }
