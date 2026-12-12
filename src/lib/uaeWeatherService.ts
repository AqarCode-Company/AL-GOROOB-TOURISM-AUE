import { useCallback, useEffect, useState } from 'react';
import type { Language } from './types.ts';

export type UaeDestinationId = 'sharjah' | 'dubai' | 'abu_dhabi' | 'ras_al_khaimah';

export interface UaeDestination {
  id: UaeDestinationId;
  nameEn: string;
  nameAr: string;
  subtitleEn: string;
  subtitleAr: string;
  latitude: number;
  longitude: number;
  timeZoneId: string;
}

export const UAE_DESTINATIONS: UaeDestination[] = [
  {
    id: 'sharjah',
    nameEn: 'Sharjah',
    nameAr: 'الشارقة',
    subtitleEn: 'Agency HQ',
    subtitleAr: 'المقر الرئيسي',
    latitude: 25.3463,
    longitude: 55.4209,
    timeZoneId: 'Asia/Dubai',
  },
  {
    id: 'dubai',
    nameEn: 'Dubai',
    nameAr: 'دبي',
    subtitleEn: 'DXB Hub',
    subtitleAr: 'مركز دبي',
    latitude: 25.2048,
    longitude: 55.2708,
    timeZoneId: 'Asia/Dubai',
  },
  {
    id: 'abu_dhabi',
    nameEn: 'Abu Dhabi',
    nameAr: 'أبوظبي',
    subtitleEn: 'Capital',
    subtitleAr: 'العاصمة',
    latitude: 24.4539,
    longitude: 54.3773,
    timeZoneId: 'Asia/Dubai',
  },
  {
    id: 'ras_al_khaimah',
    nameEn: 'Ras Al Khaimah',
    nameAr: 'رأس الخيمة',
    subtitleEn: 'Coast & Mountains',
    subtitleAr: 'الساحل والجبال',
    latitude: 25.7895,
    longitude: 55.9432,
    timeZoneId: 'Asia/Dubai',
  },
];

export interface UaeWeatherSnapshot {
  destinationId: UaeDestinationId;
  temperatureC: number | null;
  feelsLikeC: number | null;
  humidityPct: number | null;
  windKmh: number | null;
  uvIndex: number | null;
  conditionType: string;
  conditionTextEn: string;
  isDaytime: boolean;
  timeZoneId: string;
  observedAtIso: string;
  fetchedAtMs: number;
}

interface GoogleWeatherConditionResponse {
  currentTime?: string;
  timeZone?: { id?: string };
  isDaytime?: boolean;
  weatherCondition?: {
    type?: string;
    description?: { text?: string; languageCode?: string };
    iconBaseUri?: string;
  };
  temperature?: { degrees?: number; unit?: string };
  feelsLikeTemperature?: { degrees?: number; unit?: string };
  relativeHumidity?: number;
  uvIndex?: number;
  wind?: {
    speed?: { value?: number; unit?: string };
  };
  error?: {
    code?: number;
    status?: string;
    message?: string;
  };
}

const CONDITION_LABELS: Record<string, { en: string; ar: string }> = {
  CLEAR: { en: 'Clear Sky', ar: 'سماء صافية' },
  MOSTLY_CLEAR: { en: 'Mostly Clear', ar: 'صافٍ غالباً' },
  PARTLY_CLOUDY: { en: 'Partly Cloudy', ar: 'غائم جزئياً' },
  MOSTLY_CLOUDY: { en: 'Mostly Cloudy', ar: 'غائم غالباً' },
  CLOUDY: { en: 'Cloudy', ar: 'غائم' },
  WINDY: { en: 'Breezy & Windy', ar: 'رياح نشطة' },
  LIGHT_RAIN: { en: 'Light Rain', ar: 'أمطار خفيفة' },
  RAIN: { en: 'Rain', ar: 'ممطر' },
  HEAVY_RAIN: { en: 'Heavy Rain', ar: 'أمطار غزيرة' },
  LIGHT_RAIN_SHOWERS: { en: 'Light Showers', ar: 'زخات خفيفة' },
  RAIN_SHOWERS: { en: 'Rain Showers', ar: 'زخات مطر' },
  THUNDERSTORM: { en: 'Thunderstorm', ar: 'عاصفة رعدية' },
  FOG: { en: 'Foggy', ar: 'ضباب' },
  MIST: { en: 'Misty', ar: 'ضباب خفيف' },
  HAZE: { en: 'Hazy', ar: 'ضباب رملي خفيف' },
  DUST: { en: 'Dusty', ar: 'أجواء مغبرة' },
};

export function getWeatherConditionLabel(
  conditionType: string,
  fallbackEn: string,
  lang: Language,
): string {
  const mapped = CONDITION_LABELS[conditionType];
  if (mapped) return mapped[lang];
  if (lang === 'en' && fallbackEn) return fallbackEn;
  return fallbackEn || (lang === 'ar' ? 'أجواء مستقرة' : 'Clear');
}

const CACHE_TTL_MS = 10 * 60 * 1000;
const memoryWeatherCache = new Map<UaeDestinationId, UaeWeatherSnapshot>();
const inflightRequests = new Map<UaeDestinationId, Promise<UaeWeatherSnapshot>>();
const cacheListeners = new Set<() => void>();

function notifyCacheListeners() {
  cacheListeners.forEach((cb) => cb());
}

export async function fetchUaeDestinationWeather(
  destinationId: UaeDestinationId,
  forceRefresh = false,
): Promise<UaeWeatherSnapshot> {
  const existing = memoryWeatherCache.get(destinationId);
  if (!forceRefresh && existing && Date.now() - existing.fetchedAtMs < CACHE_TTL_MS) {
    return existing;
  }

  const inflight = inflightRequests.get(destinationId);
  if (inflight) {
    return inflight;
  }

  const dest = UAE_DESTINATIONS.find((d) => d.id === destinationId) ?? UAE_DESTINATIONS[0];
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }

  const promise = (async (): Promise<UaeWeatherSnapshot> => {
    const url = new URL('https://weather.googleapis.com/v1/currentConditions:lookup');
    url.searchParams.append('key', apiKey);
    url.searchParams.append('location.latitude', String(dest.latitude));
    url.searchParams.append('location.longitude', String(dest.longitude));
    url.searchParams.append('unitsSystem', 'METRIC');

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio',
      },
    });

    if (response.status === 429) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      throw new Error('QUOTA_EXCEEDED');
    }

    const payload = (await response.json().catch(() => null)) as GoogleWeatherConditionResponse | null;

    if (payload?.error?.status === 'RESOURCE_EXHAUSTED') {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      throw new Error('QUOTA_EXCEEDED');
    }

    if (!response.ok || !payload) {
      throw new Error(`WEATHER_HTTP_${response.status}`);
    }

    const snapshot: UaeWeatherSnapshot = {
      destinationId: dest.id,
      temperatureC:
        typeof payload.temperature?.degrees === 'number'
          ? Math.round(payload.temperature.degrees)
          : null,
      feelsLikeC:
        typeof payload.feelsLikeTemperature?.degrees === 'number'
          ? Math.round(payload.feelsLikeTemperature.degrees)
          : null,
      humidityPct:
        typeof payload.relativeHumidity === 'number' ? Math.round(payload.relativeHumidity) : null,
      windKmh:
        typeof payload.wind?.speed?.value === 'number' ? Math.round(payload.wind.speed.value) : null,
      uvIndex: typeof payload.uvIndex === 'number' ? Math.round(payload.uvIndex) : null,
      conditionType: payload.weatherCondition?.type || 'CLEAR',
      conditionTextEn: payload.weatherCondition?.description?.text || 'Clear',
      isDaytime: typeof payload.isDaytime === 'boolean' ? payload.isDaytime : isUaeDaytimeNow(),
      timeZoneId: payload.timeZone?.id || dest.timeZoneId,
      observedAtIso: payload.currentTime || new Date().toISOString(),
      fetchedAtMs: Date.now(),
    };

    memoryWeatherCache.set(dest.id, snapshot);
    notifyCacheListeners();
    return snapshot;
  })();

  inflightRequests.set(destinationId, promise);
  try {
    return await promise;
  } finally {
    inflightRequests.delete(destinationId);
  }
}

export function isUaeDaytimeNow(timeZone = 'Asia/Dubai'): boolean {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: 'numeric',
      hour12: false,
    }).formatToParts(new Date());
    const hourPart = parts.find((p) => p.type === 'hour')?.value;
    const hour = hourPart ? Number(hourPart) : 12;
    return hour >= 6 && hour < 18;
  } catch {
    return true;
  }
}

export function formatUaeLocalClock(
  now: Date,
  lang: Language,
  timeZone = 'Asia/Dubai',
  withSeconds = true,
): { timeText: string; dateText: string } {
  const locale = lang === 'ar' ? 'ar-AE' : 'en-GB';
  const timeText = new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
    hour12: true,
  }).format(now);

  const dateText = new Intl.DateTimeFormat(locale, {
    timeZone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(now);

  return { timeText, dateText };
}

export function useUaeWeather(destinationId: UaeDestinationId) {
  const [snapshot, setSnapshot] = useState<UaeWeatherSnapshot | null>(
    () => memoryWeatherCache.get(destinationId) ?? null,
  );
  const [loading, setLoading] = useState<boolean>(
    () => !memoryWeatherCache.has(destinationId),
  );
  const [error, setError] = useState<string | null>(null);

  const syncFromCache = useCallback(() => {
    const cached = memoryWeatherCache.get(destinationId) ?? null;
    setSnapshot(cached);
  }, [destinationId]);

  useEffect(() => {
    cacheListeners.add(syncFromCache);
    return () => {
      cacheListeners.delete(syncFromCache);
    };
  }, [syncFromCache]);

  const load = useCallback(
    async (force = false) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchUaeDestinationWeather(destinationId, force);
        setSnapshot(result);
      } catch (err) {
        const code = err instanceof Error ? err.message : 'WEATHER_UNAVAILABLE';
        setError(code);
      } finally {
        setLoading(false);
      }
    },
    [destinationId],
  );

  useEffect(() => {
    let active = true;
    const cached = memoryWeatherCache.get(destinationId);
    if (cached && Date.now() - cached.fetchedAtMs < CACHE_TTL_MS) {
      setSnapshot(cached);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    fetchUaeDestinationWeather(destinationId, false)
      .then((res) => {
        if (active) {
          setSnapshot(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'WEATHER_UNAVAILABLE');
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [destinationId]);

  return { snapshot, loading, error, refresh: () => load(true) };
}

export function useLiveClock(intervalMs = 1000): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}
