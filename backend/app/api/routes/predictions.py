"""Predictions API routes."""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.core.data_store import data_store
from app.core.predictor import predictor

router = APIRouter()


class MatchRequest(BaseModel):
    home_team: str
    away_team: str


@router.post("/match")
async def predict_match(request: MatchRequest):
    """Predict a match using ensemble AI models."""
    home_data = data_store.teams.get(request.home_team)
    away_data = data_store.teams.get(request.away_team)
    if not home_data:
        raise HTTPException(404, f"Team '{request.home_team}' not found")
    if not away_data:
        raise HTTPException(404, f"Team '{request.away_team}' not found")

    return predictor.predict(request.home_team, request.away_team, home_data, away_data)


@router.get("/tournament")
async def predict_tournament():
    """Run a full tournament simulation."""
    from app.core.data_store import GROUPS, TEAMS_DATA
    import random

    results = {}

    # Simulate knockout from group leaders
    group_winners = {}
    group_runners = {}

    for group, teams in GROUPS.items():
        sorted_teams = sorted(
            teams,
            key=lambda t: TEAMS_DATA.get(t, {}).get("elo", 1800),
            reverse=True
        )
        group_winners[group] = sorted_teams[0]
        group_runners[group] = sorted_teams[1]

    groups = list(GROUPS.keys())
    r16 = []
    for i in range(0, len(groups), 2):
        g1, g2 = groups[i], groups[i + 1]
        r16.append((group_winners[g1], group_runners[g2]))
        r16.append((group_runners[g1], group_winners[g2]))

    def simulate_ko(team_a, team_b):
        elo_a = TEAMS_DATA.get(team_a, {}).get("elo", 1800)
        elo_b = TEAMS_DATA.get(team_b, {}).get("elo", 1800)
        prob = 1 / (1 + 10 ** ((elo_b - elo_a) / 400))
        return team_a if random.random() < prob else team_b

    qf = [simulate_ko(a, b) for a, b in r16]
    sf = [simulate_ko(qf[i], qf[i+1]) for i in range(0, len(qf), 2)]
    finalists = [simulate_ko(sf[i], sf[i+1]) for i in range(0, len(sf), 2)]
    champion = simulate_ko(finalists[0], finalists[1]) if len(finalists) >= 2 else (finalists[0] if finalists else None)

    return {
        "round_of_16": [{"match": i+1, "home": a, "away": b} for i, (a, b) in enumerate(r16)],
        "quarter_finals": qf,
        "semi_finals": sf,
        "finalists": finalists,
        "champion": champion,
        "champion_flag": TEAMS_DATA.get(champion, {}).get("flag", "🏳") if champion else "",
    }


@router.get("/rankings")
async def get_elo_rankings():
    """Get all teams ranked by ELO."""
    teams = [
        {
            "rank": i + 1,
            "team": name,
            "elo": data.get("elo", 1800),
            "flag": data.get("flag", "🏳"),
            "confederation": data.get("confederation", ""),
            "fifa_rank": data.get("fifa_rank", 50),
        }
        for i, (name, data) in enumerate(
            sorted(data_store.teams.items(), key=lambda x: x[1].get("elo", 1800), reverse=True)
        )
    ]
    return teams
