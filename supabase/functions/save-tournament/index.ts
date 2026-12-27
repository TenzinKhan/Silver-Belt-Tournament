import { createClient } from "npm:@supabase/supabase-js@2.49.1";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-tournament-backend-token",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders });
}

function validateState(state: any): boolean {
  if (!state || typeof state !== "object" || Array.isArray(state)) return false;
  if (!Array.isArray(state.teams) || state.teams.length > 8) return false;
  if (state.drawOrder !== null && (!Array.isArray(state.drawOrder) || state.drawOrder.length !== 8)) return false;
  if (!state.bouts || typeof state.bouts !== "object" || Array.isArray(state.bouts)) return false;
  return state.teams.every((team: any) =>
    team &&
    typeof team.id === "string" &&
    typeof team.name === "string" &&
    Array.isArray(team.players) &&
    team.players.length === 2 &&
    team.players.every((player: any) =>
      player &&
      typeof player.name === "string" &&
      typeof player.crest === "string"
    )
  );
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
  if (!supabaseUrl || !serviceRoleKey) {
    return json({ error: "Tournament write service is not configured." }, 503);
  }

  const backendToken = req.headers.get("x-tournament-backend-token") || "";
  if (!backendToken) return json({ error: "Unauthorized." }, 401);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body." }, 400);
  }
  if (!validateState(body?.state)) return json({ error: "Invalid tournament state." }, 400);

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data: revision, error } = await admin.rpc("save_shared_tournament", {
    p_token: backendToken,
    p_state: body.state
  });

  if (error) {
    if (error.code === "42501") return json({ error: "Unauthorized." }, 401);
    if (error.code === "22023") return json({ error: "Invalid tournament state." }, 400);
    return json({ error: "Could not save tournament state." }, 500);
  }

  return json({ saved: true, revision: Number(revision), updatedAt: new Date().toISOString() });
});