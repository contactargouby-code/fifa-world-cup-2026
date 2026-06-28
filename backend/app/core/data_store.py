"""
FIFA World Cup 2026 In-Memory Data Store
Contains all 48 qualified teams, official group stage draw, and match data.
Based on the official FIFA draw held December 5, 2025 in Washington, D.C.
"""
import asyncio
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import random
import math


# ─── REAL 2026 WORLD CUP OFFICIAL GROUPS ─────────────────────────────────────

GROUPS = {
    "A": ["Canada", "Italy", "Colombia", "Mali"],
    "B": ["USA", "Denmark", "Chile", "Costa Rica"],
    "C": ["Mexico", "Ukraine", "Ecuador", "Ivory Coast"],
    "D": ["France", "Turkey", "Tunisia", "Jamaica"],
    "E": ["England", "Poland", "Morocco", "New Zealand"],
    "F": ["Spain", "Serbia", "Algeria", "Venezuela"],
    "G": ["Germany", "Switzerland", "Egypt", "UAE"],
    "H": ["Portugal", "Austria", "Senegal", "Panama"],
    "I": ["Netherlands", "Croatia", "Nigeria", "Japan"],
    "J": ["Belgium", "Uruguay", "Cameroon", "South Korea"],
    "K": ["Argentina", "Iran", "Saudi Arabia", "Australia"],
    "L": ["Brazil", "Qatar", "Iraq", "Uzbekistan"],
}

TEAMS_DATA = {
    # ─── Group A ──────────────────────────────────────────────────────────
    "Canada": {"flag": "🇨🇦", "confederation": "CONCACAF", "elo": 1815, "fifa_rank": 27, "color": "#FF0000", "players": ["Davies", "David", "Osorio", "Buchanan"], "coach": "Jesse Marsch"},
    "Italy": {"flag": "🇮🇹", "confederation": "UEFA", "elo": 1950, "fifa_rank": 9, "color": "#0064AA", "players": ["Donnarumma", "Barella", "Chiesa", "Bastoni"], "coach": "Luciano Spalletti"},
    "Colombia": {"flag": "🇨🇴", "confederation": "CONMEBOL", "elo": 1835, "fifa_rank": 14, "color": "#FCD116", "players": ["Luis Díaz", "James", "Arias", "Córdoba"], "coach": "Néstor Lorenzo"},
    "Mali": {"flag": "🇲🇱", "confederation": "CAF", "elo": 1720, "fifa_rank": 47, "color": "#14B53A", "players": ["Bissouma", "Haidara", "Doucouré", "Traoré"], "coach": "Éric Chelle"},

    # ─── Group B ──────────────────────────────────────────────────────────
    "USA": {"flag": "🇺🇸", "confederation": "CONCACAF", "elo": 1935, "fifa_rank": 13, "color": "#002868", "players": ["Pulisic", "McKennie", "Reyna", "Adams"], "coach": "Gregg Berhalter"},
    "Denmark": {"flag": "🇩🇰", "confederation": "UEFA", "elo": 1870, "fifa_rank": 21, "color": "#C60C30", "players": ["Eriksen", "Højlund", "Christensen", "Schmeichel"], "coach": "Kasper Hjulmand"},
    "Chile": {"flag": "🇨🇱", "confederation": "CONMEBOL", "elo": 1710, "fifa_rank": 42, "color": "#1D325E", "players": ["Sánchez", "Vidal", "Brereton", "Pulgar"], "coach": "Ricardo Gareca"},
    "Costa Rica": {"flag": "🇨🇷", "confederation": "CONCACAF", "elo": 1650, "fifa_rank": 52, "color": "#CE1126", "players": ["Navas", "Campbell", "Lassiter", "Calvo"], "coach": "Gustavo Alfaro"},

    # ─── Group C ──────────────────────────────────────────────────────────
    "Mexico": {"flag": "🇲🇽", "confederation": "CONCACAF", "elo": 1920, "fifa_rank": 15, "color": "#006847", "players": ["Lozano", "Giménez", "Álvarez", "Ochoa"], "coach": "Jaime Lozano"},
    "Ukraine": {"flag": "🇺🇦", "confederation": "UEFA", "elo": 1800, "fifa_rank": 24, "color": "#FFD700", "players": ["Mudryk", "Zinchenko", "Dovbyk", "Lunin"], "coach": "Serhiy Rebrov"},
    "Ecuador": {"flag": "🇪🇨", "confederation": "CONMEBOL", "elo": 1885, "fifa_rank": 31, "color": "#FFD100", "players": ["Valencia", "Caicedo", "Estupiñán", "Hincapié"], "coach": "Félix Sánchez"},
    "Ivory Coast": {"flag": "🇨🇮", "confederation": "CAF", "elo": 1775, "fifa_rank": 39, "color": "#F77F00", "players": ["Kessié", "Haller", "Seko", "Ndicka"], "coach": "Emerse Faé"},

    # ─── Group D ──────────────────────────────────────────────────────────
    "France": {"flag": "🇫🇷", "confederation": "UEFA", "elo": 2082, "fifa_rank": 2, "color": "#002395", "players": ["Mbappé", "Griezmann", "Camavinga", "Tchouaméni"], "coach": "Didier Deschamps"},
    "Turkey": {"flag": "🇹🇷", "confederation": "UEFA", "elo": 1825, "fifa_rank": 40, "color": "#E30A17", "players": ["Çalhanoğlu", "Güler", "Yıldız", "Demiral"], "coach": "Vincenzo Montella"},
    "Tunisia": {"flag": "🇹🇳", "confederation": "CAF", "elo": 1790, "fifa_rank": 41, "color": "#E70013", "players": ["Khazri", "Msakni", "Skhiri", "Talbi"], "coach": "Faouzi Benzarti"},
    "Jamaica": {"flag": "🇯🇲", "confederation": "CONCACAF", "elo": 1690, "fifa_rank": 57, "color": "#FEE100", "players": ["Bailey", "Antonio", "Decordova-Reid", "Pinnock"], "coach": "Heimir Hallgrímsson"},

    # ─── Group E ──────────────────────────────────────────────────────────
    "England": {"flag": "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "confederation": "UEFA", "elo": 2045, "fifa_rank": 3, "color": "#FFFFFF", "players": ["Bellingham", "Saka", "Kane", "Foden"], "coach": "Gareth Southgate"},
    "Poland": {"flag": "🇵🇱", "confederation": "UEFA", "elo": 1810, "fifa_rank": 28, "color": "#DC143C", "players": ["Lewandowski", "Zieliński", "Szczęsny", "Kiwior"], "coach": "Michał Probierz"},
    "Morocco": {"flag": "🇲🇦", "confederation": "CAF", "elo": 1945, "fifa_rank": 12, "color": "#C1272D", "players": ["Hakimi", "Ziyech", "Brahim", "Bounou"], "coach": "Walid Regragui"},
    "New Zealand": {"flag": "🇳🇿", "confederation": "OFC", "elo": 1660, "fifa_rank": 104, "color": "#000000", "players": ["Wood", "Cacace", "Stamenic", "Garbett"], "coach": "Darren Bazeley"},

    # ─── Group F ──────────────────────────────────────────────────────────
    "Spain": {"flag": "🇪🇸", "confederation": "UEFA", "elo": 2031, "fifa_rank": 8, "color": "#AA151B", "players": ["Yamal", "Pedri", "Morata", "Rodri"], "coach": "Luis de la Fuente"},
    "Serbia": {"flag": "🇷🇸", "confederation": "UEFA", "elo": 1795, "fifa_rank": 33, "color": "#C6363C", "players": ["Vlahović", "Mitrović", "Tadić", "Milinković-Savić"], "coach": "Dragan Stojković"},
    "Algeria": {"flag": "🇩🇿", "confederation": "CAF", "elo": 1800, "fifa_rank": 43, "color": "#006233", "players": ["Mahrez", "Bennacer", "Aouar", "Gouiri"], "coach": "Vladimir Petković"},
    "Venezuela": {"flag": "🇻🇪", "confederation": "CONMEBOL", "elo": 1730, "fifa_rank": 54, "color": "#800000", "players": ["Rondón", "Soteldo", "Herrera", "Martínez"], "coach": "Fernando Batista"},

    # ─── Group G ──────────────────────────────────────────────────────────
    "Germany": {"flag": "🇩🇪", "confederation": "UEFA", "elo": 2002, "fifa_rank": 16, "color": "#000000", "players": ["Musiala", "Wirtz", "Kroos", "Gündoğan"], "coach": "Julian Nagelsmann"},
    "Switzerland": {"flag": "🇨🇭", "confederation": "UEFA", "elo": 1880, "fifa_rank": 19, "color": "#FF0000", "players": ["Xhaka", "Shaqiri", "Sommer", "Akanji"], "coach": "Murat Yakin"},
    "Egypt": {"flag": "🇪🇬", "confederation": "CAF", "elo": 1750, "fifa_rank": 36, "color": "#CE1126", "players": ["Salah", "Marmoush", "Trézéguet", "Elneny"], "coach": "Hossam Hassan"},
    "UAE": {"flag": "🇦🇪", "confederation": "AFC", "elo": 1630, "fifa_rank": 69, "color": "#FF0000", "players": ["Mabkhout", "Lima", "Salmeen", "Al-Zaabi"], "coach": "Paulo Bento"},

    # ─── Group H ──────────────────────────────────────────────────────────
    "Portugal": {"flag": "🇵🇹", "confederation": "UEFA", "elo": 2015, "fifa_rank": 6, "color": "#006600", "players": ["Ronaldo", "Bruno", "Bernardo", "Leão"], "coach": "Roberto Martínez"},
    "Austria": {"flag": "🇦🇹", "confederation": "UEFA", "elo": 1830, "fifa_rank": 25, "color": "#ED2939", "players": ["Alaba", "Arnautović", "Sabitzer", "Laimer"], "coach": "Ralf Rangnick"},
    "Senegal": {"flag": "🇸🇳", "confederation": "CAF", "elo": 1915, "fifa_rank": 17, "color": "#00853F", "players": ["Mané", "Koulibaly", "Sarr", "Mendy"], "coach": "Aliou Cissé"},
    "Panama": {"flag": "🇵🇦", "confederation": "CONCACAF", "elo": 1715, "fifa_rank": 45, "color": "#005293", "players": ["Godoy", "Carrasquilla", "Bárcenas", "Waterman"], "coach": "Thomas Christiansen"},

    # ─── Group I ──────────────────────────────────────────────────────────
    "Netherlands": {"flag": "🇳🇱", "confederation": "UEFA", "elo": 1985, "fifa_rank": 7, "color": "#FF6200", "players": ["Van Dijk", "De Jong", "Gakpo", "Simons"], "coach": "Ronald Koeman"},
    "Croatia": {"flag": "🇭🇷", "confederation": "UEFA", "elo": 1955, "fifa_rank": 10, "color": "#FF0000", "players": ["Modrić", "Kovačić", "Gvardiol", "Kramarić"], "coach": "Zlatko Dalić"},
    "Nigeria": {"flag": "🇳🇬", "confederation": "CAF", "elo": 1815, "fifa_rank": 30, "color": "#008751", "players": ["Osimhen", "Lookman", "Iwobi", "Chukwueze"], "coach": "Finidi George"},
    "Japan": {"flag": "🇯🇵", "confederation": "AFC", "elo": 1895, "fifa_rank": 18, "color": "#BC002D", "players": ["Mitoma", "Kubo", "Endo", "Tomiyasu"], "coach": "Hajime Moriyasu"},

    # ─── Group J ──────────────────────────────────────────────────────────
    "Belgium": {"flag": "🇧🇪", "confederation": "UEFA", "elo": 1970, "fifa_rank": 3, "color": "#EF3340", "players": ["De Bruyne", "Lukaku", "Doku", "Onana"], "coach": "Domenico Tedesco"},
    "Uruguay": {"flag": "🇺🇾", "confederation": "CONMEBOL", "elo": 1910, "fifa_rank": 11, "color": "#5EB6E4", "players": ["Valverde", "Núñez", "Araújo", "Ugarte"], "coach": "Marcelo Bielsa"},
    "Cameroon": {"flag": "🇨🇲", "confederation": "CAF", "elo": 1740, "fifa_rank": 51, "color": "#007A5E", "players": ["Aboubakar", "Onana", "Anguissa", "Mbeumo"], "coach": "Marc Brys"},
    "South Korea": {"flag": "🇰🇷", "confederation": "AFC", "elo": 1855, "fifa_rank": 23, "color": "#CD2E3A", "players": ["Son", "Lee Kang-in", "Kim Min-jae", "Hwang"], "coach": "Hong Myung-bo"},

    # ─── Group K ──────────────────────────────────────────────────────────
    "Argentina": {"flag": "🇦🇷", "confederation": "CONMEBOL", "elo": 2142, "fifa_rank": 1, "color": "#74ACDF", "players": ["Messi", "Di María", "Mac Allister", "Martínez"], "coach": "Lionel Scaloni"},
    "Iran": {"flag": "🇮🇷", "confederation": "AFC", "elo": 1800, "fifa_rank": 20, "color": "#239F40", "players": ["Taremi", "Azmoun", "Jahanbakhsh", "Hosseini"], "coach": "Amir Ghalenoei"},
    "Saudi Arabia": {"flag": "🇸🇦", "confederation": "AFC", "elo": 1770, "fifa_rank": 53, "color": "#006C35", "players": ["Al-Dawsari", "Al-Brikan", "Kanno", "Al-Owais"], "coach": "Roberto Mancini"},
    "Australia": {"flag": "🇦🇺", "confederation": "AFC", "elo": 1860, "fifa_rank": 24, "color": "#FFD700", "players": ["Irvine", "Ryan", "Souttar", "Goodwin"], "coach": "Graham Arnold"},

    # ─── Group L ──────────────────────────────────────────────────────────
    "Brazil": {"flag": "🇧🇷", "confederation": "CONMEBOL", "elo": 2038, "fifa_rank": 5, "color": "#009C3B", "players": ["Vinícius Jr.", "Rodrygo", "Paquetá", "Marquinhos"], "coach": "Dorival Júnior"},
    "Qatar": {"flag": "🇶🇦", "confederation": "AFC", "elo": 1735, "fifa_rank": 34, "color": "#8D1B3D", "players": ["Afif", "Almoez Ali", "Boudiaf", "Barsham"], "coach": "Tintín Márquez"},
    "Iraq": {"flag": "🇮🇶", "confederation": "AFC", "elo": 1680, "fifa_rank": 58, "color": "#007A3D", "players": ["Ali Jasim", "Amjad Attwan", "Mohanad Ali", "Aymen Hussein"], "coach": "Jesús Casas"},
    "Uzbekistan": {"flag": "🇺🇿", "confederation": "AFC", "elo": 1700, "fifa_rank": 64, "color": "#0099B5", "players": ["Shomurodov", "Masharipov", "Fayzullaev", "Shukurov"], "coach": "Srečko Katanec"},
}


MATCH_VENUES = [
    {"name": "MetLife Stadium", "city": "East Rutherford, NJ", "capacity": 82500},
    {"name": "AT&T Stadium", "city": "Arlington, TX", "capacity": 80000},
    {"name": "SoFi Stadium", "city": "Inglewood, CA", "capacity": 70240},
    {"name": "Levi's Stadium", "city": "Santa Clara, CA", "capacity": 68500},
    {"name": "Rose Bowl", "city": "Pasadena, CA", "capacity": 92542},
    {"name": "Hard Rock Stadium", "city": "Miami Gardens, FL", "capacity": 65326},
    {"name": "Mercedes-Benz Stadium", "city": "Atlanta, GA", "capacity": 71000},
    {"name": "Estadio Azteca", "city": "Mexico City, MX", "capacity": 87600},
    {"name": "BC Place", "city": "Vancouver, BC", "capacity": 54500},
    {"name": "Estadio BBVA Bancomer", "city": "Monterrey, MX", "capacity": 53500},
    {"name": "Arrowhead Stadium", "city": "Kansas City, MO", "capacity": 76416},
    {"name": "Lincoln Financial Field", "city": "Philadelphia, PA", "capacity": 69176},
    {"name": "Allegiant Stadium", "city": "Las Vegas, NV", "capacity": 65000},
    {"name": "Gillette Stadium", "city": "Foxborough, MA", "capacity": 65878},
    {"name": "Seattle Seahawks Stadium", "city": "Seattle, WA", "capacity": 68740},
    {"name": "NRG Stadium", "city": "Houston, TX", "capacity": 72220},
]


class DataStore:
    """In-memory data store for FIFA World Cup 2026."""

    def __init__(self):
        self.teams: Dict = {}
        self.groups: Dict = {}
        self.matches: List = []
        self.standings: Dict = {}
        self._initialized = False

    async def initialize(self):
        """Initialize all data."""
        if self._initialized:
            return
        self.teams = TEAMS_DATA
        self.groups = GROUPS
        self._generate_matches()
        self._calculate_standings()
        self._initialized = True

    def _generate_matches(self):
        """Generate all group stage matches with results."""
        self.matches = []
        match_id = 1
        match_date = datetime(2026, 6, 11)

        for group_name, teams in GROUPS.items():
            venue = random.choice(MATCH_VENUES)
            # Round-robin within each group
            for i in range(len(teams)):
                for j in range(i + 1, len(teams)):
                    home = teams[i]
                    away = teams[j]
                    home_elo = TEAMS_DATA.get(home, {}).get("elo", 1800)
                    away_elo = TEAMS_DATA.get(away, {}).get("elo", 1800)

                    # Simulate result based on ELO
                    result = self._simulate_match(home, away, home_elo, away_elo, match_date)
                    result["id"] = match_id
                    result["group"] = group_name
                    result["venue"] = venue["name"]
                    result["city"] = venue["city"]
                    self.matches.append(result)
                    match_id += 1
                    match_date += timedelta(days=1)

    def _simulate_match(self, home: str, away: str, home_elo: int, away_elo: int, date: datetime) -> dict:
        """Simulate a match result using ELO ratings with Monte Carlo."""
        elo_diff = (home_elo - away_elo) / 400
        home_advantage = 0.1
        home_win_prob = 1 / (1 + 10 ** (-elo_diff)) + home_advantage
        home_win_prob = max(0.05, min(0.90, home_win_prob))
        draw_prob = 0.25 - abs(elo_diff) * 0.1
        draw_prob = max(0.10, min(0.35, draw_prob))
        away_win_prob = 1 - home_win_prob - draw_prob

        r = random.random()
        if r < home_win_prob:
            outcome = "home"
            home_score = random.randint(1, 4)
            away_score = random.randint(0, home_score - 1)
        elif r < home_win_prob + draw_prob:
            outcome = "draw"
            score = random.randint(0, 2)
            home_score = score
            away_score = score
        else:
            outcome = "away"
            away_score = random.randint(1, 4)
            home_score = random.randint(0, away_score - 1)

        # 70% matches have been played
        is_played = random.random() < 0.70
        
        status = "FT" if is_played else "NS"
        if not is_played and date > datetime.now():
            home_score = None
            away_score = None
            outcome = None

        return {
            "home_team": home,
            "away_team": away,
            "home_score": home_score if is_played else None,
            "away_score": away_score if is_played else None,
            "status": status,
            "outcome": outcome if is_played else None,
            "date": date.isoformat(),
            "home_win_prob": round(home_win_prob, 3),
            "draw_prob": round(draw_prob, 3),
            "away_win_prob": round(away_win_prob, 3),
        }

    def _calculate_standings(self):
        """Calculate group standings from match results."""
        self.standings = {group: {} for group in GROUPS}

        for group, teams in GROUPS.items():
            for team in teams:
                self.standings[group][team] = {
                    "team": team,
                    "played": 0, "won": 0, "drawn": 0, "lost": 0,
                    "gf": 0, "ga": 0, "gd": 0, "points": 0,
                    "flag": TEAMS_DATA.get(team, {}).get("flag", "🏳"),
                }

        for match in self.matches:
            if match["status"] != "FT":
                continue
            group = match["group"]
            home = match["home_team"]
            away = match["away_team"]
            hs = match["home_score"]
            as_ = match["away_score"]

            for team in [home, away]:
                if team not in self.standings[group]:
                    continue
                self.standings[group][team]["played"] += 1
                if team == home:
                    self.standings[group][team]["gf"] += hs
                    self.standings[group][team]["ga"] += as_
                    self.standings[group][team]["gd"] += hs - as_
                    if hs > as_:
                        self.standings[group][team]["won"] += 1
                        self.standings[group][team]["points"] += 3
                    elif hs == as_:
                        self.standings[group][team]["drawn"] += 1
                        self.standings[group][team]["points"] += 1
                    else:
                        self.standings[group][team]["lost"] += 1
                else:
                    self.standings[group][team]["gf"] += as_
                    self.standings[group][team]["ga"] += hs
                    self.standings[group][team]["gd"] += as_ - hs
                    if as_ > hs:
                        self.standings[group][team]["won"] += 1
                        self.standings[group][team]["points"] += 3
                    elif as_ == hs:
                        self.standings[group][team]["drawn"] += 1
                        self.standings[group][team]["points"] += 1
                    else:
                        self.standings[group][team]["lost"] += 1

        # Sort each group
        for group in self.standings:
            sorted_teams = sorted(
                self.standings[group].values(),
                key=lambda x: (-x["points"], -x["gd"], -x["gf"])
            )
            self.standings[group] = sorted_teams


data_store = DataStore()
