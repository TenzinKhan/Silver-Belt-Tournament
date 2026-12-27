# Silver Belt Tournament

A historically styled 2v2 double-elimination tournament website.

## Current prototype

- Restrained late-medieval visual direction, natural materials, parchment and muted colours.
- Eight team entries, each with two competitor names and a coat-of-arms image.
- Randomised first-round draw for four opening matches.
- Double-elimination progression through an upper and lower bracket.
- Match winner entry and a grand-final reset when the lower-bracket finalist wins the first final.
- Browser-local prototype storage.

## Development

Requirements: Node.js 20 or later.

```bash
npm install
npm run dev
```

## Important prototype limitations

This is an early frontend prototype. Data is saved only in the browser's local storage. The steward panel is not authenticated, and tournament changes do not synchronise between devices. The secure shared database, administrator sign-in, production image storage and hosting configuration are planned next. Do not enter private information until those features are implemented.

## Planned production architecture

- React + Vite frontend
- Supabase database and object storage
- Supabase Auth for administrator access
- Server-side validation of tournament state transitions
- Vercel deployment
