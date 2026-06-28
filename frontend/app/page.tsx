"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchTeams, fetchMatches, getMockStandings } from "@/lib/api";

interface Team {
  name: string; flag: string; confederation: string;
  elo: number; fifa_rank: number; color: string;
  players: string[]; coach: string;
}

interface Match {
  id: number; group: string; home_team: string; away_team: string;
  home_score: number|null; away_score: number|null; status: string;
  date: string; venue: string; city: string;
  home_win_prob: number; draw_prob: number; away_win_prob: number;
}

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/matches", label: "Matchs" },
  { href: "/standings", label: "Classements" },
  { href: "/predictions", label: "Prédictions IA" },
  { href: "/teams", label: "Équipes" },
  { href: "/bracket", label: "Bracket" },
];

function Navbar({ active }: { active: string }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  return (
    <nav className="navbar" style={{ background: scrolled ? "rgba(5,10,20,0.97)" : "rgba(5,10,20,0.85)" }}>
      <div className="nav-logo">
        <span>⚽</span>
        <span>WC26 AI</span>
      </div>
      <div className="nav-links">
        {NAV_LINKS.map(l => (
          <Link key={l.href} href={l.href} className={`nav-link ${active===l.href?"active":""}`}>
            {l.label}
          </Link>
        ))}
        <span className="live-badge">● LIVE</span>
      </div>
    </nav>
  );
}

function MatchCard({ match }: { match: Match }) {
  const hw = (match.home_win_prob * 100).toFixed(0);
  const dw = (match.draw_prob * 100).toFixed(0);
  const aw = (match.away_win_prob * 100).toFixed(0);
  return (
    <div className="match-card fade-in">
      <div className="match-header">
        <span className="match-group">GROUPE {match.group}</span>
        <span className={
          match.status === "FT" ? "match-status-ft" :
          match.status === "NS" ? "match-status-ns" : "match-status-live"
        }>{match.status === "FT" ? "Terminé" : match.status === "NS" ? "À venir" : "🔴 LIVE"}</span>
      </div>
      <div className="match-teams">
        <div className="match-team">
          <span className="match-team-flag">{getFlag(match.home_team)}</span>
          <span className="match-team-name">{match.home_team}</span>
        </div>
        <div className="match-score">
          <span>{match.home_score ?? "–"}</span>
          <span className="match-score-sep">:</span>
          <span>{match.away_score ?? "–"}</span>
        </div>
        <div className="match-team">
          <span className="match-team-flag">{getFlag(match.away_team)}</span>
          <span className="match-team-name">{match.away_team}</span>
        </div>
      </div>
      <div className="match-probs">
        <div className="prob-home" style={{flex: match.home_win_prob}}></div>
        <div className="prob-draw" style={{flex: match.draw_prob}}></div>
        <div className="prob-away" style={{flex: match.away_win_prob}}></div>
      </div>
      <div className="prob-labels">
        <span className="prob-label">{hw}%</span>
        <span className="prob-label">{dw}%</span>
        <span className="prob-label">{aw}%</span>
      </div>
      {match.venue && <div className="match-venue">📍 {match.venue}, {match.city}</div>}
    </div>
  );
}

const FLAGS: Record<string,string> = {
  Argentina:"🇦🇷",France:"🇫🇷",England:"🏴󠁧󠁢󠁥󠁮󠁧󠁿",Brazil:"🇧��",Spain:"🇪🇸",Portugal:"🇵🇹",Germany:"🇩🇪",
  Netherlands:"🇳🇱",Belgium:"🇧🇪",Italy:"🇮🇹",Croatia:"🇭🇷",Morocco:"🇲🇦",USA:"🇺🇸",Mexico:"🇲🇽",
  Senegal:"🇸🇳",Uruguay:"🇺🇾",Denmark:"🇩🇰",Japan:"🇯🇵",Switzerland:"🇨🇭","South Korea":"🇰��",
  Poland:"🇵🇱",Colombia:"🇨🇴",Canada:"🇨🇦",Ecuador:"🇪🇨",Australia:"🇦🇺",
  "Saudi Arabia":"🇸🇦",Serbia:"🇷🇸",Turkey:"🇹🇷",Iran:"🇮🇷",Ghana:"🇬🇭",Nigeria:"🇳🇬",
  Chile:"🇨🇱","Ivory Coast":"🇨🇮",Sweden:"🇸🇪",Peru:"🇵🇪",Panama:"🇵🇦",Qatar:"🇶🇦",
  Egypt:"🇪🇬",Ukraine:"🇺🇦",Honduras:"🇭🇳",Kenya:"🇰🇪",Paraguay:"🇵🇾","New Zealand":"🇳🇿",
  "Costa Rica":"🇨🇷",Venezuela:"🇻🇪",Indonesia:"🇮🇩",Cameroon:"🇨🇲",Slovakia:"🇸🇰",
};
function getFlag(t: string) { return FLAGS[t] || "🏳"; }

export default function HomePage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchTeams(), fetchMatches()]).then(([t, m]) => {
      setTeams(t.slice(0, 12));
      setMatches(m.filter((x: Match) => x.status === "FT").slice(0, 6));
      setLoading(false);
    });
  }, []);

  const topTeams = teams.slice(0, 5);

  return (
    <>
      <Navbar active="/" />

      {/* ── HERO ── */}
      <section className="hero">
        <div className="hero-grid"></div>
        <div className="hero-content">
          <div className="hero-badge">
            <span>🏆</span>
            <span>FIFA WORLD CUP 2026</span>
          </div>
          <h1 className="hero-title">
            <span className="line1">IA PRÉDICTION</span>
            <span className="line2">COUPE DU MONDE</span>
          </h1>
          <p className="hero-subtitle">
            Modèles IA avancés — ELO, Monte Carlo & XGBoost — pour prédire chaque match avec une précision inégalée.
            48 équipes, 104 matchs, 3 nations hôtes.
          </p>
          <div className="hero-stats">
            {[
              { val: "48", label: "Équipes" },
              { val: "104", label: "Matchs" },
              { val: "3", label: "Nations Hôtes" },
              { val: "16", label: "Groupes" },
            ].map(s => (
              <div key={s.label} className="hero-stat">
                <div className="hero-stat-value">{s.val}</div>
                <div className="hero-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="hero-buttons">
            <Link href="/predictions"><button className="btn-primary">🤖 Lancer une Prédiction</button></Link>
            <Link href="/standings"><button className="btn-secondary">📊 Voir les Classements</button></Link>
          </div>
        </div>
      </section>

      {/* ── TOP FAVORITES ── */}
      <section className="section">
        <div className="section-header">
          <div className="section-badge">⚡ CLASSEMENT ELO</div>
          <h2 className="section-title">Favoris du Tournoi</h2>
          <p className="section-subtitle">Classés par rating ELO — la mesure la plus précise de la force d&apos;une équipe</p>
        </div>
        {loading ? (
          <div className="grid-4">
            {[...Array(5)].map((_,i) => <div key={i} className="card shimmer" style={{height:160}}></div>)}
          </div>
        ) : (
          <div className="grid-4">
            {topTeams.map((team, i) => (
              <Link href="/teams" key={team.name} style={{textDecoration:"none"}}>
                <div className={`team-card ${i===0?"card-gold":""}`}>
                  {i === 0 && (
                    <div style={{position:"absolute",top:12,right:12,fontSize:"1.2rem"}}>👑</div>
                  )}
                  <div className="team-flag">{team.flag}</div>
                  <div className="team-name">{team.name}</div>
                  <div className="team-conf">{team.confederation}</div>
                  <div className="team-elo">{team.elo}</div>
                  <div className="team-rank">FIFA #{team.fifa_rank}</div>
                </div>
              </Link>
            ))}
            <Link href="/teams" style={{textDecoration:"none"}}>
              <div className="card" style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100%",minHeight:140,cursor:"pointer",flexDirection:"column",gap:8}}>
                <div style={{fontSize:"2rem"}}>➕</div>
                <div style={{color:"var(--text-secondary)",fontSize:"0.85rem"}}>Voir toutes les équipes</div>
              </div>
            </Link>
          </div>
        )}
      </section>

      {/* ── RECENT RESULTS ── */}
      <section style={{background:"var(--bg-secondary)",padding:"5rem 0"}}>
        <div className="section" style={{paddingTop:0,paddingBottom:0}}>
          <div className="section-header">
            <div className="section-badge">🔴 RÉSULTATS</div>
            <h2 className="section-title">Derniers Résultats</h2>
            <p className="section-subtitle">Résultats en temps réel avec probabilités IA pré-match</p>
          </div>
          {loading ? (
            <div className="grid-3">
              {[...Array(6)].map((_,i) => <div key={i} className="card shimmer" style={{height:180}}></div>)}
            </div>
          ) : (
            <div className="grid-3">
              {matches.map(m => <MatchCard key={m.id} match={m} />)}
            </div>
          )}
          <div style={{textAlign:"center",marginTop:"2rem"}}>
            <Link href="/matches"><button className="btn-secondary">Voir tous les matchs →</button></Link>
          </div>
        </div>
      </section>

      {/* ── AI MODELS HIGHLIGHT ── */}
      <section className="section">
        <div className="section-header">
          <div className="section-badge">🤖 INTELLIGENCE ARTIFICIELLE</div>
          <h2 className="section-title">Nos Modèles IA</h2>
          <p className="section-subtitle">Un ensemble de modèles sophistiqués pour des prédictions ultra-précises</p>
        </div>
        <div className="grid-3">
          {[
            { icon:"⚖️", name:"ELO Rating", desc:"Système de rating classique adapté au football international. Prend en compte la force historique de chaque équipe.",conf:"65%",color:"var(--accent-blue)" },
            { icon:"🎲", name:"Monte Carlo", desc:"50 000 simulations par match avec distribution de Poisson pour les buts. Capture la variance et les scénarios extrêmes.",conf:"78%",color:"var(--accent-gold)" },
            { icon:"🌲", name:"XGBoost", desc:"Gradient boosting avec 8 features : ELO, forme récente, face-à-face, buts moyens, avantage domicile et plus.",conf:"82%",color:"var(--accent-green)" },
          ].map(m => (
            <div key={m.name} className="card card-gold" style={{textAlign:"center"}}>
              <div style={{fontSize:"3rem",marginBottom:"1rem"}}>{m.icon}</div>
              <h3 style={{fontSize:"1.2rem",fontWeight:700,marginBottom:"0.75rem"}}>{m.name}</h3>
              <p style={{color:"var(--text-secondary)",fontSize:"0.85rem",lineHeight:1.6,marginBottom:"1rem"}}>{m.desc}</p>
              <div style={{background:"rgba(255,255,255,0.05)",borderRadius:"var(--radius-sm)",padding:"8px 16px"}}>
                <span style={{color:m.color,fontWeight:700,fontSize:"1.1rem"}}>Confiance: {m.conf}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{background:"linear-gradient(135deg,#0a1f3c,#0d2b5e)",padding:"5rem 2rem",textAlign:"center"}}>
        <div style={{maxWidth:600,margin:"0 auto"}}>
          <div style={{fontSize:"4rem",marginBottom:"1rem"}}>🏆</div>
          <h2 style={{fontSize:"clamp(2rem,4vw,3rem)",fontWeight:800,marginBottom:"1rem"}}>
            Qui sera <span style={{background:"var(--gradient-gold)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Champion du Monde</span> ?
          </h2>
          <p style={{color:"var(--text-secondary)",marginBottom:"2rem",lineHeight:1.7}}>
            Simulez le tournoi complet avec nos modèles IA et découvrez le champion prédit.
          </p>
          <Link href="/bracket"><button className="btn-primary" style={{fontSize:"1rem",padding:"16px 40px"}}>🎯 Simuler le Tournoi Complet</button></Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="footer">
        <div className="footer-logo">WC26 AI PREDICTION</div>
        <p>Plateforme de prédiction IA pour la Coupe du Monde FIFA 2026</p>
        <p style={{marginTop:"0.5rem",fontSize:"0.75rem"}}>USA 🇺🇸 · Canada 🇨🇦 · Mexique 🇲🇽 | 11 Juin – 19 Juillet 2026</p>
      </footer>
    </>
  );
}
