import { createClient } from "@supabase/supabase-js";
import { isStewardAuthenticated } from "../lib/steward-auth.js";

const EMPTY_STATE = {
  teams: [],
  drawPublished: false,
  drawOrder: null,
  bouts: {},
  champion: null,
  drawId: null
};

function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return {};
}

function validateState(state) {
  if (!state || typeof state !== "object" || Array.isArray(state)) return false;
  if (!Array.isArray(state.teams) || state.teams.length > 8) return false;
  if (state.drawOrder !== null && (!Array.isArray(state.drawOrder) || state.drawOrder.length !== 8)) return false;
  if (!state.bouts || typeof state.bouts !== "object" || Array.isArray(state.bouts)) return false;
  return state.teams.every(team =>
    team &&
    typeof team.id === "string" &&
    typeof team.name === "string" &&
    Array.isArray(team.players) &&
    team.players.length === 2 &&
    team.players.every(player =>
      player &&
      typeof player.name === "string" &&
      typeof player.crest === "string"
    )
  );
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, private");
  res.setHeader("Vary", "Cookie");

  const supabase = getSupabase();
  if (!supabase) {
    return res.status(503).json({
      configured: false,
      error: "Shared tournament storage is not configured in Vercel yet."
    });
  }

  if (req.method === "GET") {
    const { data, error } = await supabase
      .from("tournament_state")
      .select("state, updated_at")
      .eq("id", "00000000-0000-4000-8000-000000000001")
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: "Could not load the tournament state." });
    }
    return res.status(200).json({
      state: data?.state || EMPTY_STATE,
      updatedAt: data?.updated_at || null
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  if (!isStewardAuthenticated(req)) {
    return res.status(401).json({ error: "Only the steward may change tournament data." });
  }

  const backendToken = process.env.TOURNAMENT_BACKEND_TOKEN;
  if (!backendToken) {
    return res.status(503).json({ error: "The tournament write service is not configured." });
  }

  const body = readBody(req);
  if (!validateState(body.state)) {
    return res.status(400).json({ error: "The supplied tournament data is invalid." });
  }

  let response;
  try {
    response = await fetch(`${process.env.SUPABASE_URL}/functions/v1/save-tournament`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": process.env.SUPABASE_ANON_KEY,
        "x-tournament-backend-token": backendToken
      },
      body: JSON.stringify({ state: body.state })
    });
  } catch {
    return res.status(502).json({ error: "Could not reach the tournament write service." });
  }

  let result = {};
  try { result = await response.json(); } catch {}
  if (!response.ok) {
    return res.status(response.status === 401 ? 401 : 502).json({
      error: response.status === 401
        ? "The tournament write service rejected the request."
        : "Could not save the tournament state."
    });
  }

  return res.status(200).json(result);
}
