"use client";
import { useState } from "react";
import Link from "next/link";
import { fetchTournamentPrediction } from "@/lib/api";

const FLAGS: Record<string,string> = {
  Argentina:"🇦🇷",France:"🇫🇷",England:"🏴󠁧󠁢󠁥󠁮󠁧󠁿",Brazil:"🇧🇷",Spain:"🇪🇸",Portugal:"🇵🇹",Germany:"🇩🇪",
  Netherlands:"🇳🇱",Belgium:"🇧🇪",Italy:"🇮🇹",Croatia:"🇭🇷",Morocco:"🇲🇦",USA:"🇺🇸",Mexico:"🇲🇽",
  Senegal:"��🇳",Uruguay:"🇺🇾",Denmark:"🇩🇰",Japan:"🇯🇵",Switzerland:"🇨🇭","South Korea":"🇰🇷",
  Poland:"��🇱",Colombia:"🇨🇴",Canada:"🇨🇦",Ecuador:"🇪🇨",Australia:"🇦🇺","Saudi Arabia":"🇸🇦",
};
function getFlag(t: string) { return FLAGS[t] || "🏳"; }

interface Tournament {
  champion: string; champion_flag: string;
  finalists: string[]; semi_finals: string[];
  quarter_finals: string[]; round_of_16: {match:number;home:string;away:string}[];
}

function RoundColumn({ title, teams, isChampion }: { title: string; teams: string[]; isChampion?: boolean }) {
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"0.5rem",minWidth:isChampion?160:150}}>
      <div style={{fontSize:"0.7rem",color:"var(--text-muted)",letterSpacing:1.5,fontWeight:700,textTransform:"uppercase",textAlign:"center",marginBottom:"0.5rem",whiteSpace:"nowrap"}}>{title}</div>
      {teams.map((t,i)=>(
        <div key={i} className={`bracket-team ${isChampion?"bracket-winner":""}`}
          style={{
            background:isChampion?"linear-gradient(135deg,rgba(245,200,66,0.15),rgba(245,200,66,0.05))":"var(--bg-card)",
            border:isChampion?"1px solid rgba(245,200,66,0.4)":"1px solid var(--border)",
            borderRadius:10,padding:"8px 14px",display:"flex",alignItems:"center",gap:8,
            width:"100%",fontSize:"0.82rem",fontWeight:isChampion?700:500,
            color:isChampion?"var(--accent-gold)":"var(--text-primary)",
          }}>
          <span style={{fontSize:"1.2rem"}}>{getFlag(t)}</span>
          <span style={{whiteSpace:"nowrap"}}>{t}</span>
          {isChampion&&<span style={{marginLeft:"auto"}}>🏆</span>}
        </div>
      ))}
    </div>
  );
}

export default function BracketPage() {
  const [tournament, setTournament] = useState<Tournament|null>(null);
  const [loading, setLoading] = useState(false);
  const [simCount, setSimCount] = useState(0);

  const simulate = async () => {
    setLoading(true);
    const res = await fetchTournamentPrediction();
    setTournament(res);
    setSimCount(c=>c+1);
    setLoading(false);
  };

  return (
    <>
      <nav className="navbar">
        <div className="nav-logo"><span>⚽</span><span>WC26 AI</span></div>
        <div className="nav-links">
          {[{h:"/",l:"Accueil"},{h:"/matches",l:"Matchs"},{h:"/standings",l:"Classements"},{h:"/predictions",l:"Prédictions IA"},{h:"/teams",l:"Équipes"},{h:"/bracket",l:"Bracket"}].map(x=>(
            <Link key={x.h} href={x.h} className={`nav-link ${x.h==="/bracket"?"active":""}`}>{x.l}</Link>
          ))}
          <span className="live-badge">● LIVE</span>
        </div>
      </nav>

      <div style={{paddingTop:90,minHeight:"100vh",background:"var(--bg-primary)"}}>
        <div className="section">
          <div className="section-header">
            <div className="section-badge">🏆 SIMULATION</div>
            <h1 className="section-title">Bracket du Tournoi</h1>
            <p className="section-subtitle">Simulation complète ELO · Chaque exécution est unique</p>
          </div>

          <div style={{textAlign:"center",marginBottom:"2rem"}}>
            <button className="btn-primary" style={{fontSize:"1rem",padding:"16px 48px"}} onClick={simulate} disabled={loading}>
              {loading ? "⏳ Simulation en cours..." : `🎲 ${simCount===0?"Lancer la Simulation":"Nouvelle Simulation"}`}
            </button>
            {simCount>0&&<div style={{color:"var(--text-muted)",fontSize:"0.8rem",marginTop:8}}>Simulation #{simCount}</div>}
          </div>

          {loading && (
            <div className="card shimmer" style={{height:300,borderRadius:"var(--radius)"}}></div>
          )}

          {tournament && !loading && (
            <>
              {/* Champion banner */}
              <div style={{
                background:"linear-gradient(135deg,rgba(245,200,66,0.15),rgba(245,200,66,0.05))",
                border:"1px solid rgba(245,200,66,0.4)",borderRadius:"var(--radius)",
                padding:"2rem",textAlign:"center",marginBottom:"3rem",
              }}>
                <div style={{fontSize:"4rem",marginBottom:"0.5rem"}}>��</div>
                <div style={{fontSize:"0.75rem",color:"var(--text-muted)",letterSpacing:2,textTransform:"uppercase",marginBottom:"0.5rem"}}>Champion du Monde Prédit</div>
                <div style={{fontSize:"4rem"}}>{tournament.champion_flag || getFlag(tournament.champion)}</div>
                <div style={{fontFamily:"Bebas Neue",fontSize:"3rem",background:"var(--gradient-gold)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{tournament.champion}</div>
              </div>

              {/* Bracket */}
              <div style={{overflowX:"auto",padding:"1rem 0"}}>
                <div style={{display:"flex",gap:"1.5rem",alignItems:"flex-start",justifyContent:"center",minWidth:"max-content",padding:"0 1rem"}}>
                  {/* QF */}
                  <RoundColumn title="Quarts de Finale" teams={tournament.quarter_finals.slice(0,4)} />
                  {/* SF */}
                  <div style={{display:"flex",flexDirection:"column",justifyContent:"center",gap:"2rem",paddingTop:"2rem"}}>
                    <RoundColumn title="Demi-Finales" teams={tournament.semi_finals.slice(0,2)} />
                  </div>
                  {/* Final */}
                  <div style={{display:"flex",flexDirection:"column",justifyContent:"center",paddingTop:"4rem"}}>
                    <RoundColumn title="🏆 Finale" teams={[tournament.champion]} isChampion />
                  </div>
                  {/* SF right */}
                  <div style={{display:"flex",flexDirection:"column",justifyContent:"center",gap:"2rem",paddingTop:"2rem"}}>
                    <RoundColumn title="Demi-Finales" teams={tournament.semi_finals.slice(2,4)} />
                  </div>
                  {/* QF right */}
                  <RoundColumn title="Quarts de Finale" teams={tournament.quarter_finals.slice(4,8)} />
                </div>
              </div>

              {/* Full phase details */}
              <div style={{marginTop:"3rem",display:"grid",gridTemplateColumns:"1fr 1fr",gap:"2rem"}}>
                <div className="card">
                  <h3 style={{fontFamily:"Bebas Neue",fontSize:"1.3rem",color:"var(--accent-gold)",marginBottom:"1rem"}}>�� Finalistes</h3>
                  {(tournament.finalists||[]).map((t,i)=>(
                    <div key={t} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:i<tournament.finalists.length-1?"1px solid var(--border)":"none"}}>
                      <span style={{fontSize:"1.5rem"}}>{getFlag(t)}</span>
                      <span style={{fontWeight:700}}>{t}</span>
                      {i===0&&<span style={{marginLeft:"auto",color:"var(--accent-gold)",fontSize:"0.8rem",fontWeight:700}}>🏆 Champion</span>}
                      {i===1&&<span style={{marginLeft:"auto",color:"var(--text-muted)",fontSize:"0.8rem"}}>Finaliste</span>}
                    </div>
                  ))}
                </div>
                <div className="card">
                  <h3 style={{fontFamily:"Bebas Neue",fontSize:"1.3rem",color:"var(--accent-blue)",marginBottom:"1rem"}}>⚽ Demi-Finalistes</h3>
                  {(tournament.semi_finals||[]).map((t,i)=>(
                    <div key={`${t}-${i}`} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:i<3?"1px solid var(--border)":"none"}}>
                      <span style={{fontSize:"1.5rem"}}>{getFlag(t)}</span>
                      <span style={{fontWeight:600}}>{t}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{textAlign:"center",marginTop:"2rem",padding:"1.5rem",background:"rgba(30,144,255,0.05)",borderRadius:"var(--radius)",border:"1px solid rgba(30,144,255,0.15)"}}>
                <div style={{fontSize:"0.8rem",color:"var(--text-muted)"}}>
                  🤖 Simulation basée sur les ratings ELO et la distribution de probabilités par paires · Résultat stochastique
                </div>
              </div>
            </>
          )}

          {!tournament && !loading && (
            <div className="card" style={{textAlign:"center",padding:"5rem",color:"var(--text-muted)"}}>
              <div style={{fontSize:"4rem",marginBottom:"1rem"}}>🎲</div>
              <div style={{fontSize:"1.1rem",marginBottom:"0.5rem"}}>Prêt à simuler le tournoi</div>
              <div style={{fontSize:"0.85rem"}}>Cliquez sur le bouton pour lancer une simulation complète</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
