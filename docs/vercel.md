# Deploying to Vercel

The live site runs on Vercel (Hobby) as one project, `al-goroob-tourism`, at
https://al-goroob-tourism.vercel.app.

## Shape

- `api/[...path].ts` wraps the Express app from `server/index.ts` as a single
  Node function, so every `/api/*` route keeps its path.
- `vercel.json` builds the SPA with `npm run build` into `dist/`, serves it
  statically, rewrites non-API paths to `/index.html` for client routing, and
  sends `/api/:path*` to the catch-all function with `maxDuration` 60 so the
  Gemini-backed flight routes have room to answer.
- `server/index.ts` exports `createApp()` and only calls `listen()` when it is
  not on Vercel, so the same file still runs as a normal server and in the
  Docker image.

## Environment variables

| Variable | Type | When it is read |
| --- | --- | --- |
| `GEMINI_API_KEY` | Secret | runtime, by the flight routes |
| `VITE_GOOGLE_MAPS_API_KEY` | Config (public) | build time, inlined into the bundle for the weather widget |

Changing either one needs a new deployment: the runtime secret is picked up by
the function on the next build, and the Vite variable only exists in the bundle
that was built with it.

The Cloud Run path in `docs/deployment.md` still works and remains the option
for anything that needs a long-lived container, background work or the paid tier.
