import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeftRight,
  ArrowRight,
  Banknote,
  Clock,
  RefreshCw,
} from 'lucide-react';
import {
  AlertBanner,
  Button,
  CopyButton,
  FormField,
  MOTION_EASE,
  SelectField,
  SkeletonBlock,
  SPRING_SNAPPY,
  TextInput,
} from '../ui/index.ts';
import {
  CURRENCY_META,
  SUPPORTED_CURRENCIES,
  convertCurrencyAmount,
  fetchLiveFxRates,
  formatCurrencyValue,
  formatExchangeRateUnit,
  getCrossRate,
  type LiveFxRatesResponse,
  type SupportedCurrency,
} from '../../lib/currencyService.ts';
import type { Language, ServiceSlug } from '../../lib/types.ts';

export interface BudgetInquiryPrefill {
  service: ServiceSlug;
  budgetText: string;
  notes: string;
}

interface CurrencyConverterWidgetProps {
  lang: Language;
  defaultFrom?: SupportedCurrency;
  defaultTo?: SupportedCurrency;
  onUseBudgetQuote?: (prefill: BudgetInquiryPrefill) => void;
}

const QUICK_AMOUNTS = ['100', '500', '1000', '5000', '10000'];

export function CurrencyConverterWidget({
  lang,
  defaultFrom = 'AED',
  defaultTo = 'USD',
  onUseBudgetQuote,
}: CurrencyConverterWidgetProps) {
  const isAr = lang === 'ar';

  const [amountInput, setAmountInput] = useState('1000');
  const [fromCurrency, setFromCurrency] = useState<SupportedCurrency>(defaultFrom);
  const [toCurrency, setToCurrency] = useState<SupportedCurrency>(defaultTo);
  const [ratesData, setRatesData] = useState<LiveFxRatesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadRates = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await fetchLiveFxRates('AED', forceRefresh);
      setRatesData(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر جلب أسعار الصرف المباشرة حالياً. يرجى المحاولة مرة أخرى.'
            : 'Unable to fetch live exchange rates right now. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }, [isAr]);

  useEffect(() => {
    void loadRates(false);
  }, [loadRates]);

  const numericAmount = useMemo(() => {
    const parsed = Number(amountInput);
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return Math.min(parsed, 1_000_000_000);
  }, [amountInput]);

  const convertedAmount = useMemo(() => {
    if (!ratesData) return 0;
    return convertCurrencyAmount(numericAmount, fromCurrency, toCurrency, ratesData);
  }, [numericAmount, fromCurrency, toCurrency, ratesData]);

  const directRate = useMemo(() => {
    if (!ratesData) return 0;
    return getCrossRate(fromCurrency, toCurrency, ratesData);
  }, [fromCurrency, toCurrency, ratesData]);

  const inverseRate = useMemo(() => {
    if (!ratesData) return 0;
    return getCrossRate(toCurrency, fromCurrency, ratesData);
  }, [fromCurrency, toCurrency, ratesData]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const formattedTarget = useMemo(
    () => formatCurrencyValue(convertedAmount, toCurrency, lang),
    [convertedAmount, toCurrency, lang],
  );

  const formattedSource = useMemo(
    () => formatCurrencyValue(numericAmount, fromCurrency, lang),
    [numericAmount, fromCurrency, lang],
  );

  const currencyOptions = useMemo(
    () =>
      SUPPORTED_CURRENCIES.map((code) => {
        const meta = CURRENCY_META[code];
        return {
          code,
          label: `${code} · ${isAr ? meta.nameAr : meta.nameEn}`,
        };
      }),
    [isAr],
  );

  const handleUseBudget = () => {
    if (!onUseBudgetQuote || !ratesData) return;
    const aedEquivalent = formatCurrencyValue(
      convertCurrencyAmount(numericAmount, fromCurrency, 'AED', ratesData),
      'AED',
      lang,
    );
    const notes = isAr
      ? `ميزانية السفر التقديرية: ${formattedSource} (حوالي ${formattedTarget} / ${aedEquivalent})`
      : `Estimated travel budget: ${formattedSource} (~${formattedTarget} / ${aedEquivalent})`;

    onUseBudgetQuote({
      service: 'holiday_package',
      budgetText: `${fromCurrency} ${numericAmount.toLocaleString('en-US')}`,
      notes,
    });
  };

  return (
    <div
      id="currency-converter"
      className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm"
    >
      {/* Navy & Gold Header */}
      <div className="bg-[#10243A] dark:bg-[#0B1726] text-white px-5 sm:px-8 py-6 border-b border-white/10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#C6A36A]">
              <Banknote className="w-4 h-4 shrink-0" />
              <span>
                {isAr
                  ? 'أسعار الصرف المباشرة للمسافرين · الشارقة والإمارات'
                  : 'Live Traveler Foreign Exchange Desk · Sharjah & UAE'}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-semibold text-white">
              {isAr
                ? 'محوّل العملات الفوري (AED · USD · EUR · GBP · INR · SAR)'
                : 'Real-Time Currency Converter (AED · USD · EUR · GBP · INR · SAR)'}
            </h3>
            <p className="text-xs sm:text-sm text-white/75 max-w-2xl leading-relaxed">
              {isAr
                ? 'حوّل ميزانية رحلتك وحجوزاتك الفندقية بين الدرهم الإماراتي والعملات العالمية الرئيسية بأسعار صرف محدثة لحظياً.'
                : 'Convert trip budgets, hotel deposits, and package estimates across UAE Dirham and major visitor currencies with live mid-market exchange rates.'}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-auto">
            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => void loadRates(true)}
              className="border-white/25 text-white hover:bg-white/10 dark:border-white/25 dark:text-white"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{isAr ? 'تحديث الأسعار' : 'Refresh Rates'}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-8 space-y-8">
        {loading && !ratesData ? (
          <div className="space-y-4" aria-busy="true">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <SkeletonBlock className="h-16 md:col-span-4 rounded-lg" />
              <SkeletonBlock className="h-16 md:col-span-3 rounded-lg" />
              <SkeletonBlock className="h-16 md:col-span-2 rounded-lg" />
              <SkeletonBlock className="h-16 md:col-span-3 rounded-lg" />
            </div>
            <SkeletonBlock className="h-28 w-full rounded-xl" />
          </div>
        ) : errorMsg && !ratesData ? (
          <div className="space-y-4">
            <AlertBanner tone="warning" message={errorMsg} />
            <Button variant="outline" size="sm" onClick={() => void loadRates(true)}>
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
            </Button>
          </div>
        ) : (
          <>
            {errorMsg && <AlertBanner tone="warning" message={errorMsg} />}

            {/* Inputs Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-4">
                <FormField label={isAr ? 'المبلغ' : 'Amount'} htmlFor="fx-amount-input">
                  <TextInput
                    id="fx-amount-input"
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="1000"
                    dir="ltr"
                    className="font-mono tabular-nums font-semibold"
                  />
                </FormField>
              </div>

              <div className="lg:col-span-3">
                <FormField label={isAr ? 'من عملة' : 'From Currency'} htmlFor="fx-from-select">
                  <SelectField
                    id="fx-from-select"
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value as SupportedCurrency)}
                  >
                    {currencyOptions.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </SelectField>
                </FormField>
              </div>

              <div className="lg:col-span-2 flex justify-stretch lg:justify-center">
                <motion.button
                  type="button"
                  onClick={handleSwap}
                  whileTap={{ scale: 0.96 }}
                  transition={SPRING_SNAPPY}
                  aria-label={isAr ? 'تبديل العملتين' : 'Swap currencies'}
                  className="w-full lg:w-auto min-h-[42px] px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7F4ED] dark:bg-[#0D1B2C] text-[#10243A] dark:text-[#C6A36A] hover:border-[#C6A36A] inline-flex items-center justify-center gap-2 text-xs font-semibold transition-colors"
                >
                  <ArrowLeftRight className="w-4 h-4 shrink-0" />
                  <span className="lg:hidden">{isAr ? 'تبديل العملتين' : 'Swap Currencies'}</span>
                </motion.button>
              </div>

              <div className="lg:col-span-3">
                <FormField label={isAr ? 'إلى عملة' : 'To Currency'} htmlFor="fx-to-select">
                  <SelectField
                    id="fx-to-select"
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value as SupportedCurrency)}
                  >
                    {currencyOptions.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.label}
                      </option>
                    ))}
                  </SelectField>
                </FormField>
              </div>
            </div>

            {/* Quick Budget Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {isAr ? 'مبالغ سريعة:' : 'Quick amounts:'}
              </span>
              {QUICK_AMOUNTS.map((val) => {
                const active = amountInput === val;
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmountInput(val)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono tabular-nums font-semibold transition-colors ${
                      active
                        ? 'bg-[#10243A] text-white border-[#10243A] dark:bg-[#C6A36A] dark:text-[#10243A] dark:border-[#C6A36A]'
                        : 'bg-[#F7F4ED] dark:bg-[#0D1B2C] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-[#C6A36A]'
                    }`}
                  >
                    {Number(val).toLocaleString('en-US')}
                  </button>
                );
              })}
            </div>

            {/* Conversion Output Surface */}
            {ratesData && (
              <motion.div
                key={`${fromCurrency}-${toCurrency}`}
                initial={{ opacity: 0.7, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: MOTION_EASE }}
                className="rounded-xl bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">{formattedSource}</span>
                    <span className="mx-1.5">=</span>
                    <span>
                      {isAr ? CURRENCY_META[toCurrency].nameAr : CURRENCY_META[toCurrency].nameEn}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-3xl sm:text-4xl font-semibold text-[#10243A] dark:text-white font-mono tabular-nums tracking-tight">
                      {formattedTarget}
                    </p>
                    <CopyButton
                      value={convertedAmount.toFixed(2)}
                      lang={lang}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono tabular-nums text-[#527F83] dark:text-[#C6A36A]">
                    <span>
                      1 {fromCurrency} = {formatExchangeRateUnit(directRate)} {toCurrency}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      1 {toCurrency} = {formatExchangeRateUnit(inverseRate)} {fromCurrency}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
                  {onUseBudgetQuote && (
                    <Button variant="gold" size="md" onClick={handleUseBudget}>
                      <span>{isAr ? 'تخطيط رحلة بهذه الميزانية' : 'Plan Trip With This Budget'}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </Button>
                  )}
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {isAr ? 'آخر تحديث:' : 'Updated:'} {ratesData.updatedUtc}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* All 6 Supported Currencies Matrix */}
            {ratesData && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#10243A] dark:text-slate-200">
                    {isAr
                      ? `المكافئ الفوري بجميع العملات الست (${fromCurrency} ${numericAmount.toLocaleString('en-US')})`
                      : `Live Equivalents Across All 6 Currencies (${fromCurrency} ${numericAmount.toLocaleString('en-US')})`}
                  </span>
                  <span>{ratesData.provider}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {SUPPORTED_CURRENCIES.map((code) => {
                    const meta = CURRENCY_META[code];
                    const rowValue = convertCurrencyAmount(numericAmount, fromCurrency, code, ratesData);
                    const unitRate = getCrossRate(fromCurrency, code, ratesData);
                    const isSelectedTarget = code === toCurrency;
                    const isSource = code === fromCurrency;

                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setToCurrency(code)}
                        className={`text-start p-4 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                          isSelectedTarget
                            ? 'bg-[#10243A] text-white border-[#C6A36A] dark:bg-[#163B55]'
                            : 'bg-white dark:bg-[#0D1B2C] text-[#10243A] dark:text-white border-slate-200 dark:border-slate-800 hover:border-[#C6A36A]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-mono text-sm font-semibold ${
                                isSelectedTarget
                                  ? 'text-[#C6A36A]'
                                  : 'text-[#10243A] dark:text-[#C6A36A]'
                              }`}
                            >
                              {code}
                            </span>
                            <span
                              className={`text-xs truncate ${
                                isSelectedTarget
                                  ? 'text-white/80'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {isAr ? meta.nameAr : meta.nameEn}
                            </span>
                          </div>
                          <p
                            className={`text-[11px] font-mono tabular-nums mt-1 ${
                              isSelectedTarget
                                ? 'text-white/70'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {isSource
                              ? isAr
                                ? 'العملة الأساسية المختارة'
                                : 'Selected base currency'
                              : `1 ${fromCurrency} = ${formatExchangeRateUnit(unitRate)} ${code}`}
                          </p>
                        </div>

                        <span className="font-mono tabular-nums text-sm sm:text-base font-semibold shrink-0">
                          {formatCurrencyValue(rowValue, code, lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
