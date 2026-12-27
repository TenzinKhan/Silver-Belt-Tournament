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
- Only a valid Steward session can write tournament data. Public Supabase access is read-only under Row Level Security.
- The Steward PIN is verified server-side by `/api/steward`; the signed session cookie is shared with the tournament write API.

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** in Supabase.
3. Copy and run the complete SQL file `supabase/migrations/0001_shared_tournament.sql` from this repository.
4. In Supabase Project Settings, copy the Project URL, the anon/publishable key, and the service_role/secret key.
5. In Vercel → Project → Settings → Environment Variables, add the following for **Production**:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Supabase Project URL |
| `SUPABASE_ANON_KEY` | Supabase anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service_role/secret key |

Keep `SUPABASE_SERVICE_ROLE_KEY` marked Secret. Never add it to a `VITE_...` variable or browser code.

The existing Vercel variables `STEWARD_PIN` and `STEWARD_SESSION_SECRET` must remain configured. After adding the Supabase variables, redeploy the Production deployment. The site should show a green **LIVE** indicator when its Realtime subscription is connected.

## Development

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev
```

The Vercel API routes require the Vercel development environment and the same environment variables to run locally.

## Architecture

- React + Vite frontend
- Supabase Postgres stores the single shared tournament state and a lightweight revision row
- Supabase Realtime sends revision changes to all open browsers
- Vercel serverless API reads the shared state and accepts writes only with the Steward's signed session cookie
- Public browser clients receive only the Supabase anon/publishable key; RLS grants read-only access
- Coat-of-arms images are compressed in the browser and included in the shared tournament state
