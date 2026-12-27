# Silver Belt Tournament

A historically styled 2v2 double-elimination tournament website.

## Tournament rules

Each bracket match is a team encounter between two companies, each fielding two fighters:

1. Duel I: Fighter 1 from each company faces the opposing Fighter 1.
2. Duel II: Fighter 2 from each company faces the opposing Fighter 2.
3. If one company wins both duels, it advances 2–0.
4. If the duels are split 1–1, the two individual duel winners face each other in a deciding duel. The deciding duel winner's company advances 2–1.

A company that loses a bracket match drops from the winners bracket into the losers bracket. A second team-match defeat eliminates it. The final uses a bracket reset if the lower-bracket finalist wins the first grand final.

## Shared tournament and live updates

The tournament has one shared public state:

- Everyone can view the same teams, fighters, coats of arms, draw, bracket and results.
- Visitors do not need an account.
- The bracket subscribes to Supabase Realtime and refreshes itself when the Steward records a change. Visitors do not need to reload the page.
- Public Supabase access is read-only under Row Level Security.
- Only a valid Steward session can write tournament data. The Steward PIN is verified server-side by `/api/steward`; the signed session cookie is also checked by `/api/tournament`.

## Supabase and Vercel configuration

The production project is configured with these components:

1. `supabase/migrations/0001_shared_tournament.sql` creates the shared state and revision tables, enables read-only public access, and enables Realtime on the revision table.
2. `supabase/migrations/0002_secure_shared_writes.sql` creates a private credential-hash record and a restricted database function used by the write service.
3. `supabase/migrations/0003_least_privilege_server_writes.sql` removes direct write privileges from the Supabase service role on the public state tables; writes go through the restricted function only.
4. `supabase/functions/save-tournament/index.ts` is the server-side write service. It uses Supabase's server-side service-role key from the Edge Function runtime. That key is never sent to Vercel or the browser.
5. `/api/tournament` checks the Steward's signed session, then relays accepted writes to the Supabase Edge Function using a separate server-only credential.

The following environment variables are set on the Vercel Production environment:

| Variable | Purpose | Visibility |
|---|---|---|
| `SUPABASE_URL` | Supabase project URL | Plain configuration |
| `SUPABASE_ANON_KEY` | Supabase publishable key for read-only access | Public key |
| `TOURNAMENT_BACKEND_TOKEN` | Server-to-server credential for the write service | Secret |
| `STEWARD_PIN` | Steward PIN | Secret |
| `STEWARD_SESSION_SECRET` | Signing secret for the Steward session cookie | Secret |

Never place a service-role or secret API key in browser code or a `VITE_...` variable. The Supabase Edge Function reads the service-role key from its own protected runtime.

After changing Production environment variables, redeploy the Production deployment. The site should show a green **LIVE** indicator when its Realtime subscription is connected.

## Development

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev
```

The Vercel API routes require the Vercel development environment and the same environment variables to run locally. Local writes also require a matching `TOURNAMENT_BACKEND_TOKEN` whose SHA-256 hash is stored in the private Supabase configuration table.

## Architecture

- React + Vite frontend
- Supabase Postgres stores the single shared tournament state and a lightweight revision row
- Supabase Realtime sends revision changes to all open browsers
- Vercel serverless API reads the shared state with the publishable key and accepts writes only with the Steward's signed session cookie
- A Supabase Edge Function performs writes after checking a separate server-to-server credential against a hash in a private schema
- Supabase service-role credentials remain inside the Supabase Edge Function runtime
- Coat-of-arms images are compressed in the browser and included in the shared tournament state
