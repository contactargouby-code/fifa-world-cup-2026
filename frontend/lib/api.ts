const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function fetchTeams() {
  try {
    const res = await fetch(`${API_URL}/teams/`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error("API error");
    return res.json();
  } catch { return getMockTeams(); }
}

export async function fetchMatches(group?: string, status?: string) {
  try {
    const params = new URLSearchParams();
    if (group) params.set("group", group);
    if (status) params.set("status", status);
    const res = await fetch(`${API_URL}/matches/?${params}`, { next: { revalidate: 30 } });
    if (!res.ok) throw new Error("API error");
    return res.json();
  } catch { return getMockMatches(); }
}

export async function fetchStandings() {
  try {
    const res = await fetch(`${API_URL}/standings/`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error("API error");
    return res.json();
  } catch { return getMockStandings(); }
}

export async function predictMatch(home: string, away: string) {
  try {
    const res = await fetch(`${API_URL}/predictions/match`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ home_team: home, away_team: away }),
    });
    if (!res.ok) throw new Error("API error");
    return res.json();
  } catch { return getMockPrediction(home, away); }
}

export async function fetchTournamentPrediction() {
  try {
    const res = await fetch(`${API_URL}/predictions/tournament`);
    if (!res.ok) throw new Error("API error");
    return res.json();
  } catch { return getMockTournament(); }
}

// ── MOCK DATA (fallback when backend offline) ─────────────────────
const TEAMS = [
  { name: "Canada", flag: "🇨🇦", confederation: "CONCACAF", elo: 1815, fifa_rank: 27, color: "#FF0000", players: ["Davies","David","Osorio","Buchanan"], coach: "Jesse Marsch" },
  { name: "Italy", flag: "🇮🇹", confederation: "UEFA", elo: 1950, fifa_rank: 9, color: "#0064AA", players: ["Donnarumma","Barella","Chiesa","Bastoni"], coach: "Luciano Spalletti" },
  { name: "Colombia", flag: "🇨🇴", confederation: "CONMEBOL", elo: 1835, fifa_rank: 14, color: "#FCD116", players: ["Luis Díaz","James","Arias","Córdoba"], coach: "Néstor Lorenzo" },
  { name: "Mali", flag: "🇲🇱", confederation: "CAF", elo: 1720, fifa_rank: 47, color: "#14B53A", players: ["Bissouma","Haidara","Doucouré","Traoré"], coach: "Éric Chelle" },
  { name: "USA", flag: "🇺🇸", confederation: "CONCACAF", elo: 1935, fifa_rank: 13, color: "#002868", players: ["Pulisic","McKennie","Reyna","Adams"], coach: "Gregg Berhalter" },
  { name: "Denmark", flag: "🇩🇰", confederation: "UEFA", elo: 1870, fifa_rank: 21, color: "#C60C30", players: ["Eriksen","Højlund","Christensen","Schmeichel"], coach: "Kasper Hjulmand" },
  { name: "Chile", flag: "🇨🇱", confederation: "CONMEBOL", elo: 1710, fifa_rank: 42, color: "#1D325E", players: ["Sánchez","Vidal","Brereton","Pulgar"], coach: "Ricardo Gareca" },
  { name: "Costa Rica", flag: "🇨🇷", confederation: "CONCACAF", elo: 1650, fifa_rank: 52, color: "#CE1126", players: ["Navas","Campbell","Lassiter","Calvo"], coach: "Gustavo Alfaro" },
  { name: "Mexico", flag: "🇲🇽", confederation: "CONCACAF", elo: 1920, fifa_rank: 15, color: "#006847", players: ["Lozano","Giménez","Álvarez","Ochoa"], coach: "Jaime Lozano" },
  { name: "Ukraine", flag: "🇺🇦", confederation: "UEFA", elo: 1800, fifa_rank: 24, color: "#FFD700", players: ["Mudryk","Zinchenko","Dovbyk","Lunin"], coach: "Serhiy Rebrov" },
  { name: "Ecuador", flag: "🇪🇨", confederation: "CONMEBOL", elo: 1885, fifa_rank: 31, color: "#FFD100", players: ["Valencia","Caicedo","Estupiñán","Hincapié"], coach: "Félix Sánchez" },
  { name: "Ivory Coast", flag: "🇨🇮", confederation: "CAF", elo: 1775, fifa_rank: 39, color: "#F77F00", players: ["Kessié","Haller","Seko","Ndicka"], coach: "Emerse Faé" },
  { name: "France", flag: "🇫🇷", confederation: "UEFA", elo: 2082, fifa_rank: 2, color: "#002395", players: ["Mbappé","Griezmann","Camavinga","Tchouaméni"], coach: "Didier Deschamps" },
  { name: "Turkey", flag: "🇹🇷", confederation: "UEFA", elo: 1825, fifa_rank: 40, color: "#E30A17", players: ["Çalhanoğlu","Güler","Yıldız","Demiral"], coach: "Vincenzo Montella" },
  { name: "Tunisia", flag: "🇹🇳", confederation: "CAF", elo: 1790, fifa_rank: 41, color: "#E70013", players: ["Khazri","Msakni","Skhiri","Talbi"], coach: "Faouzi Benzarti" },
  { name: "Jamaica", flag: "🇯🇲", confederation: "CONCACAF", elo: 1690, fifa_rank: 57, color: "#FEE100", players: ["Bailey","Antonio","Decordova-Reid","Pinnock"], coach: "Heimir Hallgrímsson" },
  { name: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", confederation: "UEFA", elo: 2045, fifa_rank: 3, color: "#FFFFFF", players: ["Bellingham","Saka","Kane","Foden"], coach: "Gareth Southgate" },
  { name: "Poland", flag: "🇵🇱", confederation: "UEFA", elo: 1810, fifa_rank: 28, color: "#DC143C", players: ["Lewandowski","Zieliński","Szczęsny","Kiwior"], coach: "Michał Probierz" },
  { name: "Morocco", flag: "🇲🇦", confederation: "CAF", elo: 1945, fifa_rank: 12, color: "#C1272D", players: ["Hakimi","Ziyech","Brahim","Bounou"], coach: "Walid Regragui" },
  { name: "New Zealand", flag: "🇳🇿", confederation: "OFC", elo: 1660, fifa_rank: 104, color: "#000000", players: ["Wood","Cacace","Stamenic","Garbett"], coach: "Darren Bazeley" },
  { name: "Spain", flag: "🇪🇸", confederation: "UEFA", elo: 2031, fifa_rank: 8, color: "#AA151B", players: ["Yamal","Pedri","Morata","Rodri"], coach: "Luis de la Fuente" },
  { name: "Serbia", flag: "🇷🇸", confederation: "UEFA", elo: 1795, fifa_rank: 33, color: "#C6363C", players: ["Vlahović","Mitrović","Tadić","Milinković-Savić"], coach: "Dragan Stojković" },
  { name: "Algeria", flag: "🇩🇿", confederation: "CAF", elo: 1800, fifa_rank: 43, color: "#006233", players: ["Mahrez","Bennacer","Aouar","Gouiri"], coach: "Vladimir Petković" },
  { name: "Venezuela", flag: "🇻🇪", confederation: "CONMEBOL", elo: 1730, fifa_rank: 54, color: "#800000", players: ["Rondón","Soteldo","Herrera","Martínez"], coach: "Fernando Batista" },
  { name: "Germany", flag: "🇩🇪", confederation: "UEFA", elo: 2002, fifa_rank: 16, color: "#000000", players: ["Musiala","Wirtz","Kroos","Gündoğan"], coach: "Julian Nagelsmann" },
  { name: "Switzerland", flag: "🇨🇭", confederation: "UEFA", elo: 1880, fifa_rank: 19, color: "#FF0000", players: ["Xhaka","Shaqiri","Sommer","Akanji"], coach: "Murat Yakin" },
  { name: "Egypt", flag: "🇪🇬", confederation: "CAF", elo: 1750, fifa_rank: 36, color: "#CE1126", players: ["Salah","Marmoush","Trézéguet","Elneny"], coach: "Hossam Hassan" },
  { name: "UAE", flag: "🇦🇪", confederation: "AFC", elo: 1630, fifa_rank: 69, color: "#FF0000", players: ["Mabkhout","Lima","Salmeen","Al-Zaabi"], coach: "Paulo Bento" },
  { name: "Portugal", flag: "🇵🇹", confederation: "UEFA", elo: 2015, fifa_rank: 6, color: "#006600", players: ["Ronaldo","Bruno","Bernardo","Leão"], coach: "Roberto Martínez" },
  { name: "Austria", flag: "🇦🇹", confederation: "UEFA", elo: 1830, fifa_rank: 25, color: "#ED2939", players: ["Alaba","Arnautović","Sabitzer","Laimer"], coach: "Ralf Rangnick" },
  { name: "Senegal", flag: "🇸🇳", confederation: "CAF", elo: 1915, fifa_rank: 17, color: "#00853F", players: ["Mané","Koulibaly","Sarr","Mendy"], coach: "Aliou Cissé" },
  { name: "Panama", flag: "🇵🇦", confederation: "CONCACAF", elo: 1715, fifa_rank: 45, color: "#005293", players: ["Godoy","Carrasquilla","Bárcenas","Waterman"], coach: "Thomas Christiansen" },
  { name: "Netherlands", flag: "🇳🇱", confederation: "UEFA", elo: 1985, fifa_rank: 7, color: "#FF6200", players: ["Van Dijk","De Jong","Gakpo","Simons"], coach: "Ronald Koeman" },
  { name: "Croatia", flag: "🇭🇷", confederation: "UEFA", elo: 1955, fifa_rank: 10, color: "#FF0000", players: ["Modrić","Kovačić","Gvardiol","Kramarić"], coach: "Zlatko Dalić" },
  { name: "Nigeria", flag: "🇳🇬", confederation: "CAF", elo: 1815, fifa_rank: 30, color: "#008751", players: ["Osimhen","Lookman","Iwobi","Chukwueze"], coach: "Finidi George" },
  { name: "Japan", flag: "🇯🇵", confederation: "AFC", elo: 1895, fifa_rank: 18, color: "#BC002D", players: ["Mitoma","Kubo","Endo","Tomiyasu"], coach: "Hajime Moriyasu" },
  { name: "Belgium", flag: "🇧🇪", confederation: "UEFA", elo: 1970, fifa_rank: 3, color: "#EF3340", players: ["De Bruyne","Lukaku","Doku","Onana"], coach: "Domenico Tedesco" },
  { name: "Uruguay", flag: "🇺🇾", confederation: "CONMEBOL", elo: 1910, fifa_rank: 11, color: "#5EB6E4", players: ["Valverde","Núñez","Araújo","Ugarte"], coach: "Marcelo Bielsa" },
  { name: "Cameroon", flag: "🇨🇲", confederation: "CAF", elo: 1740, fifa_rank: 51, color: "#007A5E", players: ["Aboubakar","Onana","Anguissa","Mbeumo"], coach: "Marc Brys" },
  { name: "South Korea", flag: "🇰🇷", confederation: "AFC", elo: 1855, fifa_rank: 23, color: "#CD2E3A", players: ["Son","Lee Kang-in","Kim Min-jae","Hwang"], coach: "Hong Myung-bo" },
  { name: "Argentina", flag: "🇦🇷", confederation: "CONMEBOL", elo: 2142, fifa_rank: 1, color: "#74ACDF", players: ["Messi","Di María","Mac Allister","Martínez"], coach: "Lionel Scaloni" },
  { name: "Iran", flag: "🇮🇷", confederation: "AFC", elo: 1800, fifa_rank: 20, color: "#239F40", players: ["Taremi","Azmoun","Jahanbakhsh","Hosseini"], coach: "Amir Ghalenoei" },
  { name: "Saudi Arabia", flag: "🇸🇦", confederation: "AFC", elo: 1770, fifa_rank: 53, color: "#006C35", players: ["Al-Dawsari","Al-Brikan","Kanno","Al-Owais"], coach: "Roberto Mancini" },
  { name: "Australia", flag: "🇦🇺", confederation: "AFC", elo: 1860, fifa_rank: 24, color: "#FFD700", players: ["Irvine","Ryan","Souttar","Goodwin"], coach: "Graham Arnold" },
  { name: "Brazil", flag: "🇧🇷", confederation: "CONMEBOL", elo: 2038, fifa_rank: 5, color: "#009C3B", players: ["Vinícius Jr.","Rodrygo","Paquetá","Marquinhos"], coach: "Dorival Júnior" },
  { name: "Qatar", flag: "🇶🇦", confederation: "AFC", elo: 1735, fifa_rank: 34, color: "#8D1B3D", players: ["Afif","Almoez Ali","Boudiaf","Barsham"], coach: "Tintín Márquez" },
  { name: "Iraq", flag: "🇮🇶", confederation: "AFC", elo: 1680, fifa_rank: 58, color: "#007A3D", players: ["Ali Jasim","Amjad Attwan","Mohanad Ali","Aymen Hussein"], coach: "Jesús Casas" },
  { name: "Uzbekistan", flag: "🇺🇿", confederation: "AFC", elo: 1700, fifa_rank: 64, color: "#0099B5", players: ["Shomurodov","Masharipov","Fayzullaev","Shukurov"], coach: "Srečko Katanec" },
];

export function getMockTeams() { return TEAMS; }

export function getMockMatches() {
  const groups: Record<string, string[]> = {
    A: ["USA","Colombia","Canada","Morocco"],
    B: ["Spain","Brazil","Switzerland","Cameroon"],
    C: ["Argentina","Ecuador","Australia","Slovakia"],
    D: ["England","Netherlands","France","Senegal"],
    E: ["Germany","Portugal","Mexico","Saudi Arabia"],
    F: ["Uruguay","South Korea","Japan","Serbia"],
  };
  const matches: unknown[] = [];
  let id = 1;
  const venues = ["MetLife Stadium","AT&T Stadium","SoFi Stadium","Rose Bowl","Hard Rock Stadium"];
  const cities = ["East Rutherford, NJ","Arlington, TX","Inglewood, CA","Pasadena, CA","Miami, FL"];
  Object.entries(groups).forEach(([group, teams]) => {
    for (let i = 0; i < teams.length; i++) {
      for (let j = i+1; j < teams.length; j++) {
        const played = Math.random() > 0.3;
        const vi = Math.floor(Math.random()*venues.length);
        matches.push({
          id, group, home_team: teams[i], away_team: teams[j],
          home_score: played ? Math.floor(Math.random()*4) : null,
          away_score: played ? Math.floor(Math.random()*3) : null,
          status: played ? "FT" : "NS",
          date: new Date(2026,5,11+id).toISOString(),
          venue: venues[vi], city: cities[vi],
          home_win_prob: 0.45, draw_prob: 0.28, away_win_prob: 0.27,
        });
        id++;
      }
    }
  });
  return matches;
}

export function getMockStandings() {
  const groups: Record<string, string[]> = {
    A: ["USA","Colombia","Canada","Morocco"],
    B: ["Spain","Brazil","Switzerland","Cameroon"],
    C: ["Argentina","Ecuador","Australia","Slovakia"],
    D: ["England","Netherlands","France","Senegal"],
    E: ["Germany","Portugal","Mexico","Saudi Arabia"],
    F: ["Uruguay","South Korea","Japan","Serbia"],
    G: ["Belgium","Croatia","Panama","New Zealand"],
    H: ["Italy","Chile","Egypt","Iran"],
    I: ["Poland","Qatar","Honduras","Ukraine"],
    J: ["Denmark","Nigeria","Costa Rica","Venezuela"],
    K: ["Turkey","Peru","Kenya","Saudi Arabia"],
    L: ["Sweden","Ivory Coast","Paraguay","Indonesia"],
  };
  const flagMap: Record<string,string> = {
    USA:"🇺🇸",Colombia:"🇨🇴",Canada:"🇨🇦",Morocco:"🇲��",Spain:"🇪🇸",Brazil:"🇧🇷",Switzerland:"🇨🇭",Cameroon:"🇨🇲",
    Argentina:"🇦🇷",Ecuador:"🇪🇨",Australia:"🇦🇺",Slovakia:"🇸🇰",England:"🏴󠁧󠁢󠁥󠁮󠁧󠁿",Netherlands:"🇳🇱",France:"🇫🇷",Senegal:"🇸🇳",
    Germany:"🇩🇪",Portugal:"🇵🇹",Mexico:"🇲🇽","Saudi Arabia":"🇸🇦",Uruguay:"🇺🇾","South Korea":"🇰🇷",Japan:"🇯🇵",Serbia:"🇷🇸",
    Belgium:"🇧🇪",Croatia:"🇭🇷",Panama:"🇵🇦","New Zealand":"🇳🇿",Italy:"🇮🇹",Chile:"🇨🇱",Egypt:"🇪🇬",Iran:"🇮🇷",
    Poland:"🇵🇱",Qatar:"🇶🇦",Honduras:"🇭🇳",Ukraine:"🇺🇦",Denmark:"🇩🇰",Nigeria:"🇳🇬","Costa Rica":"🇨🇷",Venezuela:"🇻🇪",
    Turkey:"🇹🇷",Peru:"🇵🇪",Kenya:"🇰🇪",Sweden:"🇸🇪","Ivory Coast":"🇨🇮",Paraguay:"🇵🇾",Indonesia:"🇮🇩",
  };
  const result: Record<string, unknown[]> = {};
  Object.entries(groups).forEach(([g, teams]) => {
    result[g] = teams.map((t, i) => ({
      team: t, flag: flagMap[t]||"🏳",
      played: 3, won: 3-i, drawn: 0, lost: i,
      gf: 6-i*2, ga: i*2, gd: 6-i*4, points: (3-i)*3,
    }));
  });
  return result;
}

export function getMockPrediction(home: string, away: string) {
  const hw = Math.random()*0.4+0.3;
  const draw = Math.random()*0.2+0.15;
  const aw = 1-hw-draw;
  return {
    home_team: home, away_team: away,
    ensemble: { home_win: +hw.toFixed(3), draw: +draw.toFixed(3), away_win: +aw.toFixed(3), confidence: 0.78 },
    models: {
      elo: { model:"ELO", home_win: +(hw+0.02).toFixed(3), draw: +(draw-0.01).toFixed(3), away_win: +(aw-0.01).toFixed(3), confidence: 0.65 },
      monte_carlo: { model:"Monte Carlo", home_win: +(hw-0.01).toFixed(3), draw: +(draw+0.01).toFixed(3), away_win: +(aw).toFixed(3), confidence: 0.78, simulations: 50000 },
      xgboost: { model:"XGBoost", home_win: +(hw+0.01).toFixed(3), draw: +(draw).toFixed(3), away_win: +(aw-0.01).toFixed(3), confidence: 0.82 },
    },
    expected_goals: { home: (Math.random()*1.5+0.5).toFixed(2), away: (Math.random()*1.2+0.3).toFixed(2) },
  };
}

export function getMockTournament() {
  return {
    champion: "Argentina", champion_flag: "🇦🇷",
    finalists: ["Argentina","France"],
    semi_finals: ["Argentina","England","France","Brazil"],
    quarter_finals: ["Argentina","Germany","England","Netherlands","France","Spain","Brazil","Portugal"],
    round_of_16: [],
  };
}
