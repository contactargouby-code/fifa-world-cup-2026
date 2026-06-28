"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchTeams } from "@/lib/api";

interface Team {
  name: string; flag: string; confederation: string;
  elo: number; fifa_rank: number; color: string;
  players: string[]; coach: string;
}

const CONF_COLORS: Record<string,string> = {
  UEFA:"var(--accent-blue)", CONMEBOL:"var(--accent-green)",
  CAF:"var(--accent-gold)", CONCACAF:"#ff8c00",
  AFC:"#aa44ff", OFC:"#ff4488",
};

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [search, setSearch] = useState("");
  const [confFilter, setConfFilter] = useState("ALL");
  const [selected, setSelected] = useState<Team|null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchTeams().then(d=>{setTeams(d);setLoading(false);}); }, []);

  const confs = ["ALL","UEFA","CONMEBOL","CAF","CONCACAF","AFC","OFC"];
  const filtered = teams.filter(t => {
    if (confFilter!=="ALL" && t.confederation!==confFilter) return false;
    if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <nav className="navbar">
        <div className="nav-logo"><span>⚽</span><span>WC26 AI</span></div>
        <div className="nav-links">
          {[{h:"/",l:"Accueil"},{h:"/matches",l:"Matchs"},{h:"/standings",l:"Classements"},{h:"/predictions",l:"Prédictions IA"},{h:"/teams",l:"Équipes"},{h:"/bracket",l:"Bracket"}].map(x=>(
            <Link key={x.h} href={x.h} className={`nav-link ${x.h==="/teams"?"active":""}`}>{x.l}</Link>
          ))}
          <span className="live-badge">● LIVE</span>
        </div>
      </nav>
      <div style={{paddingTop:90,minHeight:"100vh",background:"var(--bg-primary)"}}>
        <div className="section">
          <div className="section-header">
            <div className="section-badge">🌍 ÉQUIPES</div>
            <h1 className="section-title">48 Nations Qualifiées</h1>
            <p className="section-subtitle">Toutes les équipes classées par ELO rating</p>
          </div>

          {/* Filters */}
          <div style={{display:"flex",gap:"1rem",marginBottom:"2rem",flexWrap:"wrap",alignItems:"center"}}>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="🔍 Rechercher une équipe..."
              style={{background:"var(--bg-card)",border:"1px solid var(--border)",color:"white",padding:"10px 16px",borderRadius:10,fontSize:"0.875rem",outline:"none",minWidth:250}}
            />
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {confs.map(c=>(
                <button key={c} className={`model-tab ${confFilter===c?"active":""}`} onClick={()=>setConfFilter(c)}>
                  {c==="ALL"?"Toutes":c}
                </button>
              ))}
            </div>
            <span style={{marginLeft:"auto",color:"var(--text-muted)",fontSize:"0.8rem"}}>{filtered.length} équipes</span>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:"1rem"}}>
            {loading ? [...Array(12)].map((_,i)=><div key={i} className="card shimmer" style={{height:160}}></div>) :
              filtered.map((t,i) => (
                <div key={t.name} className="team-card" onClick={()=>setSelected(t===selected?null:t)}
                  style={{borderColor:selected===t?"rgba(245,200,66,0.4)":""}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div className="team-flag">{t.flag}</div>
                    <div style={{fontSize:"0.75rem",color:"var(--text-muted)",fontWeight:700}}>#{t.fifa_rank}</div>
                  </div>
                  <div className="team-name">{t.name}</div>
                  <div className="team-conf" style={{color:CONF_COLORS[t.confederation]||"var(--text-muted)"}}>{t.confederation}</div>
                  <div className="team-elo" style={{marginTop:8}}>{t.elo}</div>
                  {/* ELO bar */}
                  <div style={{height:3,background:"var(--bg-secondary)",borderRadius:2,marginTop:8,overflow:"hidden"}}>
                    <div style={{width:`${((t.elo-1600)/(2200-1600))*100}%`,height:"100%",background:"var(--gradient-gold)",borderRadius:2}}></div>
                  </div>
                </div>
              ))
            }
          </div>

          {/* Selected team detail */}
          {selected && (
            <div className="card card-gold" style={{marginTop:"2rem",background:"linear-gradient(135deg,var(--bg-card),var(--bg-card-2))"}}>
              <div style={{display:"grid",gridTemplateColumns:"auto 1fr auto",gap:"2rem",alignItems:"start"}}>
                <div style={{textAlign:"center"}}>
                  <div style={{fontSize:"5rem"}}>{selected.flag}</div>
                  <div style={{fontFamily:"Bebas Neue",fontSize:"2.5rem",background:"var(--gradient-gold)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{selected.elo}</div>
                  <div style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>ELO RATING</div>
                </div>
                <div>
                  <h2 style={{fontSize:"2rem",fontWeight:800,marginBottom:"0.5rem"}}>{selected.name}</h2>
                  <div style={{color:CONF_COLORS[selected.confederation]||"var(--text-muted)",fontSize:"0.85rem",fontWeight:700,letterSpacing:1,marginBottom:"1rem"}}>{selected.confederation}</div>
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"1rem"}}>
                    <div>
                      <div style={{fontSize:"0.7rem",color:"var(--text-muted)",letterSpacing:1,marginBottom:6,textTransform:"uppercase"}}>🏆 Sélectionneurs</div>
                      <div style={{fontWeight:600}}>{selected.coach}</div>
                    </div>
                    <div>
                      <div style={{fontSize:"0.7rem",color:"var(--text-muted)",letterSpacing:1,marginBottom:6,textTransform:"uppercase"}}>🌐 Classement FIFA</div>
                      <div style={{fontWeight:600}}>#{selected.fifa_rank}</div>
                    </div>
                    <div style={{gridColumn:"1/-1"}}>
                      <div style={{fontSize:"0.7rem",color:"var(--text-muted)",letterSpacing:1,marginBottom:8,textTransform:"uppercase"}}>⭐ Joueurs Clés</div>
                      <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                        {selected.players.map(p=>(
                          <span key={p} style={{background:"rgba(30,144,255,0.1)",border:"1px solid rgba(30,144,255,0.2)",padding:"4px 12px",borderRadius:20,fontSize:"0.8rem",color:"var(--accent-blue)",fontWeight:600}}>{p}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                <div style={{textAlign:"center"}}>
                  <Link href="/predictions">
                    <button className="btn-primary" style={{fontSize:"0.8rem",padding:"10px 20px"}}>
                      🎯 Prédire un match
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
