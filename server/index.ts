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

  return app;
}

const isServerless = process.env.VERCEL === '1';

if (!isServerless) {
  createApp()
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Al Goroob Tourism server listening on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

export { createApp };
