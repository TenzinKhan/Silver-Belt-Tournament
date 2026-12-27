import React, { useEffect, useMemo, useState } from "react";
import { Shield, Swords, ScrollText, Settings, Trophy, Shuffle, Plus, Trash2, Upload, ChevronRight, Flag, Landmark } from "lucide-react";

const STORAGE_KEY = "silver-belt-tournament-v1";
const initialTeams = Array.from({ length: 8 }, (_, i) => ({
  id: crypto.randomUUID(),
  name: `House ${String.fromCharCode(65 + i)}`,
  players: ["First competitor", "Second competitor"],
  crest: ""
}));

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function freshTournament(teams) {
  return {
    teams,
    drawPublished: false,
    rounds: null,
    results: {},
    champion: null,
    drawId: null
  };
}

function buildBracket(teams) {
  const draw = shuffled(teams);
  const winners = [
    [draw[0], draw[1]], [draw[2], draw[3]],
    [draw[4], draw[5]], [draw[6], draw[7]]
  ];
  return {
    winners: {
      "W1": winners,
      "W2": [[null, null], [null, null]],
      "W3": [[null, null]]
    },
    losers: {
      "L1": [[null, null], [null, null]],
      "L2": [[null, null], [null, null]],
      "L3": [[null, null]],
      "L4": [[null, null]]
    },
    drawOrder: draw.map(t => t.id)
  };
}

function App() {
  const [view, setView] = useState("home");
  const [adminOpen, setAdminOpen] = useState(false);
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : freshTournament(initialTeams);
    } catch { return freshTournament(initialTeams); }
  });

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(state)), [state]);
  const teams = state.teams || [];
  const hasDraw = Boolean(state.drawPublished && state.rounds);

  function updateTeam(id, patch) {
    setState(s => ({ ...s, teams: s.teams.map(t => t.id === id ? { ...t, ...patch } : t) }));
  }
  function addTeam() {
    if (teams.length >= 8 || hasDraw) return;
    setState(s => ({ ...s, teams: [...s.teams, { id: crypto.randomUUID(), name: "", players: ["", ""], crest: "" }] }));
  }
  function removeTeam(id) {
    if (hasDraw) return;
    setState(s => ({ ...s, teams: s.teams.filter(t => t.id !== id) }));
  }
  function uploadCrest(id, file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("Please choose an image file.");
    if (file.size > 3 * 1024 * 1024) return alert("Please use an image smaller than 3 MB.");
    const reader = new FileReader();
    reader.onload = () => updateTeam(id, { crest: reader.result });
    reader.readAsDataURL(file);
  }
  function publishDraw() {
    if (teams.length !== 8) return alert("The first draw requires exactly eight teams.");
    if (teams.some(t => !t.name.trim() || t.players.some(p => !p.trim()))) return alert("Every team needs a name and two competitor names.");
    if (hasDraw && !window.confirm("A draw already exists. Replace it and erase all recorded results?")) return;
    const rounds = buildBracket(teams);
    setState(s => ({ ...s, rounds, drawPublished: true, results: {}, champion: null, drawId: new Date().toISOString() }));
    setView("bracket");
  }
  function resetTournament() {
    if (!window.confirm("Reset the draw and all match results? Team registrations will be preserved.")) return;
    setState(s => ({ ...s, drawPublished: false, rounds: null, results: {}, champion: null, drawId: null }));
  }
  function resetAll() {
    if (!window.confirm("Delete all local tournament data and restore the eight sample entries?")) return;
    setState(freshTournament(initialTeams));
  }

  return <div className="site-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={e => {e.preventDefault(); setView("home");}}>
        <span className="brand-mark"><Shield size={23}/></span>
        <span><strong>THE SILVER BELT</strong><small>TOURNAMENT OF ARMS</small></span>
      </a>
      <nav>
        <button className={view === "home" ? "nav-link active" : "nav-link"} onClick={() => setView("home")}>The Lists</button>
        <button className={view === "bracket" ? "nav-link active" : "nav-link"} onClick={() => setView("bracket")}>The Draw</button>
        <button className={view === "houses" ? "nav-link active" : "nav-link"} onClick={() => setView("houses")}>The Houses</button>
      </nav>
      <button className="steward-button" onClick={() => setAdminOpen(v => !v)}><Settings size={15}/> Steward's office</button>
    </header>

    {view === "home" && <main>
      <section className="hero">
        <div className="hero-scrim"/>
        <div className="hero-content">
          <div className="eyebrow"><span/> A CHAMPIONSHIP OF ARMS <span/></div>
          <h1>The Silver<br/><em>Belt</em> Tournament</h1>
          <p className="hero-subtitle">Eight companies. Sixteen competitors. One champion.</p>
          <p className="hero-copy">A contest of skill and honour, conducted in the lists under the rules of the tournament.</p>
          <button className="primary-button" onClick={() => setView(hasDraw ? "bracket" : "houses")}>Enter the tournament <ChevronRight size={16}/></button>
        </div>
        <div className="hero-caption">THE TOURNAMENT LISTS · RECONSTRUCTED IN THE MANNER OF C. 1400</div>
      </section>
      <section className="intro-grid">
        <div><span className="section-kicker">THE CHAMPIONSHIP</span><h2>A trial in the lists</h2><p>The tournament is contested by teams of two. The first pairings are drawn at random. A company defeated once may continue through the lower course; a second defeat ends its claim.</p></div>
        <div className="fact-card"><div className="fact"><strong>08</strong><span>COMPANIES</span></div><div className="fact"><strong>16</strong><span>COMPETITORS</span></div><div className="fact"><strong>02</strong><span>CHANCES</span></div></div>
      </section>
      <section className="home-actions">
        <button className="action-card" onClick={() => setView("bracket")}><Swords/><span><b>View the draw</b><small>{hasDraw ? "See the published matches" : "The first draw has not yet been made"}</small></span><ChevronRight/></button>
        <button className="action-card" onClick={() => setView("houses")}><Shield/><span><b>Meet the companies</b><small>Names, competitors and coats of arms</small></span><ChevronRight/></button>
      </section>
    </main>}

    {view === "houses" && <main className="page-wrap">
      <PageHeading icon={<Shield/>} kicker="THE COMPANIES" title="Houses entered" text="Each company is represented by its name, two competitors and its armorial bearings."/>
      <div className="house-grid">{teams.map((team, i) => <HouseCard key={team.id} team={team} index={i}/>)}</div>
    </main>}

    {view === "bracket" && <main className="page-wrap">
      <PageHeading icon={<Swords/>} kicker="THE COURSE OF THE TOURNAMENT" title="The draw" text="A double-elimination contest. One defeat sends a company to the lower bracket; a second defeat eliminates it."/>
      {!hasDraw ? <div className="empty-draw"><Shuffle size={32}/><h3>The lists await their draw</h3><p>The steward must enter eight complete companies before the first pairings can be drawn.</p><button className="primary-button" onClick={() => setAdminOpen(true)}>Open steward's office <ChevronRight size={16}/></button></div> : <Bracket rounds={state.rounds} teams={teams} results={state.results || {}} onResult={(match, winner) => setState(s => ({...s, results: {...s.results, [match]: winner}}))}/>}
    </main>}

    {adminOpen && <AdminPanel teams={teams} hasDraw={hasDraw} onClose={() => setAdminOpen(false)} onUpdate={updateTeam} onAdd={addTeam} onRemove={removeTeam} onUpload={uploadCrest} onDraw={publishDraw} onReset={resetTournament} onResetAll={resetAll}/>}
    <footer><div className="footer-rule"/><span>THE SILVER BELT TOURNAMENT</span><small>A modern tournament record with a historical manner · c. 1400</small></footer>
  </div>;
}

function PageHeading({icon, kicker, title, text}) {
  return <div className="page-heading"><div className="heading-icon">{icon}</div><div><span className="section-kicker">{kicker}</span><h1>{title}</h1><p>{text}</p></div></div>;
}

function HouseCard({team, index}) {
  return <article className="house-card">
    <div className="house-number">COMPANY {String(index + 1).padStart(2, "0")}</div>
    <div className="crest-frame">{team.crest ? <img src={team.crest} alt={team.name + " coat of arms"}/> : <Shield size={46} strokeWidth={1} />}</div>
    <h3>{team.name || "Unnamed company"}</h3>
    <div className="house-rule"/>
    <p>{team.players?.[0] || "First competitor"} <span>·</span> {team.players?.[1] || "Second competitor"}</p>
  </article>;
}

function Bracket({rounds, teams, results, onResult}) {
  const findTeam = id => teams.find(t => t.id === id);
  const teamName = id => id ? (findTeam(id)?.name || "Company") : "To be decided";
  return <div className="bracket-board">
    <section className="bracket-column">
      <div className="bracket-title"><span>01</span><div><b>THE UPPER COURSE</b><small>Winners' bracket · first round</small></div></div>
      {rounds.winners.W1.map((pair, i) => <MatchCard key={i} label={`First round · ${i+1}`} pair={pair} names={teamName} result={results["W1-"+i]} onPick={id => onResult("W1-"+i,id)}/>)}
    </section>
    <section className="bracket-column lower-column">
      <div className="bracket-title"><span>02</span><div><b>THE LOWER COURSE</b><small>Losers' bracket · awaiting results</small></div></div>
      {[0,1,2,3].map((n) => <MatchCard key={n} label={`Lower course · match ${n+1}`} pair={rounds.losers.L1[Math.min(n,1)] || [null,null]} names={teamName} result={null} disabled note="Pairing follows the first results"/>)}
    </section>
    <aside className="bracket-note"><ScrollText/><b>Order of combat</b><p>Match results are entered by the steward. The full progression engine, including automatic advancement and the grand final reset, will be connected in the next development stage.</p></aside>
  </div>;
}

function MatchCard({label, pair, names, result, onPick, disabled, note}) {
  return <article className="match-card"><div className="match-label">{label}</div>{pair.map((id,i)=><div className={result === id ? "match-side winner" : "match-side"} key={i}><span>{names(id)}</span>{result === id && <Flag size={13}/>}</div>)}{disabled ? <small className="match-note">{note}</small> : <div className="match-controls">{pair.filter(Boolean).length === 2 ? pair.map(id => <button key={id} onClick={() => onPick?.(id)}>Declare winner</button>) : <small>Awaiting competitors</small>}</div>}</article>;
}

function AdminPanel({teams, hasDraw, onClose, onUpdate, onAdd, onRemove, onUpload, onDraw, onReset, onResetAll}) {
  return <div className="drawer-backdrop" onMouseDown={e => {if(e.target === e.currentTarget) onClose();}}>
    <aside className="admin-drawer">
      <div className="drawer-head"><div><span className="section-kicker">PRIVATE ADMINISTRATION</span><h2>Steward's office</h2></div><button className="close-button" onClick={onClose}>×</button></div>
      <p className="drawer-intro">Enter the eight companies and their two competitors. Coat-of-arms images are kept in this browser in this first prototype.</p>
      <div className="team-count"><strong>{teams.length} / 8</strong><span>COMPANIES ENTERED</span></div>
      <div className="admin-team-list">{teams.map((t,i)=><div className="admin-team" key={t.id}>
        <div className="admin-team-title"><b>Company {i+1}</b>{!hasDraw && <button className="icon-button danger" onClick={() => onRemove(t.id)} aria-label="Remove company"><Trash2 size={15}/></button>}</div>
        <label>Company name<input disabled={hasDraw} value={t.name} onChange={e => onUpdate(t.id,{name:e.target.value})} placeholder="Name of house or company"/></label>
        <div className="players-row"><label>Competitor I<input disabled={hasDraw} value={t.players[0]} onChange={e => onUpdate(t.id,{players:[e.target.value,t.players[1]]})} placeholder="First name"/></label><label>Competitor II<input disabled={hasDraw} value={t.players[1]} onChange={e => onUpdate(t.id,{players:[t.players[0],e.target.value]})} placeholder="Second name"/></label></div>
        <label className="upload-field"><span><Upload size={15}/> {t.crest ? "Replace coat of arms" : "Upload coat of arms"}</span><input disabled={hasDraw} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e => onUpload(t.id,e.target.files?.[0])}/></label>
        {t.crest && <img className="crest-preview" src={t.crest} alt="Coat of arms preview"/>}
      </div>)}</div>
      {!hasDraw && teams.length < 8 && <button className="add-team" onClick={onAdd}><Plus size={16}/> Add a company</button>}
      <div className="drawer-actions"><button className="primary-button full" disabled={teams.length !== 8} onClick={onDraw}><Shuffle size={16}/> {hasDraw ? "Redraw first round" : "Generate random first draw"}</button>{hasDraw && <button className="secondary-button full" onClick={onReset}>Clear draw, retain registrations</button>}<button className="text-danger" onClick={onResetAll}>Restore sample entries</button></div>
      <p className="local-warning">Prototype note: this panel is not yet password-protected and changes are stored only in this browser. Do not enter real private information until the secure database and sign-in stage is complete.</p>
    </aside>
  </div>;
}

export default App;