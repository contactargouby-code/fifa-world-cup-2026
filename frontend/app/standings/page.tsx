"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchStandings } from "@/lib/api";

interface TeamStanding {
  team: string; flag: string; played: number;
  won: number; drawn: number; lost: number;
  gf: number; ga: number; gd: number; points: number;
}

export default function StandingsPage() {
  const [standings, setStandings] = useState<Record<string,TeamStanding[]>>({});
  const [active, setActive] = useState("A");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStandings().then(d => { setStandings(d); setLoading(false); });
  }, []);

  const groups = Object.keys(standings).sort();

  return (
    <>
      <nav className="navbar">
        <div className="nav-logo"><span>⚽</span><span>WC26 AI</span></div>
        <div className="nav-links">
          {[{h:"/",l:"Accueil"},{h:"/matches",l:"Matchs"},{h:"/standings",l:"Classements"},{h:"/predictions",l:"Prédictions IA"},{h:"/teams",l:"Équipes"},{h:"/bracket",l:"Bracket"}].map(x=>(
            <Link key={x.h} href={x.h} className={`nav-link ${x.h==="/standings"?"active":""}`}>{x.l}</Link>
          ))}
          <span className="live-badge">● LIVE</span>
        </div>
      </nav>

      <div style={{paddingTop:90,minHeight:"100vh",background:"var(--bg-primary)"}}>
        <div className="section">
          <div className="section-header">
            <div className="section-badge">📊 CLASSEMENTS</div>
            <h1 className="section-title">Classements — Phase de Groupes</h1>
            <p className="section-subtitle">12 groupes · 48 équipes · 2026</p>
          </div>

          {/* Group tabs */}
          <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:"2rem",justifyContent:"center"}}>
            {(loading?["A","B","C","D","E","F","G","H","I","J","K","L"]:groups).map(g => (
              <button key={g} className={`model-tab ${active===g?"active":""}`} onClick={()=>setActive(g)}>
                Gr. {g}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="card shimmer" style={{height:300}}></div>
          ) : standings[active] ? (
            <div className="card" style={{padding:0,overflow:"hidden"}}>
              <div style={{padding:"1rem 1.5rem",borderBottom:"1px solid var(--border)",display:"flex",alignItems:"center",gap:12}}>
                <span style={{background:"var(--gradient-gold)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",fontFamily:"Bebas Neue",fontSize:"1.3rem"}}>GROUPE {active}</span>
                <span style={{color:"var(--text-muted)",fontSize:"0.75rem"}}>Les 2 premiers se qualifient</span>
                <div style={{marginLeft:"auto",display:"flex",gap:16,fontSize:"0.75rem"}}>
                  <span style={{color:"var(--accent-green)"}}>■ Qualifiés</span>
                  <span style={{color:"var(--text-muted)"}}>■ Éliminés</span>
                </div>
              </div>
              <table className="standings-table">
                <thead>
                  <tr>
                    <th style={{width:36}}>#</th>
                    <th style={{textAlign:"left",paddingLeft:"1rem"}}>Équipe</th>
                    <th>J</th><th>G</th><th>N</th><th>P</th>
                    <th>BP</th><th>BC</th><th>DB</th>
                    <th>Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {standings[active].map((t, i) => (
                    <tr key={t.team} className={i < 2 ? "qualified-row" : ""}>
                      <td className={i===0?"pos-1":i===1?"pos-2":""}>{i+1}</td>
                      <td>
                        <div className="team-cell">
                          <span style={{fontSize:"1.2rem"}}>{t.flag}</span>
                          <span style={{fontWeight:600}}>{t.team}</span>
                        </div>
                      </td>
                      <td>{t.played}</td>
                      <td style={{color:"var(--accent-green)"}}>{t.won}</td>
                      <td>{t.drawn}</td>
                      <td style={{color:"var(--accent-red)"}}>{t.lost}</td>
                      <td>{t.gf}</td>
                      <td>{t.ga}</td>
                      <td style={{color:t.gd>=0?"var(--accent-green)":"var(--accent-red)"}}>
                        {t.gd > 0 ? "+" : ""}{t.gd}
                      </td>
                      <td className="pts-cell">{t.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {/* All groups summary */}
          {!loading && (
            <div style={{marginTop:"3rem"}}>
              <h3 style={{fontSize:"1.3rem",fontWeight:700,marginBottom:"1.5rem",color:"var(--text-secondary)"}}>Vue d&apos;ensemble — Tous les groupes</h3>
              <div className="grid-3">
                {groups.map(g => (
                  <div key={g} className="card" style={{cursor:"pointer"}} onClick={()=>setActive(g)}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"0.75rem"}}>
                      <span style={{fontFamily:"Bebas Neue",fontSize:"1.1rem",color:"var(--accent-gold)"}}>GROUPE {g}</span>
                      <span style={{fontSize:"0.7rem",color:"var(--text-muted)"}}>Voir →</span>
                    </div>
                    {(standings[g]||[]).map((t,i) => (
                      <div key={t.team} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"4px 0",borderBottom:i<3?"1px solid rgba(255,255,255,0.04)":"none"}}>
                        <div style={{display:"flex",alignItems:"center",gap:8}}>
                          <span style={{width:18,color:i<2?"var(--accent-gold)":"var(--text-muted)",fontSize:"0.75rem",fontWeight:700}}>{i+1}</span>
                          <span style={{fontSize:"1rem"}}>{t.flag}</span>
                          <span style={{fontSize:"0.82rem",fontWeight:i<2?700:400,color:i<2?"white":"var(--text-secondary)"}}>{t.team}</span>
                        </div>
                        <span style={{fontWeight:700,color:"var(--accent-gold)",fontSize:"0.85rem"}}>{t.points} pts</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
