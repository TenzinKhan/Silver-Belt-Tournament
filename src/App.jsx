import React, { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { Shield, Swords, ScrollText, Settings, Shuffle, Plus, Trash2, Upload, ChevronRight, Flag, X, Trophy, ArrowUpRight } from "lucide-react";
import "./styles.css";

const TOURNAMENT_ROW_ID = "00000000-0000-4000-8000-000000000001";

function makeBlankPlayer(name) {
  return { name: name || "", crest: "" };
}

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
  "W2-0": "Semi-final I", "W2-1": "Semi-final II",
  "L1-0": "Lower round I · match I", "L1-1": "Lower round I · match II",
  "L2-0": "Lower round II · match I", "L2-1": "Lower round II · match II",
  "W3-0": "Winners bracket final", "L3-0": "Lower bracket semi-final", "L4-0": "Lower bracket final",
  "GF1-0": "Grand final", "GF2-0": "Grand final · reset"
};

const DESCENDANTS = {
  "W1-0": ["W2-0", "L1-0", "L2-0", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W1-1": ["W2-0", "L1-0", "L2-0", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W1-2": ["W2-1", "L1-1", "L2-0", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
  "W1-3": ["W2-1", "L1-1", "L2-0", "L2-1", "L3-0", "W3-0", "L4-0", "GF1-0", "GF2-0"],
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
  return { teams, drawPublished: false, drawOrder: null, bouts: {}, champion: null, drawId: null };
}

function getMatchWinner(state, matchId) {
  const pair = getMatchPair(state, matchId);
  if (!pair.every(Boolean)) return null;
  const record = state.bouts?.[matchId] || {};
  const first = record.first?.teamId || null;
  const second = record.second?.teamId || null;
  if (!first || !second) return null;
  if (first === second) return first;
  return record.decider?.teamId || null;
}

function getMatchLoser(state, matchId) {
  const pair = getMatchPair(state, matchId);
  const winner = getMatchWinner(state, matchId);
  return winner && pair.includes(winner) ? pair.find(teamId => teamId !== winner) || null : null;
}

function getMatchPair(state, matchId) {
  const draw = state.drawOrder || [];
  const winner = id => getMatchWinner(state, id);
  const loser = id => getMatchLoser(state, id);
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

function getPairingFlip(state, matchId, pair) {
  const record = state.bouts?.[matchId] || {};
  if (record.pairingFlip === 0 || record.pairingFlip === 1) return record.pairingFlip;
  if (record.first || record.second || record.decider) return 0;

  const seed = [state.drawId || (state.drawOrder || []).join(":"), matchId, ...pair].join("|");
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index++) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b);
  hash ^= hash >>> 16;
  return hash & 1;
}

function getDuelPairings(state, matchId, pair) {
  if (!pair?.every(Boolean)) return { first: [], second: [], pairingFlip: 0 };
  const pairingFlip = getPairingFlip(state, matchId, pair);
  return {
    pairingFlip,
    first: [
      { teamId: pair[0], playerIndex: 0 },
      { teamId: pair[1], playerIndex: pairingFlip }
    ],
    second: [
      { teamId: pair[0], playerIndex: 1 },
      { teamId: pair[1], playerIndex: 1 - pairingFlip }
    ]
  };
}

function getChampion(state) {
  const upperChampion = getMatchWinner(state, "W3-0");
  const lowerChampion = getMatchWinner(state, "L4-0");
  const firstFinalWinner = getMatchWinner(state, "GF1-0");
  if (!upperChampion || !lowerChampion || !firstFinalWinner) return null;
  if (firstFinalWinner === upperChampion) return upperChampion;
  return getMatchWinner(state, "GF2-0");
}

function App() {
  const [view, setView] = useState("home");
  const [adminOpen, setAdminOpen] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [state, setState] = useState(() => freshTournament([]));
  const [realtimeStatus, setRealtimeStatus] = useState("connecting");
  const [remoteReady, setRemoteReady] = useState(false);
  const dirtyRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let active = true;
    let supabase = null;
    let channel = null;
    let refreshTimer = null;

    async function refreshSharedTournament() {
      const response = await fetch("/api/tournament", { cache: "no-store" });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "Could not load the shared tournament.");
      if (active && payload.state) {
        dirtyRef.current = false;
        setState({
          ...freshTournament([]),
          ...payload.state,
          teams: Array.isArray(payload.state.teams) ? payload.state.teams : [],
          bouts: payload.state.bouts || {}
        });
        setRemoteReady(true);
      }
    }

    async function connectToSharedTournament() {
      try {
        setRealtimeStatus("connecting");
        const configResponse = await fetch("/api/tournament-config", { cache: "no-store" });
        const config = await configResponse.json().catch(() => ({}));
        if (!configResponse.ok || !config.url || !config.anonKey) {
          throw new Error(config.error || "Supabase configuration is missing.");
        }

        supabase = createClient(config.url, config.anonKey, {
          auth: { persistSession: false, autoRefreshToken: false }
        });

        await refreshSharedTournament();
        if (!active) return;

        channel = supabase
          .channel("silver-belt-tournament-live")
          .on("postgres_changes", {
            event: "*",
            schema: "public",
            table: "tournament_revision",
            filter: `id=eq.${TOURNAMENT_ROW_ID}`
          }, () => {
            if (!active || dirtyRef.current) return;
            if (refreshTimer) clearTimeout(refreshTimer);
            refreshTimer = setTimeout(() => {
              refreshSharedTournament().catch(() => {
                if (active) setRealtimeStatus("offline");
              });
            }, 120);
          })
          .subscribe(status => {
            if (!active) return;
            if (status === "SUBSCRIBED") {
              setRealtimeStatus("live");
            } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
              setRealtimeStatus("offline");
            }
          });
      } catch (error) {
        if (active) {
          setRemoteReady(false);
          setRealtimeStatus("setup-needed");
          console.warn("Shared tournament connection:", error.message);
        }
      }
    }

    connectToSharedTournament();

    fetch("/api/steward", { method: "GET", credentials: "same-origin", cache: "no-store" })
      .then(response => response.ok ? response.json() : { authenticated: false })
      .then(data => { if (active) setAdminUnlocked(Boolean(data.authenticated)); })
      .catch(() => { if (active) setAdminUnlocked(false); });

    return () => {
      active = false;
      if (refreshTimer) clearTimeout(refreshTimer);
      if (supabase && channel) supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!remoteReady || !adminUnlocked || !dirtyRef.current) return undefined;
    const snapshot = state;
    const timer = setTimeout(async () => {
      setRealtimeStatus("saving");
      try {
        const response = await fetch("/api/tournament", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state: snapshot })
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || "The tournament could not be saved.");
        if (stateRef.current === snapshot) {
          dirtyRef.current = false;
          setRealtimeStatus("live");
        }
      } catch (error) {
        setRealtimeStatus("save-error");
        console.error("Tournament save failed:", error);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [state, adminUnlocked, remoteReady]);

  async function openStewardOffice() {
    try {
      const response = await fetch("/api/steward", { method: "GET", credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (response.ok && data.authenticated) {
        setAdminUnlocked(true);
        setAdminOpen(true);
        return;
      }
    } catch {
      // The PIN screen remains available; it will explain if server setup is incomplete.
    }
    setPin("");
    setPinError("");
    setPinOpen(true);
  }

  async function unlockStewardOffice(event) {
    event.preventDefault();
    if (!/^[0-9]{4}$/.test(pin)) {
      setPinError("Enter all four digits of the steward's PIN.");
      return;
    }
    setPinLoading(true);
    setPinError("");
    try {
      const response = await fetch("/api/steward", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unlock", pin })
      });
      const data = await response.json();
      if (!response.ok || !data.authenticated) {
        setPinError(data.error || "The PIN was not accepted.");
        return;
      }
      setAdminUnlocked(true);
      setPinOpen(false);
      setAdminOpen(true);
      setPin("");
    } catch {
      setPinError("The Steward's Office could not be reached. Please try again.");
    } finally {
      setPinLoading(false);
    }
  }

  async function lockStewardOffice() {
    if (dirtyRef.current && remoteReady) {
      try {
        const snapshot = stateRef.current;
        const saveResponse = await fetch("/api/tournament", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state: snapshot })
        });
        if (saveResponse.ok && stateRef.current === snapshot) dirtyRef.current = false;
      } catch {
        setRealtimeStatus("save-error");
      }
    }
    try {
      await fetch("/api/steward", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "lock" })
      });
    } catch {
      // Closing the panel locally still hides the office if the network is unavailable.
    } finally {
      setAdminOpen(false);
      setAdminUnlocked(false);
      setPin("");
      setPinError("");
    }
  }

  const teams = state.teams || [];
  const hasDraw = Boolean(state.drawPublished && state.drawOrder?.length === 8);
  const championId = getChampion(state);
  const teamById = id => teams.find(team => team.id === id);

  function updateTournament(updater) {
    dirtyRef.current = true;
    setRealtimeStatus("saving");
    setState(updater);
  }

  function updateTeam(id, patch) {
    updateTournament(current => ({ ...current, teams: current.teams.map(team => team.id === id ? { ...team, ...patch } : team) }));
  }
  function updatePlayer(teamId, playerIndex, patch) {
    updateTournament(current => ({
      ...current,
      teams: current.teams.map(team => team.id === teamId
        ? { ...team, players: team.players.map((player, index) => index === playerIndex ? { ...player, ...patch } : player) }
        : team)
    }));
  }
  function addTeam() {
    if (teams.length >= 8 || hasDraw) return;
    updateTournament(current => ({ ...current, teams: [...current.teams, { id: crypto.randomUUID(), name: "", players: [makeBlankPlayer(""), makeBlankPlayer("")] }] }));
  }
  function removeTeam(id) {
    if (hasDraw) return;
    updateTournament(current => ({ ...current, teams: current.teams.filter(team => team.id !== id) }));
  }
  async function uploadCrest(teamId, playerIndex, file) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return alert("Please choose a PNG, JPG or WebP image.");
    if (file.size > 8 * 1024 * 1024) return alert("Please choose an image smaller than 8 MB.");
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 320 / bitmap.width, 420 / bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close?.();
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.82));
      if (!blob) throw new Error("Image conversion failed");
      const reader = new FileReader();
      reader.onload = () => updatePlayer(teamId, playerIndex, { crest: reader.result });
      reader.readAsDataURL(blob);
    } catch {
      alert("This image could not be processed. Please try a PNG, JPG or WebP file.");
    }
  }
  function publishDraw() {
    if (teams.length !== 8) return alert("The first draw requires exactly eight teams.");
    const incomplete = teams.some(team =>
      !team.name.trim() ||
      team.players.some(player => !player.name.trim())
    );
    if (incomplete) return alert("Every company needs a name and two fighter names. Coat-of-arms images are optional.");
    if (hasDraw && !window.confirm("A draw already exists. Replace it and erase all recorded results?")) return;
    const drawOrder = shuffled(teams.map(team => team.id));
    updateTournament(current => ({ ...current, drawOrder, drawPublished: true, bouts: {}, champion: null, drawId: new Date().toISOString() }));
    setView("bracket");
  }
  function recordBoutWinner(matchId, duelKey, teamId, playerIndex) {
    const pair = getMatchPair(state, matchId);
    if (!pair.every(Boolean) || !pair.includes(teamId)) return;
    const record = state.bouts?.[matchId] || {};
    if (duelKey === "first" || duelKey === "second") {
      const pairings = getDuelPairings(state, matchId, pair);
      const isAssignedFighter = pairings[duelKey].some(contestant =>
        contestant.teamId === teamId && contestant.playerIndex === playerIndex
      );
      if (!isAssignedFighter) return;
    } else if (duelKey === "decider") {
      const first = record.first;
      const second = record.second;
      const isSplit = first && second && first.teamId !== second.teamId;
      const isActualWinner = [first, second].some(entry =>
        entry && entry.teamId === teamId && entry.playerIndex === playerIndex
      );
      if (!isSplit || !isActualWinner) return;
    } else {
      return;
    }

    updateTournament(current => {
      const nextBouts = { ...(current.bouts || {}) };
      const nextRecord = { ...(nextBouts[matchId] || {}) };
      nextRecord.pairingFlip = getPairingFlip(current, matchId, pair);
      nextRecord[duelKey] = { teamId, playerIndex };
      if (duelKey !== "decider") delete nextRecord.decider;
      nextBouts[matchId] = nextRecord;
      (DESCENDANTS[matchId] || []).forEach(id => delete nextBouts[id]);
      const next = { ...current, bouts: nextBouts };
      next.champion = getChampion(next);
      return next;
    });
  }
  function resetTournament() {
    if (!window.confirm("Clear the draw and all match results? Company registrations will be preserved.")) return;
    updateTournament(current => ({ ...current, drawPublished: false, drawOrder: null, bouts: {}, champion: null, drawId: null }));
  }
  function resetAll() {
    if (!window.confirm("Delete all eight company registrations, the draw and every recorded result?")) return;
    updateTournament(freshTournament([]));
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
        <button className={view === "rules" ? "nav-link active" : "nav-link"} onClick={() => setView("rules")}>The Rules</button>
      </nav>
      <span className={"live-indicator " + realtimeStatus}><i/>{realtimeStatus === "live" ? "LIVE" : realtimeStatus === "saving" ? "SAVING" : realtimeStatus === "save-error" ? "SYNC ERROR" : realtimeStatus === "setup-needed" ? "SETUP NEEDED" : realtimeStatus === "offline" ? "OFFLINE" : "CONNECTING"}</span>
      <button className="steward-button" onClick={openStewardOffice}><Settings size={15}/> Steward's office</button>
    </header>

    {view === "home" && <main>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow"><span/> A CHAMPIONSHIP OF ARMS <span/></div>
          <h1>The Silver <em>Belt</em><br/>Tournament</h1>
          <p className="hero-subtitle">Eight companies. Sixteen competitors. One champion.</p>
          <p className="hero-copy">A contest of skill and honour, conducted in the lists under the rules of the tournament.</p>
          <button className="primary-button" onClick={() => setView(hasDraw ? "bracket" : "houses")}>Enter the tournament <ChevronRight size={16}/></button>
        </div>
        <div className="hero-caption">THE TOURNAMENT LISTS · A HISTORICAL MANNER, C. 1400</div>
      </section>
      <section className="intro-grid">
        <div><span className="section-kicker">THE CHAMPIONSHIP</span><h2>A trial in the lists</h2><p>Each company fields two fighters. A random pairing draw decides which opponents meet in the two opening duels. If the score is level at 1–1, the two opening-duel winners meet in a deciding fight. The company whose fighter wins that duel advances.</p></div>
        <div className="fact-card"><div className="fact"><strong>08</strong><span>COMPANIES</span></div><div className="fact"><strong>16</strong><span>COMPETITORS</span></div><div className="fact"><strong>02</strong><span>DEFEATS TO ELIMINATION</span></div></div>
      </section>
      <section className="home-actions">
        <button className="action-card" onClick={() => setView("bracket")}><Swords/><span><b>View the draw</b><small>{hasDraw ? "See the published matches" : "The first draw has not yet been made"}</small></span><ChevronRight/></button>
        <button className="action-card" onClick={() => setView("houses")}><Shield/><span><b>Meet the companies</b><small>Names and the individual arms of all sixteen fighters</small></span><ChevronRight/></button>
      </section>
    </main>}

    {view === "houses" && <main className="page-wrap">
      <PageHeading icon={<Shield/>} kicker="THE COMPANIES" title="Houses entered" text="Each company fields two fighters. Each fighter bears an individual coat of arms."/>
      <div className="house-grid">{teams.map((team, index) => <HouseCard key={team.id} team={team} index={index}/>)}</div>
    </main>}

    {view === "rules" && <main className="page-wrap rules-page">
      <PageHeading icon={<ScrollText/>} kicker="THE TOURNAMENT CHARTER" title="The Laws of the Arena" text="Let every Company and champion heed these articles, by which each contest shall be governed."/>
      <section className="law-list">
        <article className="law-article">
          <div className="law-number">I</div>
          <div className="law-content">
            <h2>The Making of a Company</h2>
            <p>Two fighters shall join their strength and enter the tournament as one Company. Whether they hail from the same House or from different Houses matters not; once entered, they shall stand together beneath the banner of their Company, sharing both victory and defeat.</p>
            <p className="law-mechanics">(A Company is a team of two fighters. Its members do not need to belong to the same House.)</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">II</div>
          <div className="law-content">
            <h2>The Drawing of Opponents</h2>
            <p>When two Companies are called to the arena, the names of their champions shall be drawn by lot. Thus shall the adversaries of the first encounter be determined, without favour to either house.</p>
            <p className="law-mechanics">(The two individual pairings are selected randomly before the encounter and remain unchanged throughout it.)</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">III</div>
          <div className="law-content">
            <h2>The Measure of a Victory</h2>
            <p>Let no herald proclaim a victor whilst both champions remain standing. The first whose strength is wholly spent shall be declared defeated, and his adversary shall receive the honour of victory. Such a defeat shall carry no stain of dishonour upon the fallen.</p>
            <p className="law-mechanics">(The first fighter whose life bar reaches 0% loses the duel. The opponent is declared the winner.)</p>
            <p>Should the two Companies each claim one victory, their surviving champions shall return to the field. This final contest shall settle which house may proceed.</p>
            <p className="law-mechanics">(The first two duels produce a score of either 2–0 or 1–1. In the latter case, their two winners face one another in a deciding duel. Its victor secures advancement for their Company, 2–1.)</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">IV</div>
          <div className="law-content">
            <h2>When the Lists Are Stayed</h2>
            <p>Should the contest be halted before either champion is brought to the end of his strength, let no victory be claimed and no shame be laid upon either fighter. The Marshal shall call a pause, that the cause may be examined and all faulty equipment made sound: a damaged blade replaced, a loosened strap secured, armour adjusted, and every other necessary repair attended. When both champions are ready, the same duel shall resume, and the matter shall remain undecided until one fighter is brought to defeat.</p>
            <p className="law-mechanics">(If the duel stops in game before either life bar reaches 0%, no result is recorded. Treat the interruption as an equipment or setup issue: inspect, repair or adjust what is needed, then resume the same duel. The duel ends only when one fighter's life bar reaches 0%.)</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">V</div>
          <div className="law-content">
            <h2>The Price of Defeat</h2>
            <p>Fortune may turn against even the worthiest of houses. A Company overcome in the upper course shall not yet abandon its hopes, but descend to the lower course, where one final opportunity for glory remains. Yet should defeat find it there once more, its banner shall be withdrawn and its tournament ended.</p>
            <p className="law-mechanics">(The tournament follows double elimination. A first loss sends a Company from the Winners Bracket to the Losers Bracket. A second loss eliminates it.)</p>
          </div>
        </article>

        <article className="law-article">
          <div className="law-number">VI</div>
          <div className="law-content">
            <h2>The Last Claim to Glory</h2>
            <p>The Company that survives the Winners Bracket shall reach the final encounter without having suffered defeat. Its opposing house shall arrive from the Losers Bracket, carrying one defeat already upon its record.</p>
            <p>Should the latter prevail in the first final encounter, the contest shall be summoned anew. Neither house shall then possess an advantage of remaining undefeated, and the final meeting shall decide the champion beyond dispute.</p>
            <p className="law-mechanics">(If the Winners Bracket finalist wins the first Grand Final, it becomes champion. If the Losers Bracket finalist wins, a second Grand Final is played. Both Companies then have one defeat, and the winner of the second encounter is crowned champion.)</p>
          </div>
        </article>
      </section>
      <div className="rules-closing">
        <span/>
        <p>Thus are the laws proclaimed. Let each champion enter the lists in honour.</p>
        <span/>
      </div>
    </main>}

    {view === "bracket" && <main className="page-wrap bracket-page">
      <PageHeading icon={<Swords/>} kicker="THE COURSE OF THE TOURNAMENT" title="The draw" text="Eight companies are paired by random draw. Each encounter has two randomly assigned individual pairings. If each company wins one duel, the two duel winners meet in a deciding fight. One team defeat sends a company to the lower bracket; a second team defeat eliminates it."/>
      {!hasDraw ? <div className="empty-draw"><Shuffle size={32}/><h3>The lists await their draw</h3><p>The steward must enter eight companies and sixteen fighter names before the first pairings can be drawn. Coats of arms may be added later.</p><button className="primary-button" onClick={() => setAdminOpen(true)}>Open steward's office <ChevronRight size={16}/></button></div> : <>
        {championId && <div className="champion-banner"><Trophy/><div><small>CHAMPION OF THE SILVER BELT</small><strong>{teamById(championId)?.name}</strong></div></div>}
        <Bracket state={state} teamById={teamById}/>
      </>}
    </main>}

    {pinOpen && <PinGate pin={pin} setPin={value => setPin(value.replace(/[^0-9]/g, "").slice(0, 4))} error={pinError} loading={pinLoading} onSubmit={unlockStewardOffice} onClose={() => { setPinOpen(false); setPin(""); setPinError(""); }}/>}
    {adminOpen && adminUnlocked && <AdminPanel teams={teams} state={state} hasDraw={hasDraw} remoteReady={remoteReady} realtimeStatus={realtimeStatus} onClose={lockStewardOffice} onUpdate={updateTeam} onUpdatePlayer={updatePlayer} onAdd={addTeam} onRemove={removeTeam} onUpload={uploadCrest} onDraw={publishDraw} onReset={resetTournament} onResetAll={resetAll} onRecordBout={recordBoutWinner} teamById={teamById}/>}
    <footer><div className="footer-rule"/><span>THE SILVER BELT TOURNAMENT</span><small>A tournament record in a historical manner · c. 1400</small></footer>
  </div>;
}

function PinGate({ pin, setPin, error, loading, onSubmit, onClose }) {
  return <div className="pin-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="pin-panel" onSubmit={onSubmit}>
      <button className="pin-close" type="button" onClick={onClose} aria-label="Close">×</button>
      <div className="pin-emblem"><Shield size={31} strokeWidth={1.2}/></div>
      <span className="section-kicker">RESTRICTED ACCESS</span>
      <h2>The Steward's Office</h2>
      <p>Enter the four-digit steward's seal to continue.</p>
      <label className="pin-input-label" htmlFor="steward-pin">FOUR-DIGIT PIN</label>
      <input id="steward-pin" className="pin-input" type="password" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="one-time-code" autoFocus value={pin} onChange={event => setPin(event.target.value)} placeholder="••••" aria-describedby={error ? "pin-error" : undefined}/>
      {error && <div className="pin-error" id="pin-error">{error}</div>}
      <button className="primary-button pin-submit" type="submit" disabled={loading || pin.length !== 4}>{loading ? "Checking..." : "Unlock the office"} <ChevronRight size={15}/></button>
      <div className="pin-footnote">The lists remain open to all visitors.</div>
    </form>
  </div>;
}

function PageHeading({ icon, kicker, title, text }) {
  return <div className="page-heading"><div className="heading-icon">{icon}</div><div><span className="section-kicker">{kicker}</span><h1>{title}</h1><p>{text}</p></div></div>;
}

function FighterPortrait({ player, compact = false }) {
  return <div className={compact ? "fighter-portrait compact" : "fighter-portrait"}>
    <div className="fighter-crest">
      {player?.crest ? <img src={player.crest} alt={(player.name || "Fighter") + " coat of arms"}/> : <Shield size={compact ? 14 : 31} strokeWidth={1}/>}
    </div>
    <span>{player?.name || "Unnamed fighter"}</span>
  </div>;
}

function HouseCard({ team, index }) {
  return <article className="house-card">
    <div className="house-number">COMPANY {String(index + 1).padStart(2, "0")}</div>
    <h3>{team.name || "Unnamed company"}</h3>
    <div className="house-rule"/>
    <div className="house-fighters">{team.players.map((player, fighterIndex) => <FighterPortrait key={fighterIndex} player={player}/>)}</div>
  </article>;
}

function Bracket({ state, teamById }) {
  const winnerSlots = [
    [{ id: "W1-0", row: 1 }, { id: "W1-1", row: 3 }, { id: "W1-2", row: 5 }, { id: "W1-3", row: 7 }],
    [{ id: "W2-0", row: 2 }, { id: "W2-1", row: 6 }],
    [{ id: "W3-0", row: 4 }, { kind: "note", row: 5, message: "Losing company drops to the Losers Bracket Final" }],
    [{ id: "GF1-0", row: 4 }, ...(getMatchPair(state, "GF2-0").every(Boolean) ? [{ id: "GF2-0", row: 5 }] : [])]
  ];
  const loserSlots = [
    [{ id: "L1-0", row: 2 }, { id: "L1-1", row: 4 }],
    [{ id: "L2-0", row: 2 }, { id: "L2-1", row: 4 }],
    [{ id: "L3-0", row: 3 }],
    [{ id: "L4-0", row: 3 }, { kind: "note", row: 4 }]
  ];
  return <div className="bracket-board">
    <BracketLane
      className="winner-lane"
      label="WINNERS BRACKET"
      description="Victory advances a company through the upper course."
      headings={["WB QUARTER-FINALS", "WB SEMI-FINALS", "WB FINAL", "GRAND FINAL"]}
      slots={winnerSlots}
      wireType="winners"
      state={state}
      teamById={teamById}
    />
    <BracketLane
      className="loser-lane"
      label="LOSERS BRACKET"
      description="A first defeat drops a company here. A second defeat ends its tournament."
      headings={["LB R1 · DROP-IN", "LB R2 · DROP-IN", "LB R3 · CONSOLATION", "LB FINAL · GRAND FINAL PATH"]}
      slots={loserSlots}
      wireType="losers"
      state={state}
      teamById={teamById}
    />
    <div className="bracket-key"><span className="key-line"/><span>Advancement</span><span className="key-line dashed"/><span>Entry to the grand final</span></div>
    <aside className="bracket-note"><ScrollText/><div><b>Order of combat</b><p>Victors advance in the upper course. The first defeat sends a company to the lower course, where it may continue. A second defeat eliminates it. If the lower-course champion wins the first grand final, a deciding final is held because both finalists then have one defeat.</p></div></aside>
  </div>;
}

function BracketLane({ className, label, description, headings, slots, wireType, state, teamById }) {
  const paths = wireType === "winners"
    ? [
      "M364 50 H371 V166 H378", "M364 282 H371 V166 H378",
      "M364 514 H371 V630 H378", "M364 746 H371 V630 H378",
      "M742 166 H749 V398 H756", "M742 630 H749 V398 H756",
      "M1120 398 H1134"
    ]
    : [
      "M364 166 H378", "M364 398 H378",
      "M742 166 H749 V282 H756", "M742 398 H749 V282 H756",
      "M1120 282 H1134"
    ];
  return <section className={"bracket-lane " + className}>
    <div className="lane-heading"><span className="lane-ornament">{wireType === "winners" ? "✦" : "✥"}</span><div><h2>{label}</h2><p>{description}</p></div></div>
    <div className="bracket-scroll">
      <div className="bracket-canvas">
        <div className="stage-headings">{headings.map((heading, index) => <div key={index}>{heading}</div>)}</div>
        <div className="bracket-columns">
          <svg className="bracket-wires" viewBox={wireType === "winners" ? "0 0 1500 796" : "0 0 1500 448.8"} preserveAspectRatio="none" aria-hidden="true">
            {paths.map((path, index) => <path key={index} d={path} className={(wireType === "winners" && index === 6) ? "wire wire-final" : "wire"}/>)}
          </svg>
          {slots.map((stageSlots, stageIndex) => <div className="bracket-stage" key={stageIndex}>
            <div className="stage-track">
              {Array.from({ length: wireType === "winners" ? 7 : 4 }, (_, rowIndex) => {
                const slot = stageSlots.find(item => item.row === rowIndex + 1);
                if (!slot) return <div className="stage-empty" key={rowIndex} style={{ gridRow: rowIndex + 1 }}/>;
                if (slot.kind === "note") return <div className="grand-final-feed" key={rowIndex} style={{ gridRow: rowIndex + 1 }}><ArrowUpRight size={16}/><span>{slot.message || "Lower bracket winner advances to the grand final"}</span></div>;
                const pair = getMatchPair(state, slot.id);
                const winner = getMatchWinner(state, slot.id);
                const loser = getMatchLoser(state, slot.id);
                return <BracketMatch key={slot.id} id={slot.id} pair={pair} winner={winner} loser={loser} record={state.bouts?.[slot.id] || {}} state={state} teamById={teamById} style={{ gridRow: rowIndex + 1 }}/>;
              })}
            </div>
          </div>)}
        </div>
      </div>
    </div>
  </section>;
}

function fighterFor(teamById, teamId, playerIndex) {
  return teamById(teamId)?.players?.[playerIndex] || { name: "Fighter", crest: "" };
}

function BracketBout({ label, contestants, result, teamById }) {
  if (!contestants || contestants.length !== 2 || !contestants.every(Boolean)) return null;
  const winningTeam = result ? teamById(result.teamId) : null;
  const winningFighter = result
    ? fighterFor(teamById, result.teamId, result.playerIndex)
    : null;

  return <div className={"bracket-bout" + (result ? " recorded" : "")}>
    <div className="bracket-bout-heading">
      <strong>{label}</strong>
      <span>{result ? "VICTORY · " + (winningFighter?.name || winningTeam?.name || "Winner") : "AWAITING RESULT"}</span>
    </div>
    <div className="bracket-bout-sides">
      {contestants.map((contestant, index) => {
        const team = teamById(contestant.teamId);
        const fighter = fighterFor(teamById, contestant.teamId, contestant.playerIndex);
        const isWinner = Boolean(result
          && result.teamId === contestant.teamId
          && result.playerIndex === contestant.playerIndex);
        const isLoser = Boolean(result && !isWinner);
        return <React.Fragment key={contestant.teamId + "-" + contestant.playerIndex}>
          <div className={"bracket-bout-side" + (isWinner ? " victor" : "") + (isLoser ? " defeated" : "")}>
            <span className="bracket-bout-crest">
              {fighter.crest ? <img src={fighter.crest} alt=""/> : <Shield size={12}/>}
            </span>
            <span className="bracket-bout-identity">
              <strong>{fighter.name || "Unnamed fighter"}</strong>
              <small>{team?.name || "Company"}</small>
            </span>
            {isWinner && <span className="bracket-bout-mark">WON</span>}
            {isLoser && <span className="bracket-bout-mark lost">LOST</span>}
          </div>
          {index === 0 && <span className="bracket-bout-versus">VS</span>}
        </React.Fragment>;
      })}
    </div>
  </div>;
}

function matchStatus(pair, record, winner, teamById) {
  if (!pair.every(Boolean)) return "AWAITING PAIRING";
  const first = record.first;
  const second = record.second;
  const sameWinner = first && second && first.teamId === second.teamId;
  const split = first && second && first.teamId !== second.teamId;
  if (winner) {
    return sameWinner
      ? (teamById(winner)?.name || "Company") + " ADVANCES · 2–0"
      : (teamById(winner)?.name || "Company") + " ADVANCES · 2–1";
  }
  if (split) return "LEVEL AT 1–1 · DECIDING DUEL";
  if (first || second) return "ONE OF TWO DUELS RECORDED";
  return "TWO INDIVIDUAL DUELS";
}

function BracketMatch({ id, pair, winner, loser, record, state, teamById, style }) {
  const hasPair = pair.every(Boolean);
  const pairings = hasPair
    ? getDuelPairings(state, id, pair)
    : { first: [], second: [] };
  const split = Boolean(record.first && record.second && record.first.teamId !== record.second.teamId);
  const sameWinner = Boolean(record.first && record.second && record.first.teamId === record.second.teamId);
  return <article className="match-card" style={style}>
    <div className="match-label">{MATCH_LABELS[id]}</div>
    {hasPair && <>
      <BracketBout label="DUEL I" contestants={pairings.first} result={record.first} teamById={teamById}/>
      <BracketBout label="DUEL II" contestants={pairings.second} result={record.second} teamById={teamById}/>
      {split
        ? <BracketBout label="DECIDING DUEL · WINNERS MEET" contestants={[record.first, record.second]} result={record.decider} teamById={teamById}/>
        : <div className={"bracket-decider-note" + (sameWinner ? " not-needed" : "")}>
            {sameWinner
              ? "NO DECIDER · " + (teamById(record.first.teamId)?.name || "Company") + " WON BOTH DUELS"
              : "DECIDER ONLY IF THE SCORE IS 1–1"}
          </div>}
      <div className="match-status">{matchStatus(pair, record, winner, teamById)}</div>
    </>}
    {!hasPair && <div className="match-status">AWAITING PRECEDING RESULTS</div>}
  </article>;
}


function BoutChoice({ matchId, duelKey, contestant, teamById, selected, onRecord }) {
  const team = teamById(contestant.teamId);
  const fighter = fighterFor(teamById, contestant.teamId, contestant.playerIndex);
  return <button
    type="button"
    className={"bout-choice" + (selected ? " selected" : "")}
    onClick={() => onRecord(matchId, duelKey, contestant.teamId, contestant.playerIndex)}
  >
    <span className="bout-choice-crest">{fighter.crest ? <img src={fighter.crest} alt=""/> : <Shield size={15}/>}</span>
    <span><strong>{fighter.name || "Unnamed fighter"}</strong><small>{team?.name || "Company"}</small></span>
    {selected && <Flag size={14}/>}
  </button>;
}

function BoutResultEditor({ state, matchId, pair, record, teamById, onRecord }) {
  const pairings = getDuelPairings(state, matchId, pair);
  const split = record.first && record.second && record.first.teamId !== record.second.teamId;
  const sameWinner = record.first && record.second && record.first.teamId === record.second.teamId;

  const duel = (label, key, contestants) => <div className="bout-result">
    <span className="bout-number">{label}</span>
    <div className="bout-choices">
      {contestants.map(contestant => <BoutChoice
        key={contestant.teamId + "-" + contestant.playerIndex}
        matchId={matchId}
        duelKey={key}
        contestant={contestant}
        teamById={teamById}
        selected={record[key]?.teamId === contestant.teamId && record[key]?.playerIndex === contestant.playerIndex}
        onRecord={onRecord}
      />)}
    </div>
  </div>;

  const decidingContestants = split ? [record.first, record.second] : [];
  return <div className="bout-editor">
    {duel("DUEL I · RANDOM PAIRING", "first", pairings.first)}
    {duel("DUEL II · RANDOM PAIRING", "second", pairings.second)}
    {sameWinner && <div className="bout-outcome"><Flag size={13}/> Both opening duels won. {teamById(record.first.teamId)?.name} advances 2–0.</div>}
    {split && <>
      <div className="deciding-divider"><span>THE DECIDING DUEL</span></div>
      {duel("WINNERS OF DUELS I & II", "decider", decidingContestants)}
      {record.decider && <div className="bout-outcome"><Flag size={13}/> {teamById(record.decider.teamId)?.name} advances 2–1.</div>}
    </>}
  </div>;
}

function AdminPanel({ teams, state, hasDraw, remoteReady, realtimeStatus, onClose, onUpdate, onUpdatePlayer, onAdd, onRemove, onUpload, onDraw, onReset, onResetAll, onRecordBout, teamById }) {
  return <div className="drawer-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <aside className="admin-drawer">
      <div className="drawer-head"><div><span className="section-kicker">PRIVATE ADMINISTRATION</span><h2>Steward's office</h2></div><button className="close-button" onClick={onClose} aria-label="Close"><X/></button></div>
      <p className="drawer-intro">Register eight companies and their two fighters. Coats of arms are optional. Changes are shared with everyone when the live database is connected.</p>
      <div className={"shared-sync-message " + (remoteReady ? "connected" : "disconnected")}>
        <span className="sync-dot"/>
        {remoteReady
          ? realtimeStatus === "save-error" ? "The latest change could not be saved. Check the connection before closing." : "Shared tournament storage is connected. Saved changes appear for all visitors."
          : "Shared storage is not configured yet. Finish the Supabase setup before entering real tournament data."}
      </div>
      <div className="team-count"><strong>{teams.length} / 8</strong><span>COMPANIES ENTERED · {teams.length * 2} FIGHTERS</span></div>
      <div className="admin-team-list">{teams.map((team, index) => <div className="admin-team" key={team.id}>
        <div className="admin-team-title"><b>Company {index + 1}</b>{!hasDraw && remoteReady && <button className="icon-button danger" onClick={() => onRemove(team.id)} aria-label="Remove company"><Trash2 size={15}/></button>}</div>
        <label className="company-name-label">Company name<input disabled={hasDraw || !remoteReady} value={team.name} onChange={event => onUpdate(team.id,{name:event.target.value})} placeholder="Name of house or company"/></label>
        <div className="fighter-edit-grid">{team.players.map((player, fighterIndex) => <section className="fighter-edit" key={fighterIndex}>
          <div className="fighter-edit-title"><span>FIGHTER {fighterIndex + 1}</span><small>RANDOM PAIRING</small></div>
          <div className="fighter-portrait-stage">
            {player.crest
              ? <img className="fighter-portrait-image" src={player.crest} alt={player.name ? player.name + " coat of arms" : "Fighter coat of arms"}/>
              : <div className="fighter-portrait-empty"><Shield size={34} strokeWidth={1}/><span>NO ARMS UPLOADED</span></div>}
          </div>
          <label className="fighter-name-field"><span>FIGHTER'S NAME</span><input disabled={hasDraw || !remoteReady} value={player.name} onChange={event => onUpdatePlayer(team.id,fighterIndex,{name:event.target.value})} placeholder={fighterIndex === 0 ? "First fighter's name" : "Second fighter's name"}/></label>
          <label className={"fighter-upload-button" + (player.crest ? " has-image" : "") + (hasDraw || !remoteReady ? " is-disabled" : "")}>
            <Upload size={14}/><span>{player.crest ? "Change coat of arms" : "Choose coat of arms"}</span>
            <input disabled={hasDraw || !remoteReady} type="file" accept="image/png,image/jpeg,image/webp" onChange={event => onUpload(team.id,fighterIndex,event.target.files?.[0])}/>
          </label>
        </section>)}</div>
      </div>)}</div>
      {!hasDraw && remoteReady && teams.length < 8 && <button className="add-team" onClick={onAdd}><Plus size={16}/> Add a company</button>}
      <div className="drawer-actions">
        <button className="primary-button full" disabled={teams.length !== 8 || !remoteReady} onClick={onDraw}><Shuffle size={16}/> {hasDraw ? "Redraw teams & fighter pairings" : "Draw teams & fighter pairings"}</button>
        {hasDraw && remoteReady && <button className="secondary-button full" onClick={onReset}>Clear draw, retain registrations</button>}
        <button className="text-danger" disabled={!remoteReady} onClick={onResetAll}>Clear all tournament entries</button>
      </div>
      {hasDraw && <section className="result-entry">
        <div className="bracket-title"><span>✦</span><div><b>RECORD INDIVIDUAL DUELS</b><small>Record both fighter bouts. If the result is 1–1, the two bout winners meet in a deciding duel.</small></div></div>
        {SECTIONS.map(section => section.matches.map(matchId => {
          if (matchId === "GF2-0" && !getMatchPair(state, matchId).every(Boolean)) return null;
          const pair = getMatchPair(state, matchId);
          return <div className="result-row" key={matchId}>
            <strong>{MATCH_LABELS[matchId]}</strong>
            {pair.every(Boolean)
              ? <BoutResultEditor state={state} matchId={matchId} pair={pair} record={state.bouts?.[matchId] || {}} teamById={teamById} onRecord={onRecordBout}/>
              : <small>Awaiting preceding match results</small>}
          </div>;
        }))}
      </section>}
      <p className="local-warning">Only your Steward session can write to the tournament. Everyone else can view the same bracket and results; updates are delivered live while the page is open.</p>
    </aside>
  </div>;
}

export default App;
