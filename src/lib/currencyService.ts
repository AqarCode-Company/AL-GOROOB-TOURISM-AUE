import type { Language } from './types.ts';

export const SUPPORTED_CURRENCIES = ['AED', 'USD', 'EUR', 'GBP', 'INR', 'SAR'] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export interface CurrencyMeta {
  code: SupportedCurrency;
  symbol: string;
  nameEn: string;
  nameAr: string;
  countryEn: string;
  countryAr: string;
}

export const CURRENCY_META: Record<SupportedCurrency, CurrencyMeta> = {
  AED: {
    code: 'AED',
    symbol: 'AED',
    nameEn: 'UAE Dirham',
    nameAr: 'درهم إماراتي',
    countryEn: 'United Arab Emirates',
    countryAr: 'الإمارات العربية المتحدة',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    nameEn: 'US Dollar',
    nameAr: 'دولار أمريكي',
    countryEn: 'United States',
    countryAr: 'الولايات المتحدة',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    nameEn: 'Euro',
    nameAr: 'يورو أوروبي',
    countryEn: 'Eurozone',
    countryAr: 'منطقة اليورو',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    nameEn: 'British Pound',
    nameAr: 'جنيه إسترليني',
    countryEn: 'United Kingdom',
    countryAr: 'المملكة المتحدة',
  },
  INR: {
    code: 'INR',
    symbol: '₹',
    nameEn: 'Indian Rupee',
    nameAr: 'روبية هندية',
    countryEn: 'India',
    countryAr: 'الهند',
  },
  SAR: {
    code: 'SAR',
    symbol: 'SAR',
    nameEn: 'Saudi Riyal',
    nameAr: 'ريال سعودي',
    countryEn: 'Saudi Arabia',
    countryAr: 'المملكة العربية السعودية',
  },
};

export interface LiveFxRatesResponse {
  base: SupportedCurrency;
  rates: Record<SupportedCurrency, number>;
  updatedUtc: string;
  nextUpdateUtc: string;
  provider: string;
  fetchedAtIso: string;
}

export async function fetchLiveFxRates(
  base: SupportedCurrency = 'AED',
  forceRefresh = false,
): Promise<LiveFxRatesResponse> {
  const params = new URLSearchParams({ base });
  if (forceRefresh) params.set('force', '1');

  const res = await fetch(`/api/fx/rates?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  if (text) {
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      throw new Error('Received invalid response from currency rate service.');
    }
  }

  if (!res.ok) {
    const errMsg =
      typeof parsed.error === 'string' && parsed.error.trim()
        ? parsed.error
        : 'Unable to fetch live currency exchange rates.';
    throw new Error(errMsg);
  }

  return parsed as unknown as LiveFxRatesResponse;
}

export function getCrossRate(
  from: SupportedCurrency,
  to: SupportedCurrency,
  ratesData: LiveFxRatesResponse,
): number {
  const fromRate = from === ratesData.base ? 1 : ratesData.rates[from];
  const toRate = to === ratesData.base ? 1 : ratesData.rates[to];
  if (!Number.isFinite(fromRate) || fromRate <= 0 || !Number.isFinite(toRate) || toRate <= 0) {
    return 0;
  }
  return toRate / fromRate;
}

export function convertCurrencyAmount(
  amount: number,
  from: SupportedCurrency,
  to: SupportedCurrency,
  ratesData: LiveFxRatesResponse,
): number {
  if (!Number.isFinite(amount) || amount < 0) return 0;
  return amount * getCrossRate(from, to, ratesData);
}

export function formatCurrencyValue(
  amount: number,
  currency: SupportedCurrency,
  lang: Language,
): string {
  const locale = lang === 'ar' ? 'ar-AE' : 'en-US';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export function formatExchangeRateUnit(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return '—';
  if (rate >= 10) return rate.toFixed(2);
  return rate.toFixed(4);
}
