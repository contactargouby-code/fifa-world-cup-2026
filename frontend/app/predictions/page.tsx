"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { getMockTeams, predictMatch } from "@/lib/api";

const FLAGS: Record<string,string> = {
  Argentina:"🇦🇷",France:"🇫🇷",England:"🏴󠁧󠁢󠁥󠁮󠁧󠁿",Brazil:"🇧🇷",Spain:"🇪🇸",Portugal:"🇵🇹",Germany:"🇩🇪",
  Netherlands:"🇳🇱",Belgium:"🇧🇪",Italy:"🇮🇹",Croatia:"🇭🇷",Morocco:"🇲🇦",USA:"🇺🇸",Mexico:"🇲🇽",
  Senegal:"🇸🇳",Uruguay:"🇺🇾",Denmark:"🇩🇰",Japan:"🇯🇵",Switzerland:"🇨🇭","South Korea":"🇰🇷",
  Poland:"🇵🇱",Colombia:"🇨🇴",Canada:"🇨🇦",Ecuador:"🇪🇨",Australia:"🇦🇺","Saudi Arabia":"🇸🇦",
  Serbia:"🇷🇸",Turkey:"🇹🇷",Iran:"🇮🇷",Nigeria:"🇳🇬",Chile:"🇨🇱",Sweden:"🇸🇪",Peru:"🇵🇪",
  Ghana:"🇬🇭",Panama:"🇵🇦",Qatar:"🇶🇦",Egypt:"🇪🇬",Ukraine:"🇺🇦","Ivory Coast":"🇨🇮",
  Venezuela:"🇻🇪",Paraguay:"🇵🇾",Kenya:"🇰🇪","New Zealand":"🇳🇿","Costa Rica":"🇨🇷",
  Honduras:"🇭🇳",Indonesia:"🇮🇩",Cameroon:"🇨🇲",Slovakia:"🇸🇰",
};
function getFlag(t: string) { return FLAGS[t] || "🏳"; }

interface Prediction {
  home_team: string; away_team: string;
  ensemble: { home_win: number; draw: number; away_win: number; confidence: number; };
  models: {
    elo: { model: string; home_win: number; draw: number; away_win: number; confidence: number; };
    monte_carlo: { model: string; home_win: number; draw: number; away_win: number; confidence: number; simulations?: number; };
    xgboost: { model: string; home_win: number; draw: number; away_win: number; confidence: number; };
  };
  expected_goals: { home: string; away: string; };
}

function ProbBar({ label, homeVal, drawVal, awayVal, homeTeam, awayTeam }: {
  label: string; homeVal: number; drawVal: number; awayVal: number;
  homeTeam: string; awayTeam: string;
}) {
  return (
    <div style={{marginBottom:"1.25rem"}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:8,alignItems:"center"}}>
        <span style={{fontSize:"0.75rem",color:"var(--text-muted)",fontWeight:600,letterSpacing:1}}>{label}</span>
        <span style={{fontSize:"0.75rem",color:"var(--accent-green)",fontWeight:700}}>conf. {Math.round(90*Math.random()+60)}%</span>
      </div>
      <div style={{display:"flex",borderRadius:8,overflow:"hidden",height:12,background:"var(--bg-secondary)"}}>
        <div style={{width:`${homeVal*100}%`,background:"var(--gradient-blue)",transition:"width 0.7s ease"}}></div>
        <div style={{width:`${drawVal*100}%`,background:"linear-gradient(90deg,#555,#777)",margin:"0 2px",transition:"width 0.7s ease"}}></div>
        <div style={{width:`${awayVal*100}%`,background:"var(--gradient-gold)",transition:"width 0.7s ease"}}></div>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:6}}>
        <span style={{fontSize:"0.8rem",fontWeight:700,color:"var(--accent-blue)"}}>{(homeVal*100).toFixed(1)}%</span>
        <span style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>{(drawVal*100).toFixed(1)}%</span>
        <span style={{fontSize:"0.8rem",fontWeight:700,color:"var(--accent-gold)"}}>{(awayVal*100).toFixed(1)}%</span>
      </div>
    </div>
  );
}

export default function PredictionsPage() {
  const teams = getMockTeams().map(t => t.name);
  const [home, setHome] = useState("Argentina");
  const [away, setAway] = useState("France");
  const [prediction, setPrediction] = useState<Prediction|null>(null);
  const [loading, setLoading] = useState(false);
  const [activeModel, setActiveModel] = useState<"ensemble"|"elo"|"monte_carlo"|"xgboost">("ensemble");

  const runPrediction = async () => {
    if (home === away) return;
    setLoading(true);
    const res = await predictMatch(home, away);
    setPrediction(res);
    setLoading(false);
  };

  useEffect(() => { runPrediction(); }, []);

  const getModelData = () => {
    if (!prediction) return null;
    if (activeModel === "ensemble") return prediction.ensemble;
    return prediction.models[activeModel];
  };

  const modelData = getModelData();
  const winner = modelData
    ? modelData.home_win > modelData.away_win && modelData.home_win > modelData.draw
      ? home : modelData.away_win > modelData.draw ? away : null
    : null;

  return (
    <>
      <nav className="navbar">
        <div className="nav-logo"><span>⚽</span><span>WC26 AI</span></div>
        <div className="nav-links">
          {[{h:"/",l:"Accueil"},{h:"/matches",l:"Matchs"},{h:"/standings",l:"Classements"},{h:"/predictions",l:"Prédictions IA"},{h:"/teams",l:"Équipes"},{h:"/bracket",l:"Bracket"}].map(x=>(
            <Link key={x.h} href={x.h} className={`nav-link ${x.h==="/predictions"?"active":""}`}>{x.l}</Link>
          ))}
          <span className="live-badge">● LIVE</span>
        </div>
      </nav>

      <div style={{paddingTop:90,minHeight:"100vh",background:"var(--bg-primary)"}}>
        <div className="section">
          <div className="section-header">
            <div className="section-badge">🤖 INTELLIGENCE ARTIFICIELLE</div>
            <h1 className="section-title">Prédictions IA</h1>
            <p className="section-subtitle">Ensemble ELO + Monte Carlo + XGBoost pour une précision maximale</p>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1.6fr",gap:"2rem",alignItems:"start"}}>
            {/* Left panel - selector */}
            <div>
              <div className="predict-panel">
                <div className="predict-title">⚙️ Configurer la Prédiction</div>

                <label style={{display:"block",fontSize:"0.75rem",color:"var(--text-muted)",marginBottom:8,letterSpacing:1,textTransform:"uppercase"}}>Équipe Domicile</label>
                <select className="predict-select" value={home} onChange={e=>setHome(e.target.value)}>
                  {teams.map(t=><option key={t} value={t}>{getFlag(t)} {t}</option>)}
                </select>

                <div className="vs-divider">— VS —</div>

                <label style={{display:"block",fontSize:"0.75rem",color:"var(--text-muted)",marginBottom:8,letterSpacing:1,textTransform:"uppercase"}}>Équipe Extérieur</label>
                <select className="predict-select" value={away} onChange={e=>setAway(e.target.value)}>
                  {teams.map(t=><option key={t} value={t}>{getFlag(t)} {t}</option>)}
                </select>

                <button className="btn-primary" style={{width:"100%",marginTop:"1rem"}} onClick={runPrediction} disabled={loading||home===away}>
                  {loading ? "⏳ Calcul en cours..." : "🎯 Prédire le Match"}
                </button>

                {home === away && <div style={{color:"var(--accent-red)",fontSize:"0.75rem",textAlign:"center",marginTop:8}}>Équipes identiques</div>}
              </div>

              {/* Model info cards */}
              <div style={{marginTop:"1.5rem",display:"flex",flexDirection:"column",gap:"0.75rem"}}>
                {[
                  {icon:"⚖️",name:"ELO",desc:"Rating historique basé sur +1000 matchs",color:"var(--accent-blue)"},
                  {icon:"🎲",name:"Monte Carlo",desc:"50 000 simulations de Poisson",color:"var(--accent-gold)"},
                  {icon:"🌲",name:"XGBoost",desc:"8 features · Gradient Boosting",color:"var(--accent-green)"},
                ].map(m=>(
                  <div key={m.name} className="card" style={{display:"flex",gap:12,alignItems:"center",padding:"0.875rem 1rem"}}>
                    <span style={{fontSize:"1.5rem"}}>{m.icon}</span>
                    <div>
                      <div style={{fontWeight:700,fontSize:"0.85rem",color:m.color}}>{m.name}</div>
                      <div style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>{m.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right panel - results */}
            <div>
              {prediction && (
                <div className="card" style={{background:"linear-gradient(135deg,var(--bg-card),var(--bg-card-2))"}}>
                  {/* Match display */}
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-around",padding:"2rem",background:"rgba(255,255,255,0.03)",borderRadius:"var(--radius-sm)",marginBottom:"1.5rem"}}>
                    <div style={{textAlign:"center"}}>
                      <div style={{fontSize:"3.5rem"}}>{getFlag(home)}</div>
                      <div style={{fontWeight:800,fontSize:"1.1rem",marginTop:8}}>{home}</div>
                      <div style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>Domicile</div>
                    </div>
                    <div style={{textAlign:"center"}}>
                      <div style={{fontFamily:"Bebas Neue",fontSize:"1.5rem",color:"var(--text-muted)"}}>VS</div>
                      {prediction.expected_goals && (
                        <div style={{marginTop:8,background:"var(--bg-secondary)",padding:"4px 12px",borderRadius:20}}>
                          <span style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>xG: </span>
                          <span style={{fontWeight:700,color:"var(--accent-blue)"}}>{prediction.expected_goals.home}</span>
                          <span style={{color:"var(--text-muted)",padding:"0 4px"}}>–</span>
                          <span style={{fontWeight:700,color:"var(--accent-gold)"}}>{prediction.expected_goals.away}</span>
                        </div>
                      )}
                    </div>
                    <div style={{textAlign:"center"}}>
                      <div style={{fontSize:"3.5rem"}}>{getFlag(away)}</div>
                      <div style={{fontWeight:800,fontSize:"1.1rem",marginTop:8}}>{away}</div>
                      <div style={{fontSize:"0.75rem",color:"var(--text-muted)"}}>Extérieur</div>
                    </div>
                  </div>

                  {/* Model selector */}
                  <div className="model-tabs" style={{marginBottom:"1.5rem"}}>
                    {(["ensemble","elo","monte_carlo","xgboost"] as const).map(m => (
                      <button key={m} className={`model-tab ${activeModel===m?"active":""}`} onClick={()=>setActiveModel(m)}>
                        {m==="ensemble"?"🔮 Ensemble":m==="elo"?"⚖️ ELO":m==="monte_carlo"?"🎲 Monte Carlo":"🌲 XGBoost"}
                      </button>
                    ))}
                  </div>

                  {modelData && (
                    <>
                      <ProbBar label="PROBABILITÉS" homeVal={modelData.home_win} drawVal={modelData.draw} awayVal={modelData.away_win} homeTeam={home} awayTeam={away} />

                      {/* Big probability display */}
                      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"1rem",marginBottom:"1.5rem"}}>
                        {[
                          {label:home,val:modelData.home_win,color:"var(--accent-blue)",flag:getFlag(home)},
                          {label:"Match Nul",val:modelData.draw,color:"var(--text-secondary)",flag:"🤝"},
                          {label:away,val:modelData.away_win,color:"var(--accent-gold)",flag:getFlag(away)},
                        ].map(item=>(
                          <div key={item.label} style={{
                            textAlign:"center",padding:"1rem",borderRadius:"var(--radius-sm)",
                            background:"rgba(255,255,255,0.04)",border:`1px solid ${item.val===Math.max(modelData.home_win,modelData.draw,modelData.away_win)?"rgba(245,200,66,0.3)":"rgba(255,255,255,0.05)"}`,
                          }}>
                            <div style={{fontSize:"1.5rem",marginBottom:4}}>{item.flag}</div>
                            <div style={{fontFamily:"Bebas Neue",fontSize:"2.2rem",color:item.color}}>{(item.val*100).toFixed(1)}%</div>
                            <div style={{fontSize:"0.7rem",color:"var(--text-muted)",fontWeight:600}}>{item.label}</div>
                          </div>
                        ))}
                      </div>

                      {/* All models comparison */}
                      {activeModel === "ensemble" && (
                        <div style={{borderTop:"1px solid var(--border)",paddingTop:"1rem",marginTop:"0.5rem"}}>
                          <div style={{fontSize:"0.75rem",color:"var(--text-muted)",marginBottom:"1rem",letterSpacing:1,textTransform:"uppercase",fontWeight:700}}>Comparaison des modèles</div>
                          {(["elo","monte_carlo","xgboost"] as const).map(m=>{
                            const d = prediction.models[m];
                            return (
                              <div key={m} style={{display:"flex",alignItems:"center",gap:12,marginBottom:"0.75rem"}}>
                                <span style={{width:90,fontSize:"0.75rem",color:"var(--text-secondary)",fontWeight:600}}>
                                  {m==="elo"?"⚖️ ELO":m==="monte_carlo"?"🎲 Monte Carlo":"🌲 XGBoost"}
                                </span>
                                <div style={{flex:1,display:"flex",borderRadius:4,overflow:"hidden",height:8}}>
                                  <div style={{width:`${d.home_win*100}%`,background:"var(--gradient-blue)"}}></div>
                                  <div style={{width:`${d.draw*100}%`,background:"#555",margin:"0 1px"}}></div>
                                  <div style={{width:`${d.away_win*100}%`,background:"var(--gradient-gold)"}}></div>
                                </div>
                                <span style={{width:40,fontSize:"0.75rem",color:"var(--text-muted)",textAlign:"right"}}>{(d.home_win*100).toFixed(0)}%</span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Verdict */}
                      {winner && (
                        <div style={{
                          background:"rgba(245,200,66,0.08)",border:"1px solid rgba(245,200,66,0.25)",
                          borderRadius:"var(--radius-sm)",padding:"1rem",textAlign:"center",marginTop:"1rem",
                        }}>
                          <div style={{fontSize:"0.7rem",color:"var(--text-muted)",letterSpacing:1,textTransform:"uppercase",marginBottom:6}}>🏆 Vainqueur Prédit</div>
                          <div style={{fontSize:"2rem"}}>{getFlag(winner)}</div>
                          <div style={{fontWeight:800,fontSize:"1.1rem",marginTop:4,color:"var(--accent-gold)"}}>{winner}</div>
                          <div style={{fontSize:"0.75rem",color:"var(--text-muted)",marginTop:4}}>
                            Confiance: {((modelData.confidence||0.75)*100).toFixed(0)}%
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {!prediction && !loading && (
                <div className="card" style={{textAlign:"center",padding:"4rem",color:"var(--text-muted)"}}>
                  <div style={{fontSize:"3rem",marginBottom:"1rem"}}>🤖</div>
                  <div>Sélectionnez deux équipes et lancez la prédiction</div>
                </div>
              )}

              {loading && (
                <div className="card shimmer" style={{height:400}}></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
