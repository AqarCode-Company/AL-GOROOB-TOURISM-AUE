# Al Goroob Tourism LLC

Bilingual (EN/AR) travel agency site for Al Goroob Tourism LLC in Sharjah, plus an
inquiry-management admin console at `/admin`.

## Stack

- Frontend: React 19 + TypeScript, built with Vite 8, styled with Tailwind CSS 4.
- Backend: Express (`server/`), serving three live-data endpoints and, in
  production, the built SPA.
- Data and auth: Firebase — Firestore for all records, Google sign-in for staff.

## Layout

```
server/index.ts          Express API + static hosting of dist/ in production
src/                     React app
  components/public/     Public marketing site and its widgets
  components/admin/      Admin console
  components/ui/         Shared UI kit (barrel: src/components/ui/index.ts)
  lib/                   Client services: Firestore, flights, FX, weather, i18n, types
docs/                    Data model blueprint and Firestore security spec
firestore.rules          Firestore security rules (deployed to the console or CLI)
firebase-applet-config.json  Firebase web config for the browser client
```

## Local development

```bash
npm install
cp .env.example .env      # then fill in the keys
npm run dev               # http://localhost:3000
```

`npm run dev` runs the Express server with Vite in middleware mode, so the API
and the app share one port.

## Production build

```bash
npm install
npm run build             # -> dist/
npm start                 # NODE_ENV=production node server/index.ts
```

`npm start` serves `dist/` and the API on `PORT` (default 3000). Node 22.12 or
newer is required; `server/index.ts` runs directly on Node's built-in TypeScript
support, so there is no server build step.

Note that Vite compiles the app at build time: any `VITE_*` value must be set in
the environment that runs `npm run build`, not only at runtime.

## Environment variables

| Variable | Where | Used for |
| --- | --- | --- |
| `GEMINI_API_KEY` | server | Live Sharjah flight board and flight-status lookup (Gemini with Google Search grounding). Without it those endpoints return 503. |
| `VITE_GOOGLE_MAPS_API_KEY` | browser (build time) | Live weather widget (Google Weather API). Without it the widget shows its unavailable state. |
| `PORT` | server | Listen port, default 3000. |
| `NODE_ENV` | server | `production` serves `dist/`; anything else runs Vite in middleware mode. |

## API

- `GET /api/health` — liveness and whether live search is configured.
- `GET /api/flights/shj-board?direction=arrivals|departures` — Sharjah airport board.
- `GET /api/flights/status?flight=G9101` — single-flight status.
- `GET /api/fx/rates?base=AED` — exchange rates for AED, USD, EUR, GBP, INR, SAR.

The flight endpoints call Gemini with search grounding and cache results in
memory (2 minutes for the board, 90 seconds per flight). The FX endpoint tries
open.er-api.com and falls back to a jsdelivr currency feed, cached 15 minutes.

## Firebase

The browser client is configured in `firebase-applet-config.json`: project
`ai-studio-applet-webapp-539d8`, Firestore database
`ai-studio-b142babc-d437-4827-b2a3-87c2def64ed5` (a named database, not
`(default)`).

Data model: see `docs/firebase-blueprint.json`. Security invariants and the
attacks the rules block: see `docs/firestore-security.md`. The rules in
`firestore.rules` must be published to that named database before any of the
app's reads or writes will succeed.

The first admin is the email in `src/lib/firebase.ts` (`BOOTSTRAP_ADMIN_EMAIL`),
mirrored in `firestore.rules`. Change both together. Every other staff member is
a document in `staff_users` with `active: true` and a role.

## Deploying

The app ships as a single container: Express serves the API and the built SPA.
`Dockerfile` and `cloudbuild.yaml` are ready for Cloud Run; `docs/deployment.md`
has the prerequisites, the environment variables, the exact commands, and the
post-deploy step that Google sign-in needs.

Note on dependencies: only `express`, `dotenv`, `@google/genai` and `zod` are in
`dependencies`, because those are the only packages the Node server imports.
Everything the browser bundle needs (React, Vite, Tailwind, Firebase, motion) is
a devDependency and is compiled in at build time, which keeps the runtime image
small.
