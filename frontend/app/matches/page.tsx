"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchMatches } from "@/lib/api";


const FLAGS: Record<string,string> = {
  Argentina:"🇦🇷",France:"🇫🇷",England:"🏴󠁧󠁢󠁥󠁮󠁧󠁿",Brazil:"🇧🇷",Spain:"🇪🇸",Portugal:"🇵🇹",Germany:"🇩🇪",
  Netherlands:"🇳🇱",Belgium:"🇧🇪",Italy:"🇮🇹",Croatia:"🇭🇷",Morocco:"🇲🇦",USA:"🇺🇸",Mexico:"🇲🇽",
  Senegal:"🇸🇳",Uruguay:"🇺🇾",Denmark:"🇩🇰",Japan:"🇯🇵",Switzerland:"🇨🇭","South Korea":"🇰🇷",
  Poland:"🇵🇱",Colombia:"🇨🇴",Canada:"🇨🇦",Ecuador:"🇪🇨",Australia:"🇦🇺","Saudi Arabia":"🇸🇦",
  Serbia:"🇷🇸",Turkey:"🇹🇷",Iran:"🇮🇷",Ghana:"🇬🇭",Nigeria:"🇳🇬",Chile:"🇨🇱","Ivory Coast":"🇨🇮",
  Sweden:"🇸🇪",Peru:"🇵🇪",Panama:"🇵🇦",Qatar:"🇶🇦",Egypt:"🇪🇬",Ukraine:"🇺🇦",Honduras:"🇭🇳",
  Kenya:"🇰🇪",Paraguay:"🇵🇾","New Zealand":"🇳🇿","Costa Rica":"🇨🇷",Venezuela:"🇻🇪",Indonesia:"🇮🇩",
  Cameroon:"🇨🇲",Slovakia:"🇸🇰",
};
function getFlag(t: string) { return FLAGS[t] || "🏳"; }

interface Match {
  id: number; group: string; home_team: string; away_team: string;
  home_score: number|null; away_score: number|null; status: string;
  date: string; venue: string; city: string;
  home_win_prob: number; draw_prob: number; away_win_prob: number;
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [filter, setFilter] = useState<"ALL"|"FT"|"NS">("ALL");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const [notification, setNotification] = useState<{message:string, color:string}|null>(null);

  useEffect(() => {
    fetchMatches().then(d => { setMatches(d); setLoading(false); });

    // Initialisation du WebSocket
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000/ws";
    const ws = new WebSocket(wsUrl);
    
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "live_update") {
          setMatches(prev => prev.map(m => {
            if (m.id === data.match_id) {
              return {...m, home_score: data.home_score, away_score: data.away_score, status: "LIVE"};
            }
            return m;
          }));
          // Afficher une notification animée "ultra-pro"
          setNotification({message: data.action, color: data.action.includes("GOAL") ? "var(--accent-red)" : "var(--accent-blue)"});
          setTimeout(() => setNotification(null), 5000);
        }
      } catch(e) {}
    };
    return () => ws.close();
  }, []);

  const groups = ["ALL","A","B","C","D","E","F","G","H","I","J","K","L"];
  const filtered = matches.filter(m => {
    if (filter !== "ALL" && m.status !== filter) return false;
    if (groupFilter !== "ALL" && m.group !== groupFilter) return false;
    return true;
  });

  return (
    <>
      {/* Toast Notification Container */}
      {notification && (
        <div style={{
          position: "fixed", bottom: 40, right: 40, zIndex: 1000,
          background: "rgba(10, 15, 26, 0.9)", border: `1px solid ${notification.color}`,
          boxShadow: `0 0 30px ${notification.color.replace('var','').replace(')','').replace('(','')}, inset 0 0 10px rgba(0,0,0,0.5)`,
          padding: "16px 24px", borderRadius: "12px", color: "white",
          fontWeight: 700, fontSize: "1.1rem", backdropFilter: "blur(20px)",
          animation: "fadeInUp 0.3s ease forwards"
        }}>
          {notification.message}
        </div>
      )}

      <nav className="navbar">
        <div className="nav-logo"><span>⚽</span><span>WC26 AI</span></div>
        <div className="nav-links">
          {[{h:"/",l:"Accueil"},{h:"/matches",l:"Matchs"},{h:"/standings",l:"Classements"},{h:"/predictions",l:"Prédictions IA"},{h:"/teams",l:"Équipes"},{h:"/bracket",l:"Bracket"}].map(x=>(
            <Link key={x.h} href={x.h} className={`nav-link ${x.h==="/matches"?"active":""}`}>{x.l}</Link>
          ))}
          <span className="live-badge">● LIVE</span>
        </div>
      </nav>

      <div style={{paddingTop:90,minHeight:"100vh",background:"var(--bg-primary)"}}>
        <div className="section">
          <div className="section-header">
            <div className="section-badge">⚽ MATCHS</div>
            <h1 className="section-title">Tous les Matchs</h1>
            <p className="section-subtitle">{matches.length} matchs · Phase de groupes 2026</p>
          </div>

          {/* Filters */}
          <div style={{display:"flex",gap:"1rem",marginBottom:"2rem",flexWrap:"wrap",alignItems:"center"}}>
            <div style={{display:"flex",gap:6}}>
              {(["ALL","FT","NS"] as const).map(f=>(
                <button key={f} className={`model-tab ${filter===f?"active":""}`} onClick={()=>setFilter(f)}>
                  {f==="ALL"?"Tous":f==="FT"?"Terminés":"À venir"}
                </button>
              ))}
            </div>
            <select value={groupFilter} onChange={e=>setGroupFilter(e.target.value)}
              style={{background:"var(--bg-card)",border:"1px solid var(--border)",color:"white",padding:"6px 14px",borderRadius:8,fontSize:"0.825rem",cursor:"pointer"}}>
              {groups.map(g=><option key={g} value={g}>{g==="ALL"?"Tous les groupes":"Groupe "+g}</option>)}
            </select>
            <span style={{color:"var(--text-muted)",fontSize:"0.8rem",marginLeft:"auto"}}>{filtered.length} résultats</span>
          </div>

          {loading ? (
            <div className="grid-3">{[...Array(9)].map((_,i)=><div key={i} className="card shimmer" style={{height:180}}></div>)}</div>
          ) : filtered.length === 0 ? (
            <div style={{textAlign:"center",padding:"4rem",color:"var(--text-muted)"}}>Aucun match trouvé</div>
          ) : (
            <div className="grid-3">
              {filtered.map(m => (
                <div key={m.id} className="match-card fade-in">
                  <div className="match-header">
                    <span className="match-group">GROUPE {m.group}</span>
                    <span className={m.status==="FT"?"match-status-ft":m.status==="NS"?"match-status-ns":"match-status-live"}>
                      {m.status==="FT"?"Terminé":m.status==="NS"?"À venir":"🔴 LIVE"}
                    </span>
                  </div>
                  <div className="match-teams">
                    <div className="match-team">
                      <span className="match-team-flag">{getFlag(m.home_team)}</span>
                      <span className="match-team-name">{m.home_team}</span>
                    </div>
                    <div className="match-score">
                      <span>{m.home_score??'–'}</span>
                      <span className="match-score-sep">:</span>
                      <span>{m.away_score??'–'}</span>
                    </div>
                    <div className="match-team">
                      <span className="match-team-flag">{getFlag(m.away_team)}</span>
                      <span className="match-team-name">{m.away_team}</span>
                    </div>
                  </div>
                  <div className="match-probs">
                    <div className="prob-home" style={{flex:m.home_win_prob}}></div>
                    <div className="prob-draw" style={{flex:m.draw_prob}}></div>
                    <div className="prob-away" style={{flex:m.away_win_prob}}></div>
                  </div>
                  <div className="prob-labels">
                    <span className="prob-label">{(m.home_win_prob*100).toFixed(0)}%</span>
                    <span className="prob-label">{(m.draw_prob*100).toFixed(0)}%</span>
                    <span className="prob-label">{(m.away_win_prob*100).toFixed(0)}%</span>
                  </div>
                  {m.venue&&<div className="match-venue">📍 {m.venue}</div>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
