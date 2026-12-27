import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Shield, Swords, ScrollText, Settings, Shuffle, Plus, Trash2, Upload, ChevronRight, Flag, X, Trophy } from "lucide-react";
import "./styles.css";

const STORAGE_KEY = "silver-belt-tournament-v1";
const initialTeams = Array.from({ length: 8 }, (_, i) => ({
  id: crypto.randomUUID(),
  name: `House ${String.fromCharCode(65 + i)}`,
  players: ["First competitor", "Second competitor"],
  crest: ""
}));

const SECTIONS = [
  { id: "upperFirst", title: "The upper course", subtitle: "First round · quarter-finals", matches: ["W1-0", "W1-1", "W1-2", "W1-3"] },
  { id: "upperSecond", title: "The upper course", subtitle: "Second round · semi-finals", matches: ["W2-0", "W2-1"] },
  { id: "lowerFirst", title: "The lower course", subtitle: "First round", matches: ["L1-0", "L1-1"] },
  { id: "lowerSecond", title: "The lower course", subtitle: "Second round", matches: ["L2-0", "L2-1"] },
  { id: "upperFinal", title: "The upper course", subtitle: "Final", matches: ["W3-0"] },
  { id: "lowerThird", title: "The lower course", subtitle: "Third round", matches: ["L3-0"] },
  { id: "lowerFinal", title: "The lower course", subtitle: "Final", matches: ["L4-0"] },
  { id: "grandFinal", title: "The championship", subtitle: "Grand final", matches: ["GF1-0", "GF2-0"] }
];

const MATCH_LABELS = {
  "W1-0": "Quarter-final I", "W1-1": "Quarter-final II", "W1-2": "Quarter-final III", "W1-3": "Quarter-final IV",
  "W2-0": "Upper semi-final I", "W2-1": "Upper semi-final II",
  "L1-0": "Lower round I · match I", "L1-1": "Lower round I · match II",
  "L2-0": "Lower round II · match I", "L2-1": "Lower round II · match II",
  "W3-0": "Upper final", "L3-0": "Lower semi-final", "L4-0": "Lower final",
  "GF1-0": "Grand final", "GF2-0": "Grand final · reset"
};

const DESCENDANTS = {
  "W1-0": ["W2-0", "L1-0", "L2-0", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W1-1": ["W2-0", "L1-0", "L2-0", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W1-2": ["W2-1", "L1-1", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W1-3": ["W2-1", "L1-1", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W2-0": ["L2-1", "W3-0", "L3-0", "L4-0", "GF1-0", "GF2-0"],
  "W2-1": ["L2-0", "W3-0", "L3-0", "L4-0", "GF1-0", "GF2-0"],
  "L1-0": ["L2-0", "L3-0", "L4-0", "GF1-0", "GF2-0"],
  "L1-1": ["L2-1", "L3-0", "L4-0", "GF1-0", "GF2-0"],
  "L2-0": ["L3-0", "L4-0", "GF1-0", "GF2-0"],
  "L2-1": ["L3-0", "L4-0", "GF1-0", "GF2-0"],
  "W3-0": ["L4-0", "GF1-0", "GF2-0"],
  "L3-0": ["L4-0", "GF1-0", "GF2-0"],
  "L4-0": ["GF1-0", "GF2-0"],
  "GF1-0": ["GF2-0"]
};

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function freshTournament(teams) {
  return { teams, drawPublished: false, drawOrder: null, results: {}, champion: null, drawId: null };
}

function getMatchPair(state, matchId) {
  const draw = state.drawOrder || [];
  const winner = id => state.results?.[id] || null;
  const loser = id => {
    const pair = getMatchPair(state, id);
    const winningTeam = winner(id);
    return winningTeam && pair?.includes(winningTeam) ? pair.find(teamId => teamId !== winningTeam) || null : null;
  };
  if (matchId.startsWith("W1-")) {
    if (draw.length !== 8) return [null, null];
    const index = Number(matchId.split("-")[1]) * 2;
    return [draw[index] || null, draw[index + 1] || null];
  }
  switch (matchId) {
    case "W2-0": return [winner("W1-0"), winner("W1-1")];
    case "W2-1": return [winner("W1-2"), winner("W1-3")];
    case "L1-0": return [loser("W1-0"), loser("W1-1")];
    case "L1-1": return [loser("W1-2"), loser("W1-3")];
    case "L2-0": return [winner("L1-0"), loser("W2-1")];
    case "L2-1": return [winner("L1-1"), loser("W2-0")];
    case "W3-0": return [winner("W2-0"), winner("W2-1")];
    case "L3-0": return [winner("L2-0"), winner("L2-1")];
    case "L4-0": return [winner("L3-0"), loser("W3-0")];
    case "GF1-0": return [winner("W3-0"), winner("L4-0")];
    case "GF2-0": {
      const firstFinal = getMatchPair(state, "GF1-0");
      return winner("GF1-0") === winner("L4-0") ? firstFinal : [null, null];
    }
    default: return [null, null];
  }
}

function getChampion(state) {
  const upperChampion = state.results?.["W3-0"];
  const firstFinalWinner = state.results?.["GF1-0"];
  if (!upperChampion || !firstFinalWinner) return null;
  if (firstFinalWinner === upperChampion) return upperChampion;
  return state.results?.["GF2-0"] || null;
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

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch { console.warn("Local storage is full. Use smaller coat-of-arms images."); }
  }, [state]);

  const teams = state.teams || [];
  const hasDraw = Boolean(state.drawPublished && state.drawOrder?.length === 8);
  const championId = getChampion(state);
  const teamById = id => teams.find(team => team.id === id);

  function updateTeam(id, patch) {
    setState(current => ({ ...current, teams: current.teams.map(team => team.id === id ? { ...team, ...patch } : team) }));
  }
  function addTeam() {
    if (teams.length >= 8 || hasDraw) return;
    setState(current => ({ ...current, teams: [...current.teams, { id: crypto.randomUUID(), name: "", players: ["", ""], crest: "" }] }));
  }
  function removeTeam(id) {
    if (hasDraw) return;
    setState(current => ({ ...current, teams: current.teams.filter(team => team.id !== id) }));
  }
  function uploadCrest(id, file) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return alert("Please choose a PNG, JPG or WebP image.");
    if (file.size > 800 * 1024) return alert("Please use an image smaller than 800 KB.");
    const reader = new FileReader();
    reader.onload = () => updateTeam(id, { crest: reader.result });
    reader.readAsDataURL(file);
  }
  function publishDraw() {
    if (teams.length !== 8) return alert("The first draw requires exactly eight teams.");
    if (teams.some(team => !team.name.trim() || team.players.some(player => !player.trim()))) return alert("Every company needs a name and two competitor names.");
    if (hasDraw && !window.confirm("A draw already exists. Replace it and erase all recorded results?")) return;
    const drawOrder = shuffled(teams.map(team => team.id));
    setState(current => ({ ...current, drawOrder, drawPublished: true, results: {}, champion: null, drawId: new Date().toISOString() }));
    setView("bracket");
  }
  function recordWinner(matchId, teamId) {
    const pair = getMatchPair(state, matchId);
    if (!pair?.includes(teamId) || !pair.every(Boolean)) return;
    setState(current => {
      const nextResults = { ...current.results };
      if (nextResults[matchId] === teamId) return current;
      nextResults[matchId] = teamId;
      (DESCENDANTS[matchId] || []).forEach(id => delete nextResults[id]);
      const next = { ...current, results: nextResults };
      next.champion = getChampion(next);
      return next;
    });
  }
  function resetTournament() {
    if (!window.confirm("Clear the draw and all match results? Company registrations will be preserved.")) return;
    setState(current => ({ ...current, drawPublished: false, drawOrder: null, results: {}, champion: null, drawId: null }));
  }
  function resetAll() {
    if (!window.confirm("Restore the eight sample company entries and delete all current local data?")) return;
    setState(freshTournament(initialTeams));
  }

  return <div className="site-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={event => { event.preventDefault(); setView("home"); }}>
        <span className="brand-mark"><Shield size={23}/></span>
        <span><strong>THE SILVER BELT</strong><small>TOURNAMENT OF ARMS</small></span>
      </a>
      <nav>
        <button className={view === "home" ? "nav-link active" : "nav-link"} onClick={() => setView("home")}>The Lists</button>
        <button className={view === "bracket" ? "nav-link active" : "nav-link"} onClick={() => setView("bracket")}>The Draw</button>
        <button className={view === "houses" ? "nav-link active" : "nav-link"} onClick={() => setView("houses")}>The Companies</button>
      </nav>
      <button className="steward-button" onClick={() => setAdminOpen(true)}><Settings size={15}/> Steward's office</button>
    </header>

    {view === "home" && <main>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><span/> A CHAMPIONSHIP OF ARMS <span/></div>
          <h1>The Silver<br/><em>Belt</em> Tournament</h1>
          <p className="hero-subtitle">Eight companies. Sixteen competitors. One champion.</p>
          <p className="hero-copy">A contest of skill and honour, conducted in the lists under the rules of the tournament.</p>
          <button className="primary-button" onClick={() => setView(hasDraw ? "bracket" : "houses")}>Enter the tournament <ChevronRight size={16}/></button>
        </div>
        <div className="hero-caption">THE TOURNAMENT LISTS · A HISTORICAL MANNER, C. 1400</div>
      </section>
      <section className="intro-grid">
        <div><span className="section-kicker">THE CHAMPIONSHIP</span><h2>A trial in the lists</h2><p>The tournament is contested by teams of two. The first pairings are drawn at random. A company defeated once may continue through the lower course; a second defeat ends its claim.</p></div>
        <div className="fact-card"><div className="fact"><strong>08</strong><span>COMPANIES</span></div><div className="fact"><strong>16</strong><span>COMPETITORS</span></div><div className="fact"><strong>02</strong><span>DEFEATS TO ELIMINATION</span></div></div>
      </section>
      <section className="home-actions">
        <button className="action-card" onClick={() => setView("bracket")}><Swords/><span><b>View the draw</b><small>{hasDraw ? "See the published matches" : "The first draw has not yet been made"}</small></span><ChevronRight/></button>
        <button className="action-card" onClick={() => setView("houses")}><Shield/><span><b>Meet the companies</b><small>Names, competitors and coats of arms</small></span><ChevronRight/></button>
      </section>
    </main>}

    {view === "houses" && <main className="page-wrap">
      <PageHeading icon={<Shield/>} kicker="THE COMPANIES" title="Houses entered" text="Each company is represented by its name, two competitors and its armorial bearings."/>
      <div className="house-grid">{teams.map((team, index) => <HouseCard key={team.id} team={team} index={index}/>)}</div>
    </main>}

    {view === "bracket" && <main className="page-wrap">
      <PageHeading icon={<Swords/>} kicker="THE COURSE OF THE TOURNAMENT" title="The draw" text="Double elimination: one defeat sends a company to the lower course; a second defeat eliminates it."/>
      {!hasDraw ? <div className="empty-draw"><Shuffle size={32}/><h3>The lists await their draw</h3><p>The steward must enter eight complete companies before the first pairings can be drawn.</p><button className="primary-button" onClick={() => setAdminOpen(true)}>Open steward's office <ChevronRight size={16}/></button></div> : <>
        {championId && <div className="champion-banner"><Trophy/><div><small>CHAMPION OF THE SILVER BELT</small><strong>{teamById(championId)?.name}</strong></div></div>}
        <Bracket state={state} teams={teams} teamById={teamById}/>
      </>}
    </main>}

    {adminOpen && <AdminPanel teams={teams} state={state} hasDraw={hasDraw} onClose={() => setAdminOpen(false)} onUpdate={updateTeam} onAdd={addTeam} onRemove={removeTeam} onUpload={uploadCrest} onDraw={publishDraw} onReset={resetTournament} onResetAll={resetAll} onResult={recordWinner} teamById={teamById}/>}
    <footer><div className="footer-rule"/><span>THE SILVER BELT TOURNAMENT</span><small>A tournament record in a historical manner · c. 1400</small></footer>
  </div>;
}

function PageHeading({ icon, kicker, title, text }) {
  return <div className="page-heading"><div className="heading-icon">{icon}</div><div><span className="section-kicker">{kicker}</span><h1>{title}</h1><p>{text}</p></div></div>;
}

function HouseCard({ team, index }) {
  return <article className="house-card">
    <div className="house-number">COMPANY {String(index + 1).padStart(2, "0")}</div>
    <div className="crest-frame">{team.crest ? <img src={team.crest} alt={team.name + " coat of arms"}/> : <Shield size={46} strokeWidth={1}/>}</div>
    <h3>{team.name || "Unnamed company"}</h3>
    <div className="house-rule"/>
    <p>{team.players?.[0] || "First competitor"} <span>·</span> {team.players?.[1] || "Second competitor"}</p>
  </article>;
}

function getPairForDisplay(state, matchId) { return getMatchPair(state, matchId); }
function getWinnerForDisplay(state, matchId) { return state.results?.[matchId] || null; }
function getLoserForDisplay(state, matchId) {
  const pair = getPairForDisplay(state, matchId);
  const winner = getWinnerForDisplay(state, matchId);
  return winner && pair.includes(winner) ? pair.find(id => id !== winner) : null;
}

function Bracket({ state, teams, teamById }) {
  return <div className="bracket-board">
    {SECTIONS.map(section => {
      const matches = section.matches.filter(id => id !== "GF2-0" || (getMatchPair(state, "GF2-0") || []).every(Boolean));
      if (!matches.length) return null;
      const titleClass = section.title === "The lower course" ? "lower" : section.title === "The championship" ? "final" : "";
      return <section className="bracket-section" key={section.id}>
        <div className="bracket-title"><span>{section.id === "upperFirst" ? "01" : section.id === "upperSecond" ? "02" : section.id === "lowerFirst" ? "03" : section.id === "lowerSecond" ? "04" : section.id === "upperFinal" ? "05" : section.id === "lowerThird" ? "06" : section.id === "lowerFinal" ? "07" : "08"}</span><div><b className={titleClass}>{section.title}</b><small>{section.subtitle}</small></div></div>
        <div className="match-list">{matches.map(id => <BracketMatch key={id} id={id} pair={getPairForDisplay(state,id)} winner={getWinnerForDisplay(state,id)} loser={getLoserForDisplay(state,id)} teamById={teamById}/>)}</div>
      </section>;
    })}
    <aside className="bracket-note"><ScrollText/><b>Order of combat</b><p>Victors advance in the upper course. The defeated enter the lower course and may continue until defeated a second time. Should the lower-course champion win the first grand final, a deciding final is required because both finalists then have one defeat.</p></aside>
  </div>;
}

function BracketMatch({ id, pair, winner, loser, teamById }) {
  return <article className="match-card">
    <div className="match-label">{MATCH_LABELS[id]}</div>
    {pair.map((teamId, index) => {
      const team = teamId ? teamById(teamId) : null;
      return <div className={winner === teamId ? "match-side winner" : loser === teamId ? "match-side defeated" : "match-side"} key={index}>
        <span className="match-team">{team?.crest ? <img src={team.crest} alt=""/> : <Shield size={15}/>}<span>{team?.name || "To be decided"}</span></span>
        {winner === teamId && <Flag size={13}/>}
        {loser === teamId && <small>DEFEATED</small>}
      </div>;
    })}
    <div className="match-status">{winner ? "Result recorded" : pair.every(Boolean) ? "Awaiting result" : "Awaiting competitors"}</div>
  </article>;
}

function AdminPanel({ teams, state, hasDraw, onClose, onUpdate, onAdd, onRemove, onUpload, onDraw, onReset, onResetAll, onResult, teamById }) {
  return <div className="drawer-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <aside className="admin-drawer">
      <div className="drawer-head"><div><span className="section-kicker">PRIVATE ADMINISTRATION</span><h2>Steward's office</h2></div><button className="close-button" onClick={onClose} aria-label="Close"><X/></button></div>
      <p className="drawer-intro">Enter eight companies, their two competitors and their armorial bearings. After the draw, record each match winner here.</p>
      <div className="team-count"><strong>{teams.length} / 8</strong><span>COMPANIES ENTERED</span></div>
      <div className="admin-team-list">{teams.map((team, index) => <div className="admin-team" key={team.id}>
        <div className="admin-team-title"><b>Company {index + 1}</b>{!hasDraw && <button className="icon-button danger" onClick={() => onRemove(team.id)} aria-label="Remove company"><Trash2 size={15}/></button>}</div>
        <label>Company name<input disabled={hasDraw} value={team.name} onChange={event => onUpdate(team.id,{name:event.target.value})} placeholder="Name of house or company"/></label>
        <div className="players-row"><label>Competitor I<input disabled={hasDraw} value={team.players[0]} onChange={event => onUpdate(team.id,{players:[event.target.value,team.players[1]]})} placeholder="First name"/></label><label>Competitor II<input disabled={hasDraw} value={team.players[1]} onChange={event => onUpdate(team.id,{players:[team.players[0],event.target.value]})} placeholder="Second name"/></label></div>
        <label className="upload-field"><span><Upload size={15}/> {team.crest ? "Replace coat of arms" : "Upload coat of arms"}</span><input disabled={hasDraw} type="file" accept="image/png,image/jpeg,image/webp" onChange={event => onUpload(team.id,event.target.files?.[0])}/></label>
        {team.crest && <img className="crest-preview" src={team.crest} alt="Coat of arms preview"/>}
      </div>)}</div>
      {!hasDraw && teams.length < 8 && <button className="add-team" onClick={onAdd}><Plus size={16}/> Add a company</button>}
      <div className="drawer-actions">
        <button className="primary-button full" disabled={teams.length !== 8} onClick={onDraw}><Shuffle size={16}/> {hasDraw ? "Redraw first round" : "Generate random first draw"}</button>
        {hasDraw && <button className="secondary-button full" onClick={onReset}>Clear draw, retain registrations</button>}
        <button className="text-danger" onClick={onResetAll}>Restore sample entries</button>
      </div>
      {hasDraw && <section className="result-entry">
        <div className="bracket-title"><span>✦</span><div><b>RECORD MATCH RESULTS</b><small>Select the victorious company for each completed match.</small></div></div>
        {SECTIONS.map(section => section.matches.map(matchId => {
          if (matchId === "GF2-0" && !getMatchPair(state, matchId).every(Boolean)) return null;
          const pair = getMatchPair(state, matchId);
          const currentWinner = state.results?.[matchId];
          return <div className="result-row" key={matchId}>
            <strong>{MATCH_LABELS[matchId]}</strong>
            {pair.every(Boolean) ? <div className="result-buttons">{pair.map(teamId => <button key={teamId} className={currentWinner === teamId ? "selected" : ""} onClick={() => onResult(matchId,teamId)}>{teamById(teamId)?.name || "Company"}</button>)}</div> : <small>Awaiting preceding match results</small>}
            {currentWinner && <span className="result-confirmation">Winner: {teamById(currentWinner)?.name}</span>}
          </div>;
        }))}
      </section>}
      <p className="local-warning">Prototype notice: entries, images and results are stored only in this browser. The steward panel is not yet password-protected and this version does not synchronise between devices. Secure administrator sign-in and shared storage must be added before public use.</p>
    </aside>
  </div>;
}

createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
