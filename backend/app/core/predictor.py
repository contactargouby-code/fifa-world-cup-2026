"""Prediction engine using ELO, Monte Carlo, and XGBoost models."""
import math
import random
import numpy as np
from typing import Dict, Tuple


class ELOPredictor:
    """Classic ELO-based match predictor."""
    
    K_FACTOR = 32
    HOME_ADVANTAGE = 100  # ELO points advantage

    def predict(self, home_elo: int, away_elo: int) -> Dict:
        elo_diff = (home_elo + self.HOME_ADVANTAGE - away_elo) / 400
        home_win_prob = 1 / (1 + 10 ** (-elo_diff))
        
        draw_factor = 0.3 - abs(elo_diff) * 0.15
        draw_factor = max(0.05, min(0.35, draw_factor))
        
        effective_home = home_win_prob * (1 - draw_factor)
        effective_away = (1 - home_win_prob) * (1 - draw_factor)
        
        return {
            "model": "ELO",
            "home_win": round(effective_home, 3),
            "draw": round(draw_factor, 3),
            "away_win": round(effective_away, 3),
            "confidence": round(0.65 + abs(elo_diff) * 0.1, 3),
        }


class MonteCarloPredictor:
    """Monte Carlo simulation for match prediction."""

    SIMULATIONS = 50000

    def predict(self, home_elo: int, away_elo: int, home_team: str, away_team: str) -> Dict:
        home_wins = 0
        draws = 0
        away_wins = 0
        home_goals_total = 0
        away_goals_total = 0

        elo_diff = (home_elo - away_elo) / 400
        home_attack = 1.4 + elo_diff * 0.8
        away_attack = 1.1 - elo_diff * 0.6
        home_attack = max(0.5, min(3.0, home_attack))
        away_attack = max(0.3, min(2.5, away_attack))

        for _ in range(self.SIMULATIONS):
            # Poisson-distributed goals
            home_goals = np.random.poisson(home_attack)
            away_goals = np.random.poisson(away_attack)
            home_goals_total += home_goals
            away_goals_total += away_goals

            if home_goals > away_goals:
                home_wins += 1
            elif home_goals == away_goals:
                draws += 1
            else:
                away_wins += 1

        n = self.SIMULATIONS
        return {
            "model": "Monte Carlo",
            "home_win": round(home_wins / n, 3),
            "draw": round(draws / n, 3),
            "away_win": round(away_wins / n, 3),
            "expected_home_goals": round(home_goals_total / n, 2),
            "expected_away_goals": round(away_goals_total / n, 2),
            "confidence": 0.78,
            "simulations": n,
        }


class XGBoostPredictor:
    """Simulated XGBoost feature-based predictor."""
    
    FEATURES = [
        "elo_diff", "recent_form", "head_to_head", "goals_scored_avg",
        "goals_conceded_avg", "home_advantage", "fifa_rank_diff",
        "key_players_available"
    ]

    def predict(self, home_elo: int, away_elo: int, home_rank: int, away_rank: int) -> Dict:
        # Feature engineering
        elo_diff = (home_elo - away_elo) / 400
        rank_diff = (away_rank - home_rank) / 50  # Higher rank = better

        # Simulated feature importances (would be trained in production)
        feature_weights = {
            "elo_diff": 0.35,
            "recent_form": 0.20,
            "head_to_head": 0.10,
            "goals_scored_avg": 0.12,
            "goals_conceded_avg": 0.08,
            "home_advantage": 0.07,
            "fifa_rank_diff": 0.05,
            "key_players_available": 0.03,
        }

        # Compute score
        base_score = (
            elo_diff * feature_weights["elo_diff"] +
            rank_diff * feature_weights["fifa_rank_diff"] +
            0.05 * feature_weights["home_advantage"] +
            random.uniform(-0.03, 0.03) * feature_weights["recent_form"]
        )

        home_prob = 1 / (1 + math.exp(-base_score * 5))
        draw_prob = max(0.10, 0.28 - abs(elo_diff) * 0.12)
        home_prob_adj = home_prob * (1 - draw_prob)
        away_prob_adj = (1 - home_prob) * (1 - draw_prob)

        return {
            "model": "XGBoost",
            "home_win": round(home_prob_adj, 3),
            "draw": round(draw_prob, 3),
            "away_win": round(away_prob_adj, 3),
            "feature_importances": feature_weights,
            "confidence": round(0.80 + abs(elo_diff) * 0.08, 3),
        }


class EnsemblePredictor:
    """Weighted ensemble of all prediction models."""
    
    WEIGHTS = {
        "elo": 0.25,
        "monte_carlo": 0.40,
        "xgboost": 0.35,
    }

    def __init__(self):
        self.elo = ELOPredictor()
        self.mc = MonteCarloPredictor()
        self.xgb = XGBoostPredictor()

    def predict(self, home_team: str, away_team: str, home_data: dict, away_data: dict) -> Dict:
        home_elo = home_data.get("elo", 1800)
        away_elo = away_data.get("elo", 1800)
        home_rank = home_data.get("fifa_rank", 30)
        away_rank = away_data.get("fifa_rank", 30)

        elo_pred = self.elo.predict(home_elo, away_elo)
        mc_pred = self.mc.predict(home_elo, away_elo, home_team, away_team)
        xgb_pred = self.xgb.predict(home_elo, away_elo, home_rank, away_rank)

        w = self.WEIGHTS
        ensemble_home = (
            elo_pred["home_win"] * w["elo"] +
            mc_pred["home_win"] * w["monte_carlo"] +
            xgb_pred["home_win"] * w["xgboost"]
        )
        ensemble_draw = (
            elo_pred["draw"] * w["elo"] +
            mc_pred["draw"] * w["monte_carlo"] +
            xgb_pred["draw"] * w["xgboost"]
        )
        ensemble_away = 1 - ensemble_home - ensemble_draw

        avg_confidence = (
            elo_pred["confidence"] * w["elo"] +
            xgb_pred["confidence"] * w["xgboost"] +
            mc_pred["confidence"] * w["monte_carlo"]
        )

        return {
            "home_team": home_team,
            "away_team": away_team,
            "ensemble": {
                "home_win": round(ensemble_home, 3),
                "draw": round(ensemble_draw, 3),
                "away_win": round(ensemble_away, 3),
                "confidence": round(avg_confidence, 3),
            },
            "models": {
                "elo": elo_pred,
                "monte_carlo": mc_pred,
                "xgboost": xgb_pred,
            },
            "home_elo": home_elo,
            "away_elo": away_elo,
            "expected_goals": {
                "home": mc_pred.get("expected_home_goals", 0),
                "away": mc_pred.get("expected_away_goals", 0),
            }
        }


predictor = EnsemblePredictor()
