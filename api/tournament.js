import { createClient } from "@supabase/supabase-js";
import { isStewardAuthenticated } from "../lib/steward-auth.js";

const STATE_ID = "00000000-0000-4000-8000-000000000001";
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
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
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
      .eq("id", STATE_ID)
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

  const body = readBody(req);
  if (!validateState(body.state)) {
    return res.status(400).json({ error: "The supplied tournament data is invalid." });
  }

  const updatedAt = new Date().toISOString();
  const { error: saveError } = await supabase
    .from("tournament_state")
    .upsert({ id: STATE_ID, state: body.state, updated_at: updatedAt }, { onConflict: "id" });

  if (saveError) {
    return res.status(500).json({ error: "Could not save the tournament state." });
  }

  const { data: revisionRow, error: revisionReadError } = await supabase
    .from("tournament_revision")
    .select("revision")
    .eq("id", STATE_ID)
    .maybeSingle();

  if (revisionReadError) {
    return res.status(500).json({ error: "Tournament saved, but the live update could not be signalled." });
  }

  const nextRevision = Number(revisionRow?.revision || 0) + 1;
  const { error: revisionWriteError } = await supabase
    .from("tournament_revision")
    .upsert({ id: STATE_ID, revision: nextRevision, updated_at: updatedAt }, { onConflict: "id" });

  if (revisionWriteError) {
    return res.status(500).json({ error: "Tournament saved, but the live update could not be signalled." });
  }

  return res.status(200).json({ saved: true, revision: nextRevision, updatedAt });
}
