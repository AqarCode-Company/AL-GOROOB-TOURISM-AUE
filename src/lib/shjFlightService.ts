import type { Language } from './types.ts';

export type FlightDirection = 'arrivals' | 'departures';

export type FlightStatusCode =
  | 'On Time'
  | 'Landed'
  | 'Delayed'
  | 'Scheduled'
  | 'In Air'
  | 'Departed'
  | 'Boarding'
  | 'Cancelled'
  | 'Unknown';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ShjBoardFlight {
  flightNumber: string;
  airline: string;
  iataRouteCode: string;
  cityEn: string;
  cityAr: string;
  scheduledTime: string;
  estimatedTime: string;
  status: FlightStatusCode;
  terminalOrGate: string;
  notesEn: string;
  notesAr: string;
}

export interface ShjBoardResponse {
  airportCode: string;
  airportNameEn: string;
  direction: FlightDirection;
  uaeLocalTime: string;
  summaryEn: string;
  summaryAr: string;
  flights: ShjBoardFlight[];
  observedAtIso: string;
  sources: GroundingSource[];
}

export interface SingleFlightStatusResponse {
  flightNumber: string;
  airline: string;
  aircraft: string;
  originCode: string;
  originCityEn: string;
  originCityAr: string;
  destinationCode: string;
  destinationCityEn: string;
  destinationCityAr: string;
  scheduledDeparture: string;
  estimatedDeparture: string;
  scheduledArrival: string;
  estimatedArrival: string;
  status: FlightStatusCode;
  terminal: string;
  gate: string;
  baggageBelt: string;
  delayMinutes: number | null;
  summaryEn: string;
  summaryAr: string;
  queriedDate: string;
  observedAtIso: string;
  sources: GroundingSource[];
}

export class FlightApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, message: string, code: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      throw new FlightApiError(res.status, 'Received invalid response from flight status server.', 'INVALID_RESPONSE');
    }
  }

  if (!res.ok) {
    const errMsg =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : 'Unable to fetch live flight information right now.';
    const errCode = typeof data.code === 'string' ? data.code : 'HTTP_ERROR';
    throw new FlightApiError(res.status, errMsg, errCode);
  }

  return data as T;
}

export async function fetchShjBoard(
  direction: FlightDirection,
  forceRefresh = false,
): Promise<ShjBoardResponse> {
  const params = new URLSearchParams({ direction });
  if (forceRefresh) params.set('force', '1');

  const res = await fetch(`/api/flights/shj-board?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  return parseJsonOrThrow<ShjBoardResponse>(res);
}

export async function fetchFlightStatus(
  flightNumber: string,
  date?: string,
  forceRefresh = false,
): Promise<SingleFlightStatusResponse> {
  const params = new URLSearchParams({ flight: flightNumber.trim().toUpperCase() });
  if (date?.trim()) params.set('date', date.trim());
  if (forceRefresh) params.set('force', '1');

  const res = await fetch(`/api/flights/status?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  return parseJsonOrThrow<SingleFlightStatusResponse>(res);
}

const STATUS_LABELS: Record<FlightStatusCode, { en: string; ar: string }> = {
  'On Time': { en: 'On Time', ar: 'في الموعد' },
  Landed: { en: 'Landed', ar: 'هبطت' },
  Delayed: { en: 'Delayed', ar: 'متأخرة' },
  Scheduled: { en: 'Scheduled', ar: 'مجدولة' },
  'In Air': { en: 'In Air', ar: 'في الجو' },
  Departed: { en: 'Departed', ar: 'أقلعت' },
  Boarding: { en: 'Boarding', ar: 'صعود الطائرة' },
  Cancelled: { en: 'Cancelled', ar: 'ملغاة' },
  Unknown: { en: 'Unconfirmed', ar: 'غير مؤكد' },
};

export function formatFlightStatusLabel(status: FlightStatusCode, lang: Language): string {
  return (STATUS_LABELS[status] ?? STATUS_LABELS.Unknown)[lang];
}

export function getFlightStatusTone(status: FlightStatusCode): string {
  switch (status) {
    case 'On Time':
    case 'Landed':
      return 'text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border-emerald-500/25';
    case 'Boarding':
    case 'In Air':
    case 'Departed':
      return 'text-[#163B55] dark:text-[#C6A36A] bg-[#527F83]/10 dark:bg-[#C6A36A]/10 border-[#527F83]/30 dark:border-[#C6A36A]/30';
    case 'Delayed':
      return 'text-amber-700 dark:text-amber-300 bg-amber-500/10 border-amber-500/30';
    case 'Cancelled':
      return 'text-red-700 dark:text-red-300 bg-red-500/10 border-red-500/30';
    default:
      return 'text-slate-700 dark:text-slate-300 bg-slate-500/10 border-slate-500/25';
  }
}

export function getFlightStatusErrorMessage(err: unknown, lang: Language): string {
  const isAr = lang === 'ar';
  if (err instanceof FlightApiError) {
    if (err.code === 'MISSING_GEMINI_API_KEY') {
      return isAr
        ? 'يتطلب تتبع الرحلات المباشر تهيئة مفتاح البحث الحي (GEMINI_API_KEY) على الخادم.'
        : 'Live flight telemetry requires GEMINI_API_KEY to be configured on the server.';
    }
    if (err.code === 'RATE_LIMITED') {
      return isAr
        ? 'تم الوصول للحد المؤقت لاستعلامات الرحلات الحية. يرجى المحاولة بعد لحظات.'
        : 'Live flight search quota temporarily reached. Please retry in a moment.';
    }
    if (err.code === 'INVALID_FLIGHT_NUMBER') {
      return isAr
        ? 'يرجى إدخال رمز رحلة صحيح مثل G9101 أو EK5 أو FZ18.'
        : 'Enter a valid flight code such as G9101, EK5, or FZ18.';
    }
    return err.message;
  }
  return isAr
    ? 'تعذر الاتصال بخدمة متابعة الرحلات المباشرة حالياً. يرجى المحاولة مرة أخرى.'
    : 'Unable to reach live flight tracking right now. Please try again.';
}
