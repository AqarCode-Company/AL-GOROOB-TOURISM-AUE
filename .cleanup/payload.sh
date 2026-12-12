#!/usr/bin/env bash
# One-shot: remove the committed artefacts and write the cleaned tree.
# Run from the repository root.
set -euo pipefail

git rm -r -q export .gmp_cache public/assets/aistudio
git rm -q DRAFT_firestore.rules bun.lock server.ts security_spec.md firebase-blueprint.json
mkdir -p server docs

cat > .gitignore <<'__AG_PAYLOAD_EOF__'
# Dependencies
node_modules/

# Build output
dist/
build/
.next/
out/
*.tsbuildinfo

# Test output
coverage/
.nyc_output/

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# Local environment
.env
.env.*
!.env.example

# Editor and OS noise
.DS_Store
Thumbs.db
.idea/
.vs/
*.swp

# .NET artefacts (no .NET projects here; kept so stray tool output never lands)
bin/
obj/

# Generated in-app exports and tool caches
export/
.gmp_cache/
.vite/
__AG_PAYLOAD_EOF__

cat > .env.example <<'__AG_PAYLOAD_EOF__'
# Copy to .env and fill in. Server-side values are read by server/index.ts.
# Client-side values are compiled into the browser bundle at build time, so a
# value that is not present at BUILD time will not reach the app.

# Required for the live flight board and flight-status lookup.
# Source: Google AI Studio / Google Cloud console -> Get API key, with the
# Gemini API enabled. Without it the flight endpoints answer 503 and the UI
# shows its "unavailable" state.
GEMINI_API_KEY=""

# Required for the live weather widget. This one is public in the browser
# bundle, so restrict it in Google Cloud to the production domains and to the
# Weather API only.
VITE_GOOGLE_MAPS_API_KEY=""

# Port the Express server listens on. Defaults to 3000.
PORT=3000

# Set to production to serve the built dist/ folder instead of running Vite in
# middleware mode.
NODE_ENV=development
__AG_PAYLOAD_EOF__

cat > eslint.config.mjs <<'__AG_PAYLOAD_EOF__'
import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
__AG_PAYLOAD_EOF__

cat > package.json <<'__AG_PAYLOAD_EOF__'
{
  "name": "al-goroob-tourism",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server/index.ts",
    "build": "vite build",
    "start": "NODE_ENV=production node server/index.ts",
    "preview": "vite preview",
    "clean": "rm -rf dist",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@firebase/eslint-plugin-security-rules": "^0.0.2",
    "@tailwindcss/vite": "^4.3.3",
    "@types/express": "^4.17.21",
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "@vitejs/plugin-react": "^6.1.1",
    "firebase": "^13.5.0",
    "gsap": "^3.15.1",
    "jszip": "^3.10.2",
    "lucide-react": "^0.546.0",
    "motion": "^12.23.24",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2",
    "vite": "^8.3.0"
  },
  "engines": {
    "node": ">=22.12.0"
  },
  "packageManager": "npm@10.9.9"
}
__AG_PAYLOAD_EOF__

cat > README.md <<'__AG_PAYLOAD_EOF__'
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
__AG_PAYLOAD_EOF__

cat > tsconfig.json <<'__AG_PAYLOAD_EOF__'
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client", "node"],
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  },
  "exclude": ["dist", "node_modules"]
}
__AG_PAYLOAD_EOF__

cat > vite.config.ts <<'__AG_PAYLOAD_EOF__'
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
__AG_PAYLOAD_EOF__

cat > Dockerfile <<'__AG_PAYLOAD_EOF__'
# syntax=docker/dockerfile:1
# One container: Express serves the API and the built SPA.
# Cloud Run injects PORT (8080 by default); server/index.ts listens on it.

FROM node:24-alpine AS build
WORKDIR /app

# Vite inlines VITE_* values at build time, so the Maps key has to exist here and
# not only at runtime. It is a public browser key: restrict it by HTTP referrer
# and to the Weather API in Google Cloud.
ARG VITE_GOOGLE_MAPS_API_KEY=""
ENV VITE_GOOGLE_MAPS_API_KEY=$VITE_GOOGLE_MAPS_API_KEY

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
COPY firebase-applet-config.json ./
RUN npm run build

FROM node:24-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

# Only the four packages the server imports; the browser bundle is already built.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=build /app/dist ./dist
COPY server ./server

USER node
EXPOSE 8080
CMD ["node", "server/index.ts"]
__AG_PAYLOAD_EOF__

cat > .dockerignore <<'__AG_PAYLOAD_EOF__'
node_modules
dist
.git
.gitignore
docs
export
.gmp_cache
*.log
.env
.env.*
__AG_PAYLOAD_EOF__

cat > cloudbuild.yaml <<'__AG_PAYLOAD_EOF__'
# Builds the image with the browser-side Maps key baked in.
#   gcloud builds submit --config cloudbuild.yaml \
#     --substitutions=_IMAGE=REGION-docker.pkg.dev/PROJECT/REPO/SERVICE:TAG,_VITE_GOOGLE_MAPS_API_KEY=...
substitutions:
  _IMAGE: ""
  _VITE_GOOGLE_MAPS_API_KEY: ""

steps:
  - name: gcr.io/cloud-builders/docker
    args:
      - build
      - --build-arg=VITE_GOOGLE_MAPS_API_KEY=${_VITE_GOOGLE_MAPS_API_KEY}
      - --tag=${_IMAGE}
      - .

images:
  - ${_IMAGE}
__AG_PAYLOAD_EOF__

cat > server/index.ts <<'__AG_PAYLOAD_EOF__'
import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

class ApiHttpError extends Error {
  status: number;
  code: string;

  constructor(status: number, message: string, code: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const FlightStatusCodeSchema = z
  .enum([
    'On Time',
    'Landed',
    'Delayed',
    'Scheduled',
    'In Air',
    'Departed',
    'Boarding',
    'Cancelled',
    'Unknown',
  ])
  .catch('Unknown');

const ShjBoardRowSchema = z.object({
  flightNumber: z.string().trim().min(1),
  airline: z.string().trim().min(1),
  iataRouteCode: z.string().trim().default(''),
  cityEn: z.string().trim().min(1),
  cityAr: z.string().trim().default(''),
  scheduledTime: z.string().trim().default('--:--'),
  estimatedTime: z.string().trim().default(''),
  status: FlightStatusCodeSchema,
  terminalOrGate: z.string().trim().default(''),
  notesEn: z.string().trim().default(''),
  notesAr: z.string().trim().default(''),
});

const ShjBoardPayloadSchema = z.object({
  airportCode: z.string().trim().default('SHJ'),
  airportNameEn: z.string().trim().default('Sharjah International Airport'),
  direction: z.enum(['arrivals', 'departures']),
  uaeLocalTime: z.string().trim().default(''),
  summaryEn: z.string().trim().default(''),
  summaryAr: z.string().trim().default(''),
  flights: z.array(ShjBoardRowSchema).default([]),
});

const SingleFlightPayloadSchema = z.object({
  flightNumber: z.string().trim().min(1),
  airline: z.string().trim().default(''),
  aircraft: z.string().trim().default(''),
  originCode: z.string().trim().default(''),
  originCityEn: z.string().trim().default(''),
  originCityAr: z.string().trim().default(''),
  destinationCode: z.string().trim().default(''),
  destinationCityEn: z.string().trim().default(''),
  destinationCityAr: z.string().trim().default(''),
  scheduledDeparture: z.string().trim().default(''),
  estimatedDeparture: z.string().trim().default(''),
  scheduledArrival: z.string().trim().default(''),
  estimatedArrival: z.string().trim().default(''),
  status: FlightStatusCodeSchema,
  terminal: z.string().trim().default(''),
  gate: z.string().trim().default(''),
  baggageBelt: z.string().trim().default(''),
  delayMinutes: z.number().nullable().optional().default(null),
  summaryEn: z.string().trim().default(''),
  summaryAr: z.string().trim().default(''),
});

interface GroundingSource {
  title: string;
  uri: string;
}

interface CacheEntry<T> {
  expiresAt: number;
  data: T;
}

const shjBoardCache = new Map<string, CacheEntry<unknown>>();
const flightLookupCache = new Map<string, CacheEntry<unknown>>();
const fxRatesCache = new Map<string, CacheEntry<unknown>>();

const BOARD_CACHE_TTL_MS = 120_000;
const LOOKUP_CACHE_TTL_MS = 90_000;
const FX_CACHE_TTL_MS = 900_000;

const SUPPORTED_FX_CURRENCIES = ['AED', 'USD', 'EUR', 'GBP', 'INR', 'SAR'] as const;
const FxCurrencySchema = z.enum(SUPPORTED_FX_CURRENCIES);
type FxCurrency = z.infer<typeof FxCurrencySchema>;

function getUaeDateTimeParts() {
  const now = new Date();
  const dateFormatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dubai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const timeFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dubai',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const readableFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Dubai',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return {
    isoDate: dateFormatter.format(now),
    localTime24: timeFormatter.format(now),
    readableUaeNow: `${readableFormatter.format(now)} GST (UTC+4)`,
  };
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new ApiHttpError(
      503,
      'Live flight tracking requires GEMINI_API_KEY configured in server environment secrets.',
      'MISSING_GEMINI_API_KEY',
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function extractGroundingSources(response: {
  candidates?: Array<{
    groundingMetadata?: {
      groundingChunks?: Array<{
        web?: { uri?: string; title?: string };
      }>;
    };
  }>;
}): GroundingSource[] {
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seen = new Set<string>();
  const sources: GroundingSource[] = [];

  for (const chunk of chunks) {
    const uri = chunk.web?.uri?.trim();
    if (!uri || (!uri.startsWith('https://') && !uri.startsWith('http://'))) {
      continue;
    }
    if (seen.has(uri)) continue;
    seen.add(uri);

    let title = chunk.web?.title?.trim() || '';
    if (!title) {
      try {
        title = new URL(uri).hostname;
      } catch {
        title = uri;
      }
    }
    sources.push({ title, uri });
    if (sources.length >= 6) break;
  }

  return sources;
}

function extractJsonObject(rawText: string): unknown {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new ApiHttpError(502, 'Empty response from live flight search.', 'EMPTY_UPSTREAM_RESPONSE');
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      const slice = candidate.slice(start, end + 1);
      return JSON.parse(slice);
    }
    throw new ApiHttpError(
      502,
      'Unable to parse structured flight data from live search results.',
      'INVALID_UPSTREAM_JSON',
    );
  }
}

function handleApiError(err: unknown, res: Response) {
  if (err instanceof ApiHttpError) {
    res.status(err.status).json({ error: err.message, code: err.code });
    return;
  }

  const message = err instanceof Error ? err.message : 'Unexpected server error';
  const normalized = message.toLowerCase();
  if (normalized.includes('quota') || normalized.includes('429') || normalized.includes('resource_exhausted')) {
    res.status(429).json({
      error: 'Live flight search quota temporarily reached. Please wait a moment and retry.',
      code: 'RATE_LIMITED',
    });
    return;
  }

  console.error('[Flight API Error]', err);
  res.status(502).json({
    error: 'Unable to retrieve live flight status from upstream search right now. Please try again.',
    code: 'UPSTREAM_ERROR',
  });
}

async function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    const key = process.env.GEMINI_API_KEY?.trim();
    res.json({
      ok: true,
      service: 'al-goroob-flight-tracker',
      liveSearchConfigured: Boolean(key && key !== 'MY_GEMINI_API_KEY'),
    });
  });

  app.get('/api/flights/shj-board', async (req: Request, res: Response) => {
    try {
      const directionParam = String(req.query.direction || 'arrivals').toLowerCase();
      if (directionParam !== 'arrivals' && directionParam !== 'departures') {
        throw new ApiHttpError(400, 'Invalid direction parameter. Use arrivals or departures.', 'INVALID_DIRECTION');
      }
      const direction: 'arrivals' | 'departures' = directionParam;
      const forceRefresh = req.query.force === '1';

      const cacheKey = direction;
      if (!forceRefresh) {
        const cached = shjBoardCache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now()) {
          res.json(cached.data);
          return;
        }
      }

      const ai = getAiClient();
      const { isoDate, localTime24, readableUaeNow } = getUaeDateTimeParts();

      const prompt = [
        `Search live flight information right now for Sharjah International Airport (IATA: SHJ, ICAO: OMSJ) ${direction} on ${isoDate} (current Sharjah UAE time: ${readableUaeNow}).`,
        `Look up real current ${direction} at Sharjah International Airport (SHJ), including Air Arabia (G9) and partner airlines operating into/out of SHJ around ${localTime24} GST today.`,
        `STRICT RULES:`,
        `- Report ONLY flights and schedule/status details genuinely found in Google Search results for today.`,
        `- NEVER invent or fabricate flights, times, or terminal details.`,
        `- If only a subset of flights is available in live search snippets, include only those verified flights and state that honestly in summaryEn/summaryAr.`,
        `- Return ONLY a valid JSON object (no surrounding prose) with this exact structure:`,
        `{`,
        `  "airportCode": "SHJ",`,
        `  "airportNameEn": "Sharjah International Airport",`,
        `  "direction": "${direction}",`,
        `  "uaeLocalTime": "${localTime24} GST (${isoDate})",`,
        `  "summaryEn": "1-2 factual sentences summarizing live SHJ ${direction} observed right now.",`,
        `  "summaryAr": "جملتان بالعربية تلخصان حركة ${direction === 'arrivals' ? 'الوصول' : 'المغادرة'} المباشرة في مطار الشارقة الدولي الآن.",`,
        `  "flights": [`,
        `    {`,
        `      "flightNumber": "e.g. G9101",`,
        `      "airline": "Airline name",`,
        `      "iataRouteCode": "3-letter origin or destination IATA code",`,
        `      "cityEn": "Origin city (for arrivals) or Destination city (for departures) in English",`,
        `      "cityAr": "City name in Arabic",`,
        `      "scheduledTime": "HH:MM (local GST 24h or empty)",`,
        `      "estimatedTime": "HH:MM (updated time if different or empty)",`,
        `      "status": "One of: On Time, Landed, Delayed, Scheduled, In Air, Departed, Boarding, Cancelled, Unknown",`,
        `      "terminalOrGate": "Terminal / Gate / Belt if reported, else empty string",`,
        `      "notesEn": "Brief factual note (e.g. Delayed 15m) or empty string",`,
        `      "notesAr": "ملاحظة موجزة بالعربية أو نص فارغ"`,
        `    }`,
        `  ]`,
        `}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const parsedJson = extractJsonObject(response.text || '');
      const validated = ShjBoardPayloadSchema.parse(parsedJson);
      const sources = extractGroundingSources(response);

      const payload = {
        ...validated,
        direction,
        uaeLocalTime: validated.uaeLocalTime || `${localTime24} GST (${isoDate})`,
        observedAtIso: new Date().toISOString(),
        sources,
      };

      shjBoardCache.set(cacheKey, {
        expiresAt: Date.now() + BOARD_CACHE_TTL_MS,
        data: payload,
      });

      res.json(payload);
    } catch (err) {
      handleApiError(err, res);
    }
  });

  app.get('/api/flights/status', async (req: Request, res: Response) => {
    try {
      const rawFlight = String(req.query.flight || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '');

      if (!/^[A-Z0-9]{2,3}\d{1,5}[A-Z]?$/.test(rawFlight)) {
        throw new ApiHttpError(
          400,
          'Enter a valid airline flight code such as G9101, EK5, or FZ18.',
          'INVALID_FLIGHT_NUMBER',
        );
      }

      const { isoDate, readableUaeNow } = getUaeDateTimeParts();
      const rawDate = String(req.query.date || '').trim();
      const targetDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : isoDate;
      const forceRefresh = req.query.force === '1';

      const cacheKey = `${rawFlight}:${targetDate}`;
      if (!forceRefresh) {
        const cached = flightLookupCache.get(cacheKey);
        if (cached && cached.expiresAt > Date.now()) {
          res.json(cached.data);
          return;
        }
      }

      const ai = getAiClient();

      const prompt = [
        `Search live flight status right now for flight ${rawFlight} on ${targetDate} (current Sharjah UAE time: ${readableUaeNow}).`,
        `STRICT RULES:`,
        `- Report ONLY verified flight route, times, terminal/gate, and operational status found in Google Search results.`,
        `- NEVER invent or guess times, gates, or statuses. Use empty string "" for unknown fields and "Unknown" for status if unavailable.`,
        `- Return ONLY a valid JSON object (no surrounding prose) matching this exact schema:`,
        `{`,
        `  "flightNumber": "${rawFlight}",`,
        `  "airline": "Airline name if found",`,
        `  "aircraft": "Aircraft model if found else empty string",`,
        `  "originCode": "3-letter IATA departure airport code",`,
        `  "originCityEn": "Origin city/airport in English",`,
        `  "originCityAr": "Origin city in Arabic",`,
        `  "destinationCode": "3-letter IATA arrival airport code",`,
        `  "destinationCityEn": "Destination city/airport in English",`,
        `  "destinationCityAr": "Destination city in Arabic",`,
        `  "scheduledDeparture": "Scheduled departure time with local timezone or empty",`,
        `  "estimatedDeparture": "Estimated/actual departure time or empty",`,
        `  "scheduledArrival": "Scheduled arrival time with local timezone or empty",`,
        `  "estimatedArrival": "Estimated/actual arrival time or empty",`,
        `  "status": "One of: On Time, Landed, Delayed, Scheduled, In Air, Departed, Boarding, Cancelled, Unknown",`,
        `  "terminal": "Arrival/departure terminal if reported else empty string",`,
        `  "gate": "Gate if reported else empty string",`,
        `  "baggageBelt": "Baggage claim carousel if reported else empty string",`,
        `  "delayMinutes": null,`,
        `  "summaryEn": "1-2 factual sentences summarizing live search findings for this flight.",`,
        `  "summaryAr": "ملخص موجز ودقيق بالعربية لحالة هذه الرحلة حسب نتائج البحث المباشر."`,
        `}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const parsedJson = extractJsonObject(response.text || '');
      const validated = SingleFlightPayloadSchema.parse(parsedJson);
      const sources = extractGroundingSources(response);

      const payload = {
        ...validated,
        flightNumber: validated.flightNumber || rawFlight,
        queriedDate: targetDate,
        observedAtIso: new Date().toISOString(),
        sources,
      };

      flightLookupCache.set(cacheKey, {
        expiresAt: Date.now() + LOOKUP_CACHE_TTL_MS,
        data: payload,
      });

      res.json(payload);
    } catch (err) {
      handleApiError(err, res);
    }
  });

  app.get('/api/fx/rates', async (req: Request, res: Response) => {
    try {
      const rawBase = String(req.query.base || 'AED').trim().toUpperCase();
      const parsedBase = FxCurrencySchema.safeParse(rawBase);
      if (!parsedBase.success) {
        throw new ApiHttpError(
          400,
          'Unsupported base currency. Supported currencies: AED, USD, EUR, GBP, INR, SAR.',
          'INVALID_CURRENCY',
        );
      }
      const base: FxCurrency = parsedBase.data;
      const forceRefresh = req.query.force === '1';

      if (!forceRefresh) {
        const cached = fxRatesCache.get(base);
        if (cached && cached.expiresAt > Date.now()) {
          res.json(cached.data);
          return;
        }
      }

      const pickSupportedRates = (rawMap: Record<string, unknown>): Record<FxCurrency, number> | null => {
        const result = {} as Record<FxCurrency, number>;
        for (const code of SUPPORTED_FX_CURRENCIES) {
          const val = code === base ? 1 : Number(rawMap[code] ?? rawMap[code.toLowerCase()]);
          if (!Number.isFinite(val) || val <= 0) {
            return null;
          }
          result[code] = val;
        }
        return result;
      };

      let payload: {
        base: FxCurrency;
        rates: Record<FxCurrency, number>;
        updatedUtc: string;
        nextUpdateUtc: string;
        provider: string;
        fetchedAtIso: string;
      } | null = null;

      try {
        const primaryRes = await fetch(`https://open.er-api.com/v6/latest/${base}`, {
          signal: AbortSignal.timeout(8000),
          headers: { Accept: 'application/json' },
        });
        if (primaryRes.ok) {
          const json = (await primaryRes.json()) as {
            result?: string;
            time_last_update_utc?: string;
            time_next_update_utc?: string;
            rates?: Record<string, unknown>;
          };
          if (json.result === 'success' && json.rates) {
            const normalized = pickSupportedRates(json.rates);
            if (normalized) {
              payload = {
                base,
                rates: normalized,
                updatedUtc: json.time_last_update_utc || new Date().toUTCString(),
                nextUpdateUtc: json.time_next_update_utc || '',
                provider: 'ExchangeRate-API Open Access',
                fetchedAtIso: new Date().toISOString(),
              };
            }
          }
        }
      } catch {
        // Fall through to live secondary upstream provider
      }

      if (!payload) {
        try {
          const lower = base.toLowerCase();
          const secondaryRes = await fetch(
            `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${lower}.min.json`,
            {
              signal: AbortSignal.timeout(8000),
              headers: { Accept: 'application/json' },
            },
          );
          if (secondaryRes.ok) {
            const json = (await secondaryRes.json()) as Record<string, unknown>;
            const rawRates = json[lower];
            if (rawRates && typeof rawRates === 'object') {
              const normalized = pickSupportedRates(rawRates as Record<string, unknown>);
              if (normalized) {
                payload = {
                  base,
                  rates: normalized,
                  updatedUtc: typeof json.date === 'string' ? json.date : new Date().toUTCString(),
                  nextUpdateUtc: '',
                  provider: 'Fawaz Currency API',
                  fetchedAtIso: new Date().toISOString(),
                };
              }
            }
          }
        } catch {
          // Fall through to 502 error
        }
      }

      if (!payload) {
        throw new ApiHttpError(
          502,
          'Unable to fetch real-time exchange rates right now. Please try again.',
          'FX_UPSTREAM_UNAVAILABLE',
        );
      }

      fxRatesCache.set(base, {
        expiresAt: Date.now() + FX_CACHE_TTL_MS,
        data: payload,
      });

      res.json(payload);
    } catch (err) {
      handleApiError(err, res);
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '..', 'dist');
    const indexPath = path.join(distDir, 'index.html');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Al Goroob Tourism server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
__AG_PAYLOAD_EOF__

cat > docs/firestore-security.md <<'__AG_PAYLOAD_EOF__'
# Al Goroob Tourism LLC — Firestore Security Specification

## 1. Data Invariants
- Public visitors may submit travel inquiries (`inquiries`) only with `status == 'new'`, empty assignment (`assignedToUid == ''`), and server timestamps (`request.time`).
- Public visitors may NEVER read or list `inquiries`, `customers`, `bookings`, `staff_users`, or `audit_logs` (strict PII isolation).
- Public status tracking reads ONLY from `inquiry_status_public/{referenceNumber}` via single-document `get` (never `list`), which contains zero PII.
- Staff/Admin privileges are verified via `request.auth.token.email_verified == true` and either the bootstrapped owner email or an active `staff_users/{uid}` document. Users can never self-assign or escalate their own role.
- `audit_logs` are append-only by verified staff and immutable against updates or deletes.

## 2. Adversarial Payloads Blocked by Rules
1. Unauthenticated `list` on `/inquiries` -> `PERMISSION_DENIED`.
2. Public inquiry creation with `status: 'confirmed'` -> `PERMISSION_DENIED`.
3. Public inquiry creation with injected `assignedToUid` or shadow field `isVip: true` -> `PERMISSION_DENIED`.
4. Public inquiry creation with forged past/future `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
5. Oversized `customerName` (>140 chars) or `message` (>2500 chars) -> `PERMISSION_DENIED`.
6. Unverified email claiming bootstrap admin -> `PERMISSION_DENIED`.
7. Self-promotion write to `/staff_users/{ownUid}` -> `PERMISSION_DENIED`.
8. Public `list` on `/inquiry_status_public` to scrape reference numbers -> `PERMISSION_DENIED`.
9. Public write to `/business_settings/primary` -> `PERMISSION_DENIED`.
10. Public read on `/customers/{id}` -> `PERMISSION_DENIED`.
11. Staff attempt to modify or delete `/audit_logs/{id}` -> `PERMISSION_DENIED`.
12. Unauthenticated write to `/catalog_items/{id}` -> `PERMISSION_DENIED`.
__AG_PAYLOAD_EOF__

cat > docs/firebase-blueprint.json <<'__AG_PAYLOAD_EOF__'
{
  "entities": {
    "BusinessSettings": {
      "title": "BusinessSettings",
      "description": "Verified and pending-verification company identity, contact channels, and bilingual homepage content.",
      "type": "object",
      "properties": {
        "companyNameEn": { "type": "string", "minLength": 2, "maxLength": 140 },
        "companyNameAr": { "type": "string", "minLength": 2, "maxLength": 140 },
        "taglineEn": { "type": "string", "maxLength": 200 },
        "taglineAr": { "type": "string", "maxLength": 200 },
        "heroHeadlineEn": { "type": "string", "maxLength": 160 },
        "heroHeadlineAr": { "type": "string", "maxLength": 160 },
        "heroSupportEn": { "type": "string", "maxLength": 400 },
        "heroSupportAr": { "type": "string", "maxLength": 400 },
        "addressEn": { "type": "string", "maxLength": 300 },
        "addressAr": { "type": "string", "maxLength": 300 },
        "email": { "type": "string", "maxLength": 160 },
        "primaryPhone": { "type": "string", "maxLength": 40 },
        "secondaryPhone": { "type": "string", "maxLength": 40 },
        "whatsappNumber": { "type": "string", "maxLength": 40 },
        "phonesVerified": { "type": "boolean" },
        "arabicNameVerified": { "type": "boolean" },
        "facebookUrl": { "type": "string", "maxLength": 260 },
        "instagramUrl": { "type": "string", "maxLength": 260 },
        "linkedinUrl": { "type": "string", "maxLength": 260 },
        "defaultLanguage": { "type": "string", "enum": ["en", "ar"] },
        "defaultCurrency": { "type": "string", "maxLength": 10 },
        "aboutSummaryEn": { "type": "string", "maxLength": 2000 },
        "aboutSummaryAr": { "type": "string", "maxLength": 2000 },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": [
        "companyNameEn",
        "companyNameAr",
        "email",
        "primaryPhone",
        "whatsappNumber",
        "defaultLanguage",
        "defaultCurrency",
        "updatedAt"
      ]
    },
    "ServiceCategory": {
      "title": "ServiceCategory",
      "description": "Core travel agency service category with bilingual copy, process steps, and SEO metadata.",
      "type": "object",
      "properties": {
        "slug": { "type": "string", "pattern": "^[a-z0-9\\-]+$", "maxLength": 80 },
        "titleEn": { "type": "string", "maxLength": 120 },
        "titleAr": { "type": "string", "maxLength": 120 },
        "summaryEn": { "type": "string", "maxLength": 600 },
        "summaryAr": { "type": "string", "maxLength": 600 },
        "descriptionEn": { "type": "string", "maxLength": 2500 },
        "descriptionAr": { "type": "string", "maxLength": 2500 },
        "requiredInfoEn": { "type": "string", "maxLength": 1000 },
        "requiredInfoAr": { "type": "string", "maxLength": 1000 },
        "displayOrder": { "type": "number" },
        "published": { "type": "boolean" },
        "confirmedByAdmin": { "type": "boolean" },
        "heroImage": { "type": "string", "maxLength": 300 },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["slug", "titleEn", "titleAr", "published", "displayOrder", "updatedAt"]
    },
    "CatalogItem": {
      "title": "CatalogItem",
      "description": "Admin-managed travel catalog item (package, hotel, destination, car, cruise, visa, insurance, offer).",
      "type": "object",
      "properties": {
        "itemType": {
          "type": "string",
          "enum": ["package", "hotel", "destination", "car", "cruise", "visa", "insurance", "offer"]
        },
        "slug": { "type": "string", "pattern": "^[a-z0-9\\-]+$", "maxLength": 120 },
        "titleEn": { "type": "string", "maxLength": 180 },
        "titleAr": { "type": "string", "maxLength": 180 },
        "summaryEn": { "type": "string", "maxLength": 1000 },
        "summaryAr": { "type": "string", "maxLength": 1000 },
        "destination": { "type": "string", "maxLength": 120 },
        "country": { "type": "string", "maxLength": 100 },
        "duration": { "type": "string", "maxLength": 80 },
        "categoryTag": { "type": "string", "maxLength": 80 },
        "confirmedPrice": { "type": "number" },
        "currency": { "type": "string", "maxLength": 10 },
        "imageUrl": { "type": "string", "maxLength": 400 },
        "featured": { "type": "boolean" },
        "published": { "type": "boolean" },
        "detailsEn": { "type": "string", "maxLength": 4000 },
        "detailsAr": { "type": "string", "maxLength": 4000 },
        "seoTitleEn": { "type": "string", "maxLength": 160 },
        "seoTitleAr": { "type": "string", "maxLength": 160 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["itemType", "slug", "titleEn", "titleAr", "published", "featured", "createdAt", "updatedAt"]
    },
    "FaqItem": {
      "title": "FaqItem",
      "description": "Bilingual frequently asked question managed by admins.",
      "type": "object",
      "properties": {
        "category": { "type": "string", "maxLength": 80 },
        "questionEn": { "type": "string", "maxLength": 300 },
        "questionAr": { "type": "string", "maxLength": 300 },
        "answerEn": { "type": "string", "maxLength": 1500 },
        "answerAr": { "type": "string", "maxLength": 1500 },
        "displayOrder": { "type": "number" },
        "published": { "type": "boolean" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["category", "questionEn", "questionAr", "answerEn", "answerAr", "published", "updatedAt"]
    },
    "MediaAsset": {
      "title": "MediaAsset",
      "description": "Managed media library asset metadata with bilingual alt text.",
      "type": "object",
      "properties": {
        "title": { "type": "string", "maxLength": 140 },
        "category": { "type": "string", "maxLength": 80 },
        "url": { "type": "string", "maxLength": 500 },
        "altEn": { "type": "string", "maxLength": 240 },
        "altAr": { "type": "string", "maxLength": 240 },
        "mimeType": { "type": "string", "maxLength": 80 },
        "sizeBytes": { "type": "number" },
        "createdAt": { "type": "string", "format": "date-time" }
      },
      "required": ["title", "category", "url", "altEn", "altAr", "mimeType", "createdAt"]
    },
    "Inquiry": {
      "title": "Inquiry",
      "description": "Centralized travel inquiry submitted by customers and triaged by staff.",
      "type": "object",
      "properties": {
        "referenceNumber": { "type": "string", "pattern": "^AGT-[0-9]{8}-[A-Z0-9]{4,8}$", "maxLength": 32 },
        "serviceCategory": {
          "type": "string",
          "enum": ["flight", "hotel", "holiday_package", "visa", "car_rental", "cruise", "travel_insurance", "general"]
        },
        "customerName": { "type": "string", "minLength": 2, "maxLength": 140 },
        "email": { "type": "string", "maxLength": 160 },
        "countryCode": { "type": "string", "maxLength": 12 },
        "phone": { "type": "string", "minLength": 5, "maxLength": 32 },
        "destination": { "type": "string", "maxLength": 160 },
        "origin": { "type": "string", "maxLength": 160 },
        "travelDates": { "type": "string", "maxLength": 120 },
        "travelersCount": { "type": "number" },
        "budget": { "type": "string", "maxLength": 80 },
        "message": { "type": "string", "maxLength": 2500 },
        "sourcePage": { "type": "string", "maxLength": 120 },
        "language": { "type": "string", "enum": ["en", "ar"] },
        "tripType": { "type": "string", "maxLength": 40 },
        "cabinClass": { "type": "string", "maxLength": 40 },
        "visaType": { "type": "string", "maxLength": 80 },
        "documentAttachmentName": { "type": "string", "maxLength": 200 },
        "status": {
          "type": "string",
          "enum": ["new", "assigned", "contacted", "in_progress", "waiting_for_customer", "quotation_sent", "confirmed", "cancelled", "closed"]
        },
        "assignedToUid": { "type": "string", "maxLength": 128 },
        "assignedToName": { "type": "string", "maxLength": 140 },
        "nextFollowUpDate": { "type": "string", "maxLength": 40 },
        "quotationAmount": { "type": "number" },
        "quotationCurrency": { "type": "string", "maxLength": 10 },
        "quotationNotes": { "type": "string", "maxLength": 1500 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": [
        "referenceNumber",
        "serviceCategory",
        "customerName",
        "email",
        "phone",
        "status",
        "language",
        "createdAt",
        "updatedAt"
      ]
    },
    "InquiryPublicStatus": {
      "title": "InquiryPublicStatus",
      "description": "Sanitized public status lookup projection without PII or internal notes.",
      "type": "object",
      "properties": {
        "referenceNumber": { "type": "string", "pattern": "^AGT-[0-9]{8}-[A-Z0-9]{4,8}$", "maxLength": 32 },
        "serviceCategory": {
          "type": "string",
          "enum": ["flight", "hotel", "holiday_package", "visa", "car_rental", "cruise", "travel_insurance", "general"]
        },
        "status": {
          "type": "string",
          "enum": ["new", "assigned", "contacted", "in_progress", "waiting_for_customer", "quotation_sent", "confirmed", "cancelled", "closed"]
        },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["referenceNumber", "serviceCategory", "status", "createdAt", "updatedAt"]
    },
    "InquiryNote": {
      "title": "InquiryNote",
      "description": "Internal staff note or customer communication log attached to an inquiry.",
      "type": "object",
      "properties": {
        "authorUid": { "type": "string", "maxLength": 128 },
        "authorName": { "type": "string", "maxLength": 140 },
        "noteType": { "type": "string", "enum": ["internal", "communication", "status_change"] },
        "channel": { "type": "string", "enum": ["internal", "phone", "whatsapp", "email", "in_person"] },
        "content": { "type": "string", "minLength": 1, "maxLength": 2000 },
        "createdAt": { "type": "string", "format": "date-time" }
      },
      "required": ["authorUid", "authorName", "noteType", "channel", "content", "createdAt"]
    },
    "Customer": {
      "title": "Customer",
      "description": "CRM customer profile maintained by staff.",
      "type": "object",
      "properties": {
        "fullName": { "type": "string", "minLength": 2, "maxLength": 140 },
        "email": { "type": "string", "maxLength": 160 },
        "countryCode": { "type": "string", "maxLength": 12 },
        "phone": { "type": "string", "maxLength": 32 },
        "preferredLanguage": { "type": "string", "enum": ["en", "ar"] },
        "notes": { "type": "string", "maxLength": 2000 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["fullName", "email", "phone", "preferredLanguage", "createdAt", "updatedAt"]
    },
    "Booking": {
      "title": "Booking",
      "description": "Booking request explicitly converted from an inquiry by staff.",
      "type": "object",
      "properties": {
        "referenceNumber": { "type": "string", "maxLength": 32 },
        "inquiryId": { "type": "string", "maxLength": 128 },
        "customerName": { "type": "string", "maxLength": 140 },
        "serviceCategory": { "type": "string", "maxLength": 60 },
        "requestedDates": { "type": "string", "maxLength": 120 },
        "quotationAmount": { "type": "number" },
        "currency": { "type": "string", "maxLength": 10 },
        "confirmationStatus": { "type": "string", "enum": ["pending_confirmation", "confirmed", "cancelled"] },
        "supplierInfo": { "type": "string", "maxLength": 300 },
        "internalNotes": { "type": "string", "maxLength": 2000 },
        "cancellationReason": { "type": "string", "maxLength": 500 },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["referenceNumber", "inquiryId", "customerName", "serviceCategory", "confirmationStatus", "createdAt", "updatedAt"]
    },
    "StaffUser": {
      "title": "StaffUser",
      "description": "Role-based access control profile for Al Goroob staff.",
      "type": "object",
      "properties": {
        "uid": { "type": "string", "maxLength": 128 },
        "email": { "type": "string", "maxLength": 160 },
        "displayName": { "type": "string", "maxLength": 140 },
        "role": {
          "type": "string",
          "enum": ["super_admin", "administrator", "manager", "sales_agent", "customer_support", "content_editor"]
        },
        "active": { "type": "boolean" },
        "createdAt": { "type": "string", "format": "date-time" },
        "updatedAt": { "type": "string", "format": "date-time" }
      },
      "required": ["uid", "email", "displayName", "role", "active", "createdAt", "updatedAt"]
    },
    "AuditLog": {
      "title": "AuditLog",
      "description": "Immutable administrative audit log entry.",
      "type": "object",
      "properties": {
        "actorUid": { "type": "string", "maxLength": 128 },
        "actorEmail": { "type": "string", "maxLength": 160 },
        "action": { "type": "string", "maxLength": 100 },
        "targetType": { "type": "string", "maxLength": 80 },
        "targetId": { "type": "string", "maxLength": 128 },
        "summary": { "type": "string", "maxLength": 500 },
        "createdAt": { "type": "string", "format": "date-time" }
      },
      "required": ["actorUid", "actorEmail", "action", "targetType", "targetId", "summary", "createdAt"]
    }
  },
  "firestore": {
    "/business_settings/{settingId}": {
      "schema": { "$ref": "#/entities/BusinessSettings" },
      "description": "Company profile, verified contacts, and homepage CMS copy."
    },
    "/service_categories/{categoryId}": {
      "schema": { "$ref": "#/entities/ServiceCategory" },
      "description": "8 core travel service categories with bilingual metadata."
    },
    "/catalog_items/{itemId}": {
      "schema": { "$ref": "#/entities/CatalogItem" },
      "description": "Admin-managed holiday packages, hotels, destinations, cars, cruises, visas, insurance, and offers."
    },
    "/faqs/{faqId}": {
      "schema": { "$ref": "#/entities/FaqItem" },
      "description": "Bilingual FAQ items for the public website."
    },
    "/media_assets/{assetId}": {
      "schema": { "$ref": "#/entities/MediaAsset" },
      "description": "Media library metadata and bilingual alt text."
    },
    "/inquiries/{inquiryId}": {
      "schema": { "$ref": "#/entities/Inquiry" },
      "description": "Customer travel inquiries containing PII, restricted to verified staff."
    },
    "/inquiries/{inquiryId}/notes/{noteId}": {
      "schema": { "$ref": "#/entities/InquiryNote" },
      "description": "Staff notes and communication history for an inquiry."
    },
    "/inquiry_status_public/{referenceNumber}": {
      "schema": { "$ref": "#/entities/InquiryPublicStatus" },
      "description": "PII-free public lookup projection for tracking inquiry status by reference number."
    },
    "/customers/{customerId}": {
      "schema": { "$ref": "#/entities/Customer" },
      "description": "Staff-managed customer directory."
    },
    "/bookings/{bookingId}": {
      "schema": { "$ref": "#/entities/Booking" },
      "description": "Staff-managed booking requests converted from inquiries."
    },
    "/staff_users/{uid}": {
      "schema": { "$ref": "#/entities/StaffUser" },
      "description": "Staff RBAC roles and active status."
    },
    "/audit_logs/{logId}": {
      "schema": { "$ref": "#/entities/AuditLog" },
      "description": "Immutable administrative action log."
    }
  }
}
__AG_PAYLOAD_EOF__

cat > docs/deployment.md <<'__AG_PAYLOAD_EOF__'
# Deploying to Cloud Run

The app is one container: Express serves `/api/*` and the built SPA from `dist/`.
Cloud Run injects `PORT` (8080 by default) and the server already listens on
`0.0.0.0:$PORT`.

## What has to be true first

- A Google Cloud project with **billing enabled**. Cloud Run does not run on the
  free Spark plan, so the Firebase project needs to be on Blaze with a billing
  account attached.
- You can open that project in the Cloud console. If `gcloud config set project`
  or the console says you need additional access, the account you are using does
  not own it and nothing below will work.
- These APIs enabled on the project: Cloud Run, Cloud Build, Artifact Registry,
  Secret Manager.

```bash
gcloud config set project PROJECT_ID
gcloud services enable \
  run.googleapis.com cloudbuild.googleapis.com \
  artifactregistry.googleapis.com secretmanager.googleapis.com
```

Cloud Run supports `me-central1` (Doha), the closest region to Sharjah, along
with `me-west1` (Tel Aviv) and the European regions.

## Environment variables

| Variable | Set where | Why |
| --- | --- | --- |
| `GEMINI_API_KEY` | runtime, as a secret | Live flight board and flight-status lookup. Without it those endpoints answer 503. |
| `VITE_GOOGLE_MAPS_API_KEY` | **build time**, as a build arg | Compiled into the browser bundle for the weather widget. Not a runtime variable. |
| `NODE_ENV` | runtime | `production` makes the server serve `dist/` instead of running Vite. |
| `PORT` | injected by Cloud Run | Do not set it yourself. |

The Maps key ends up in the public bundle by design. Restrict it in Google Cloud
to the Weather API and to your Cloud Run hostname (HTTP referrer), or it will
work for anyone who copies it.

## Deploy

Store the Gemini key first:

```bash
printf '%s' "$GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-
```

### Without the weather widget (no build args needed)

```bash
gcloud run deploy al-goroob-tourism \
  --source . \
  --region me-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```

The Dockerfile in the repo is used for the build. The weather widget will show
its unavailable state until the next path is used.

### With the weather widget

```bash
gcloud builds submit --config cloudbuild.yaml \
  --substitutions=_IMAGE=me-central1-docker.pkg.dev/PROJECT_ID/algoroob/app:latest,_VITE_GOOGLE_MAPS_API_KEY=YOUR_MAPS_KEY

gcloud run deploy al-goroob-tourism \
  --image me-central1-docker.pkg.dev/PROJECT_ID/algoroob/app:latest \
  --region me-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```

The Artifact Registry repository (`algoroob` above) has to exist first:

```bash
gcloud artifacts repositories create algoroob \
  --repository-format docker --location me-central1
```

The service account running the service needs `roles/secretmanager.secretAccessor`
on the secret. The default compute service account has it if it was granted
project-wide; otherwise add it explicitly.

`gcloud run deploy --source .` derives its upload ignore list from `.gitignore`,
which already excludes `.env` files. If you ever add credentials to a file that
`.gitignore` does not cover, add a `.gcloudignore` too.

## After the first deploy

1. Copy the service URL Cloud Run prints.
2. Firebase console -> Authentication -> Settings -> Authorized domains: add that
   hostname. Without it Google sign-in fails on the live site.
3. Smoke test:

```bash
curl https://SERVICE_URL/api/health
curl -o /dev/null -w '%{http_code}\n' https://SERVICE_URL/
curl -o /dev/null -w '%{http_code}\n' https://SERVICE_URL/admin
```

`/api/health` should report `"liveSearchConfigured": true` once the Gemini secret
is wired.

## Notes

- The runtime image carries only the four packages the server imports
  (express, dotenv, @google/genai, zod); the frontend packages are build-time
  only. `npm ci --omit=dev` comes to about 45 MB of `node_modules`.
- Scale-to-zero is the default, so the first request after idle pays a cold
  start of a few hundred milliseconds.
- If you would rather serve the SPA from the CDN, the alternative shape is
  Firebase Hosting for `dist/` with a rewrite of `/api/**` to this Cloud Run
  service. That keeps the static side cached at the edge and the API separate.
__AG_PAYLOAD_EOF__
