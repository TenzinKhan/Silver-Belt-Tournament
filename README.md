# Silver Belt Tournament

A historically styled 2v2 double-elimination tournament website.

## Tournament rules

Each bracket match is a team encounter between two companies, each fielding two fighters:

1. Duel I: Fighter 1 from each company faces the opposing Fighter 1.
2. Duel II: Fighter 2 from each company faces the opposing Fighter 2.
3. If one company wins both duels, it advances 2–0.
4. If the duels are split 1–1, the two individual duel winners face each other in a deciding duel. The deciding duel winner's company advances 2–1.

A company that loses a bracket match drops from the winners bracket into the losers bracket. A second team-match defeat eliminates it. The final uses a bracket reset if the lower-bracket finalist wins the first grand final.

## Current prototype

- Restrained late-medieval visual direction, natural materials, parchment and muted colours.
- Eight team entries, each with two named fighters.
- Optional individual coat-of-arms images for each fighter; missing images use a neutral shield placeholder.
- Randomised first-round draw for four opening team encounters.
- Horizontal winners and losers bracket diagram with progression connectors.
- Match result entry by individual fighter duel, including the deciding duel where required.
- Browser-local prototype storage.

## Development

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev
```

## Steward PIN configuration

The Steward's Office uses a server-side PIN check in the Vercel function at `/api/steward`. The PIN is not included in the public frontend source.

Add these Production environment variables in Vercel:

- `STEWARD_PIN`: the four-digit steward PIN.
- `STEWARD_SESSION_SECRET`: a long, random signing secret used for six-hour HTTP-only sessions.

Redeploy after adding or changing environment variables. Closing the Steward's Office clears the session cookie.

## Important prototype limitations

This is an early frontend prototype. Data is saved only in the browser's local storage. The steward panel is not authenticated, and tournament changes do not synchronise between devices. The secure shared database, administrator sign-in, production image storage and hosting configuration are planned next. Do not enter private information until those features are implemented.

## Planned production architecture

- React + Vite frontend
- Supabase database and object storage
- Supabase Auth for administrator access
- Server-side validation of tournament state transitions
- Vercel deployment
