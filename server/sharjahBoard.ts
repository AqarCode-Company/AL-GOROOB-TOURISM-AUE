// Live Sharjah Airport (SHJ) board, read from the airport's own public pages.
// The pages are server-rendered HTML, so no API key and no browser are needed.
// Nothing here invents data: a flight that is not on the board is reported as
// not on the board.

import https from 'node:https';
import zlib from 'node:zlib';

export const SHJ_BOARD_URLS = {
  arrivals: 'https://www.sharjahairport.ae/en/traveller/flight-information/passenger-arrivals/',
  departures: 'https://www.sharjahairport.ae/en/traveller/flight-information/passenger-departures/',
} as const;

export type ShjDirection = keyof typeof SHJ_BOARD_URLS;

const USER_AGENT =
  'Mozilla/5.0 (compatible; AlGoroobTourism/1.0; +https://al-goroob-tourism.vercel.app)';

const STATUS_VALUES = [
  'On Time',
  'Landed',
  'Delayed',
  'Scheduled',
  'In Air',
  'Departed',
  'Boarding',
  'Cancelled',
  'Unknown',
] as const;

export type ShjStatus = (typeof STATUS_VALUES)[number];

export interface ShjBoardRow {
  flightNumber: string;
  airline: string;
  city: string;
  scheduledTime: string;
  estimatedTime: string;
  statusText: string;
  status: ShjStatus;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#0*39;/g, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function clean(value: string): string {
  return decodeEntities(value.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function mapStatus(text: string): ShjStatus {
  const t = text.toLowerCase();
  if (t.includes('cancel')) return 'Cancelled';
  if (t.includes('arrived') || t.includes('landed')) return 'Landed';
  if (t.includes('departed') || t.includes('took off')) return 'Departed';
  if (t.includes('boarding')) return 'Boarding';
  if (t.includes('delay')) return 'Delayed';
  if (t.includes('in air') || t.includes('en route')) return 'In Air';
  if (t.includes('on time')) return 'On Time';
  if (t.includes('estimated') || t.includes('expected')) return 'On Time';
  if (t.includes('scheduled')) return 'Scheduled';
  return 'Unknown';
}

function timeFromStatus(text: string): string {
  const match = text.match(/\b([0-2]?\d:[0-5]\d)\b/);
  return match ? match[1].padStart(5, '0') : '';
}

/** The board keeps today, yesterday and tomorrow in separate panes; only today counts. */
function todayPane(html: string): string {
  const start = html.search(/<div class="tab-pane active cf" id="today"/);
  if (start < 0) return html;
  const rest = html.slice(start);
  const next = rest.slice(1).search(/<div class="tab-pane[^"]*" id="/);
  return next < 0 ? rest : rest.slice(0, next + 1);
}

export function parseShjBoard(html: string): ShjBoardRow[] {
  const pane = todayPane(html);
  const blocks = pane.split('<div class="flight-item-detail cf"').slice(1);
  const rows: ShjBoardRow[] = [];
  const seen = new Set<string>();

  for (const block of blocks) {
    const pick = (pattern: RegExp): string => {
      const match = block.match(pattern);
      return match ? clean(match[1]) : '';
    };

    const flightNumber = pick(/class="fl-number">([\s\S]*?)<\/span>/);
    const airline = pick(/class="fl-name">([\s\S]*?)<\/h2>/);
    const city = pick(/class="orgin fi-plane">([\s\S]*?)<\/div>/);
    const scheduledTime = pick(/class="eta fi-location">([\s\S]*?)<\/div>/);
    const statusText = pick(/class="[^"]*status-note">([\s\S]*?)<\/span>/);

    if (!flightNumber || !/^[A-Z0-9]{2}\s?\d{1,5}$/i.test(flightNumber)) continue;

    const key = `${flightNumber}|${city}|${scheduledTime}`;
    if (seen.has(key)) continue;
    seen.add(key);

    rows.push({
      flightNumber: flightNumber.replace(/\s+/g, ' ').toUpperCase(),
      airline: airline || 'Unknown airline',
      city: city || '',
      scheduledTime: /^\d{1,2}:\d{2}$/.test(scheduledTime)
        ? scheduledTime.padStart(5, '0')
        : scheduledTime,
      estimatedTime: timeFromStatus(statusText),
      statusText,
      status: mapStatus(statusText),
    });
  }

  rows.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
  return rows;
}

// The board pages are ~760 KB and take several seconds from the UAE, so one
// fetch is shared by the board route and the single-flight lookup.
const PAGE_TTL_MS = 45_000;
const pageCache = new Map<ShjDirection, { expiresAt: number; html: string }>();
const inFlight = new Map<ShjDirection, Promise<string>>();

/**
 * Plain GET with the lenient HTTP parser. The airport's pages carry a malformed
 * Content-Security-Policy header (stray whitespace) that strict parsers reject,
 * which is what made the deployed function fail while the page loads fine in a
 * browser and in curl.
 */
function requestHtml(url: string, redirectsLeft = 3): Promise<string> {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const req = https.request(
      {
        hostname: target.hostname,
        path: `${target.pathname}${target.search}`,
        method: 'GET',
        headers: {
          'user-agent': USER_AGENT,
          accept: 'text/html,application/xhtml+xml',
          'accept-encoding': 'identity',
          connection: 'close',
        },
        insecureHTTPParser: true,
        timeout: 25_000,
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && res.headers.location && redirectsLeft > 0) {
          res.resume();
          resolve(requestHtml(new URL(res.headers.location, url).toString(), redirectsLeft - 1));
          return;
        }
        if (status < 200 || status >= 300) {
          res.resume();
          reject(new Error(`Sharjah Airport board answered ${status}`));
          return;
        }
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('error', reject);
        res.on('end', () => {
          const body = Buffer.concat(chunks);
          const encoding = String(res.headers['content-encoding'] ?? '');
          try {
            resolve(
              encoding.includes('gzip')
                ? zlib.gunzipSync(body).toString('utf8')
                : body.toString('utf8'),
            );
          } catch (error) {
            reject(error);
          }
        });
      },
    );
    req.on('timeout', () => req.destroy(new Error('Sharjah Airport board timed out')));
    req.on('error', reject);
    req.end();
  });
}

async function fetchBoardHtml(direction: ShjDirection): Promise<string> {
  const cached = pageCache.get(direction);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.html;
  }

  const running = inFlight.get(direction);
  if (running) {
    return running;
  }

  const task = (async () => {
    let html: string;
    try {
      html = await requestHtml(SHJ_BOARD_URLS[direction]);
    } catch (strictError) {
      // Node's fetch parser rejects the airport's malformed Content-Security-Policy
      // header; the lenient parser tolerates it, so try that before giving up.
      html = await fetch(SHJ_BOARD_URLS[direction], {
        headers: { 'user-agent': USER_AGENT, accept: 'text/html' },
        signal: AbortSignal.timeout(25_000),
        cache: 'no-store',
      }).then(async (response) => {
        if (!response.ok) {
          throw new Error(`Sharjah Airport board answered ${response.status} (${String(strictError)})`);
        }
        return response.text();
      });
    }
    pageCache.set(direction, { expiresAt: Date.now() + PAGE_TTL_MS, html });
    return html;
  })();

  inFlight.set(direction, task);
  try {
    return await task;
  } finally {
    inFlight.delete(direction);
  }
}

function uaeNow(): { isoDate: string; localTime: string } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dubai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return {
    isoDate: `${get('year')}-${get('month')}-${get('day')}`,
    localTime: `${get('hour')}:${get('minute')}`,
  };
}

export async function fetchShjBoard(direction: ShjDirection) {
  const html = await fetchBoardHtml(direction);
  const rows = parseShjBoard(html);
  const { isoDate, localTime } = uaeNow();
  const label = direction === 'arrivals' ? 'arrivals' : 'departures';

  return {
    airportCode: 'SHJ',
    airportNameEn: 'Sharjah International Airport',
    direction,
    uaeLocalTime: `${localTime} GST (${isoDate})`,
    summaryEn: `${rows.length} flights on Sharjah Airport's ${label} board for today, published by the airport.`,
    summaryAr: `${rows.length} رحلة على لوحة ${direction === 'arrivals' ? 'الوصول' : 'المغادرة'} في مطار الشارقة لهذا اليوم، حسب بيانات المطار.`,
    flights: rows.map((row) => ({
      flightNumber: row.flightNumber,
      airline: row.airline,
      iataRouteCode: '',
      cityEn: row.city,
      cityAr: '',
      scheduledTime: row.scheduledTime,
      estimatedTime: row.estimatedTime,
      status: row.status,
      terminalOrGate: '',
      notesEn: row.statusText,
      notesAr: '',
    })),
    sources: [{ title: `Sharjah Airport — ${label}`, uri: SHJ_BOARD_URLS[direction] }],
  };
}

function emptyFlightPayload(
  flightNumber: string,
  status: ShjStatus,
  summaryEn: string,
  summaryAr: string,
  sources: { title: string; uri: string }[],
) {
  return {
    flightNumber,
    airline: '',
    aircraft: '',
    originCode: '',
    originCityEn: '',
    originCityAr: '',
    destinationCode: '',
    destinationCityEn: '',
    destinationCityAr: '',
    scheduledDeparture: '',
    estimatedDeparture: '',
    scheduledArrival: '',
    estimatedArrival: '',
    status,
    terminal: '',
    gate: '',
    baggageBelt: '',
    delayMinutes: null,
    summaryEn,
    summaryAr,
    sources,
  };
}

export async function fetchShjFlightStatus(flightNumber: string, requestedDate?: string) {
  const wanted = flightNumber.replace(/\s+/g, '').toUpperCase();
  const today = uaeNow().isoDate;

  // The airport publishes only today's board, so a lookup for another date has
  // no source to answer from and says so instead of borrowing today's rows.
  if (requestedDate && requestedDate !== today) {
    return emptyFlightPayload(
      flightNumber.toUpperCase(),
      'Unknown',
      `Sharjah Airport publishes only today's board (${today}), so there is no board data for ${requestedDate}.`,
      `ينشر مطار الشارقة لوحة اليوم فقط (${today})، لذلك لا تتوفر بيانات عن ${requestedDate}.`,
      [
        { title: 'Sharjah Airport — arrivals', uri: SHJ_BOARD_URLS.arrivals },
        { title: 'Sharjah Airport — departures', uri: SHJ_BOARD_URLS.departures },
      ],
    );
  }

  const directions: ShjDirection[] = ['arrivals', 'departures'];

  // Both pages are read at once; a page that fails is simply not consulted.
  const boards = await Promise.all(
    directions.map(async (direction) => {
      try {
        return { direction, rows: parseShjBoard(await fetchBoardHtml(direction)) };
      } catch {
        return { direction, rows: [] as ShjBoardRow[] };
      }
    }),
  );

  for (const { direction, rows } of boards) {
    const row = rows.find(
      (candidate) => candidate.flightNumber.replace(/\s+/g, '').toUpperCase() === wanted,
    );
    if (!row) continue;

    const isArrival = direction === 'arrivals';
    const board = isArrival ? 'arrivals' : 'departures';
    return {
      flightNumber: row.flightNumber,
      airline: row.airline,
      aircraft: '',
      originCode: '',
      originCityEn: isArrival ? row.city : 'Sharjah',
      originCityAr: '',
      destinationCode: '',
      destinationCityEn: isArrival ? 'Sharjah' : row.city,
      destinationCityAr: '',
      scheduledDeparture: isArrival ? '' : row.scheduledTime,
      estimatedDeparture: isArrival ? '' : row.estimatedTime,
      scheduledArrival: isArrival ? row.scheduledTime : '',
      estimatedArrival: isArrival ? row.estimatedTime : '',
      status: row.status,
      terminal: '',
      gate: '',
      baggageBelt: '',
      delayMinutes: null,
      summaryEn: `Sharjah Airport's ${board} board lists ${row.flightNumber} (${row.airline}) ${
        isArrival ? `from ${row.city}` : `to ${row.city}`
      }, scheduled ${row.scheduledTime}${row.statusText ? `, ${row.statusText}` : ''}.`,
      summaryAr: `تظهر رحلة ${row.flightNumber} في لوحة ${board === 'arrivals' ? 'الوصول' : 'المغادرة'} بمطار الشارقة، الوقت المجدول ${row.scheduledTime}.`,
      sources: [{ title: `Sharjah Airport — ${board}`, uri: SHJ_BOARD_URLS[direction] }],
    };
  }

  return emptyFlightPayload(
    flightNumber.toUpperCase(),
    'Unknown',
    `${flightNumber.toUpperCase()} is not on Sharjah Airport's arrivals or departures board for ${today}.`,
    `لا تظهر الرحلة ${flightNumber.toUpperCase()} في لوحة الوصول أو المغادرة بمطار الشارقة بتاريخ ${today}.`,
    [
      { title: 'Sharjah Airport — arrivals', uri: SHJ_BOARD_URLS.arrivals },
      { title: 'Sharjah Airport — departures', uri: SHJ_BOARD_URLS.departures },
    ],
  );
}
