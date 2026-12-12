import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Luggage,
  MessageCircle,
  Plane,
  PlaneLanding,
  PlaneTakeoff,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  AlertBanner,
  AnimatedTabs,
  Button,
  FormField,
  MOTION_EASE,
  SearchInput,
  SkeletonBlock,
  TextInput,
} from '../ui/index.ts';
import {
  fetchFlightStatus,
  fetchShjBoard,
  FlightApiError,
  formatFlightStatusLabel,
  getFlightStatusErrorMessage,
  getFlightStatusTone,
  type FlightDirection,
  type ShjBoardFlight,
  type ShjBoardResponse,
  type SingleFlightStatusResponse,
} from '../../lib/shjFlightService.ts';
import { buildSafeWhatsappUrl } from '../../lib/validation.ts';
import type { BusinessSettings, Language, ServiceSlug } from '../../lib/types.ts';

export type FlightTrackerTab = 'board' | 'lookup';

export interface FlightAssistancePrefill {
  service: ServiceSlug;
  destination: string;
  notes: string;
}

interface ShjFlightTrackerWidgetProps {
  lang: Language;
  settings: BusinessSettings;
  defaultTab?: FlightTrackerTab;
  onRequestFlightAssistance?: (prefill: FlightAssistancePrefill) => void;
}

const SAMPLE_FLIGHTS = ['G9101', 'G9532', 'EK5', 'FZ18'];

function getUaeTodayDate(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dubai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function ShjFlightTrackerWidget({
  lang,
  settings,
  defaultTab = 'board',
  onRequestFlightAssistance,
}: ShjFlightTrackerWidgetProps) {
  const isAr = lang === 'ar';

  const [activeTab, setActiveTab] = useState<FlightTrackerTab>(defaultTab);

  // SHJ Board state
  const [direction, setDirection] = useState<FlightDirection>('arrivals');
  const [boardData, setBoardData] = useState<ShjBoardResponse | null>(null);
  const [boardLoading, setBoardLoading] = useState(false);
  const [boardError, setBoardError] = useState('');
  const [boardErrorCode, setBoardErrorCode] = useState('');
  const [boardFilter, setBoardFilter] = useState('');

  // Single flight lookup state
  const [flightCodeInput, setFlightCodeInput] = useState('');
  const [flightDateInput, setFlightDateInput] = useState<string>(() => getUaeTodayDate());
  const [lookupResult, setLookupResult] = useState<SingleFlightStatusResponse | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  const loadBoard = useCallback(
    async (dir: FlightDirection, forceRefresh = false) => {
      setBoardLoading(true);
      setBoardError('');
      setBoardErrorCode('');
      try {
        const res = await fetchShjBoard(dir, forceRefresh);
        setBoardData(res);
      } catch (err) {
        setBoardError(getFlightStatusErrorMessage(err, lang));
        if (err instanceof FlightApiError) {
          setBoardErrorCode(err.code);
        }
      } finally {
        setBoardLoading(false);
      }
    },
    [lang],
  );

  useEffect(() => {
    if (activeTab === 'board') {
      loadBoard(direction, false);
    }
  }, [activeTab, direction, loadBoard]);

  const filteredFlights = useMemo(() => {
    const rows = boardData?.flights ?? [];
    const q = boardFilter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((f) => {
      return (
        f.flightNumber.toLowerCase().includes(q) ||
        f.airline.toLowerCase().includes(q) ||
        f.iataRouteCode.toLowerCase().includes(q) ||
        f.cityEn.toLowerCase().includes(q) ||
        f.cityAr.toLowerCase().includes(q)
      );
    });
  }, [boardData, boardFilter]);

  const runFlightLookup = async (codeOverride?: string, forceRefresh = false) => {
    const rawCode = (codeOverride ?? flightCodeInput).trim().toUpperCase();
    if (codeOverride) setFlightCodeInput(rawCode);
    setLookupError('');
    if (!rawCode) {
      setLookupError(
        isAr
          ? 'يرجى إدخال رمز الرحلة مثل G9101 أو EK5.'
          : 'Please enter a flight number such as G9101 or EK5.',
      );
      return;
    }

    setLookupLoading(true);
    try {
      const data = await fetchFlightStatus(rawCode, flightDateInput, forceRefresh);
      setLookupResult(data);
    } catch (err) {
      setLookupResult(null);
      setLookupError(getFlightStatusErrorMessage(err, lang));
    } finally {
      setLookupLoading(false);
    }
  };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runFlightLookup();
  };

  const buildAssistanceFromBoardRow = (row: ShjBoardFlight) => {
    if (!onRequestFlightAssistance) return;
    const cityLabel = isAr && row.cityAr ? row.cityAr : row.cityEn;
    const timeVal = row.estimatedTime || row.scheduledTime || '';
    const isArrival = direction === 'arrivals';
    const notes = isAr
      ? `متابعة رحلة مطار الشارقة (${row.flightNumber} - ${row.airline}) | ${
          isArrival ? 'قادمة من' : 'متجهة إلى'
        }: ${cityLabel} (${row.iataRouteCode}) | الوقت: ${timeVal} | الحالة: ${formatFlightStatusLabel(
          row.status,
          lang,
        )}`
      : `SHJ Flight Assistance (${row.flightNumber} · ${row.airline}) | ${
          isArrival ? 'Arriving from' : 'Departing to'
        }: ${cityLabel} (${row.iataRouteCode}) | Time: ${timeVal} | Status: ${row.status}`;

    onRequestFlightAssistance({
      service: isArrival ? 'car_rental' : 'flight',
      destination: isArrival ? 'Sharjah International Airport (SHJ)' : cityLabel,
      notes,
    });
  };

  const buildAssistanceFromLookup = (res: SingleFlightStatusResponse) => {
    if (!onRequestFlightAssistance) return;
    const destLabel =
      (isAr && res.destinationCityAr ? res.destinationCityAr : res.destinationCityEn) ||
      res.destinationCode ||
      'Sharjah (SHJ)';
    const notes = isAr
      ? `تنسيق سفر للرحلة ${res.flightNumber} (${res.airline}) من ${res.originCode || res.originCityEn} إلى ${res.destinationCode || res.destinationCityEn} بتاريخ ${res.queriedDate} | الحالة: ${formatFlightStatusLabel(
          res.status,
          lang,
        )}`
      : `Travel assistance for flight ${res.flightNumber} (${res.airline}) ${res.originCode || res.originCityEn} -> ${res.destinationCode || res.destinationCityEn} on ${res.queriedDate} | Status: ${res.status}`;

    onRequestFlightAssistance({
      service: 'flight',
      destination: destLabel,
      notes,
    });
  };

  const waFlightHref = buildSafeWhatsappUrl(
    settings.whatsappNumber,
    isAr
      ? `مرحباً الغروب للسياحة، أحتاج مساعدة أو خدمة توصيل لمطار الشارقة (SHJ)${
          flightCodeInput ? ` بخصوص الرحلة ${flightCodeInput.toUpperCase()}` : ''
        }.`
      : `Hello Al Goroob Tourism, I need flight coordination or SHJ airport transfer assistance${
          flightCodeInput ? ` for flight ${flightCodeInput.toUpperCase()}` : ''
        }.`,
  );

  return (
    <div
      id="shj-flight-tracker"
      className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm"
    >
      {/* Navy & Gold Header */}
      <div className="bg-[#10243A] dark:bg-[#0B1726] text-white px-5 sm:px-8 py-6 border-b border-white/10">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#C6A36A]">
              <Plane className="w-4 h-4 shrink-0" />
              <span>
                {isAr
                  ? 'مطار الشارقة الدولي (SHJ / OMSJ) · متابعة الرحلات الحية'
                  : 'Sharjah International Airport (SHJ / OMSJ) · Live Flight Desk'}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-semibold text-white">
              {isAr
                ? 'لوحة الوصول والمغادرة وحالة الرحلات الجوية'
                : 'Live SHJ Arrivals, Departures & Flight Status Tracker'}
            </h3>
            <p className="text-xs sm:text-sm text-white/75 max-w-2xl leading-relaxed">
              {isAr
                ? 'تحقق من رحلات الوصول والمغادرة في مطار الشارقة الدولي أو ابحث برقم الرحلة لتنسيق الاستقبال والانتقالات الفندقية.'
                : 'Check live Sharjah Airport arrivals and departures or look up any flight code to coordinate airport pick-up and onward UAE travel.'}
            </p>
          </div>

          <AnimatedTabs<FlightTrackerTab>
            layoutGroupId="shj-flight-tracker-mode"
            activeId={activeTab}
            onChange={(tab) => setActiveTab(tab)}
            ariaLabel={isAr ? 'أدوات متابعة الرحلات' : 'Flight tracker tools'}
            tabs={[
              {
                id: 'board',
                label: isAr ? 'لوحة مطار الشارقة (SHJ)' : 'SHJ Live Board',
              },
              {
                id: 'lookup',
                label: isAr ? 'بحث برقم الرحلة' : 'Flight Number Lookup',
              },
            ]}
            className="bg-[#0B1726]/80 border border-white/15 self-start lg:self-auto"
          />
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-8">
        {activeTab === 'board' ? (
          <div className="space-y-6">
            {/* Controls Bar: Arrivals / Departures + Search + Refresh */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDirection('arrivals')}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
                    direction === 'arrivals'
                      ? 'bg-[#10243A] text-white border-[#10243A] dark:bg-[#C6A36A] dark:text-[#10243A] dark:border-[#C6A36A]'
                      : 'bg-[#F7F4ED] dark:bg-[#0D1B2C] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-[#C6A36A]'
                  }`}
                >
                  <PlaneLanding className="w-4 h-4 shrink-0" />
                  <span>{isAr ? 'الرحلات القادمة (Arrivals)' : 'SHJ Arrivals'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDirection('departures')}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
                    direction === 'departures'
                      ? 'bg-[#10243A] text-white border-[#10243A] dark:bg-[#C6A36A] dark:text-[#10243A] dark:border-[#C6A36A]'
                      : 'bg-[#F7F4ED] dark:bg-[#0D1B2C] text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:border-[#C6A36A]'
                  }`}
                >
                  <PlaneTakeoff className="w-4 h-4 shrink-0" />
                  <span>{isAr ? 'الرحلات المغادرة (Departures)' : 'SHJ Departures'}</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 md:max-w-md">
                <div className="flex-1">
                  <SearchInput
                    value={boardFilter}
                    onChange={setBoardFilter}
                    placeholder={
                      isAr
                        ? 'تصفية برقم الرحلة أو المدينة أو الناقل...'
                        : 'Filter by flight #, airline, or city...'
                    }
                    ariaLabel={isAr ? 'تصفية الرحلات' : 'Filter flights'}
                  />
                </div>
                <Button
                  variant="outline"
                  size="md"
                  disabled={boardLoading}
                  onClick={() => loadBoard(direction, true)}
                >
                  <RefreshCw className={`w-4 h-4 ${boardLoading ? 'animate-spin' : ''}`} />
                  <span>{isAr ? 'تحديث' : 'Refresh'}</span>
                </Button>
              </div>
            </div>

            {/* Live GST Time & Summary Strip */}
            {boardData && !boardLoading && !boardError && (
              <div className="rounded-lg bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {isAr && boardData.summaryAr ? boardData.summaryAr : boardData.summaryEn}
                </p>
                <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#527F83] dark:text-[#C6A36A] shrink-0">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{boardData.uaeLocalTime}</span>
                </div>
              </div>
            )}

            {/* Loading State */}
            {boardLoading && (
              <div className="space-y-3" aria-busy="true">
                <SkeletonBlock className="h-12 w-full rounded-lg" />
                <SkeletonBlock className="h-14 w-full rounded-lg" />
                <SkeletonBlock className="h-14 w-full rounded-lg" />
                <SkeletonBlock className="h-14 w-full rounded-lg" />
              </div>
            )}

            {/* Real Upstream Error State (never fake flights) */}
            {!boardLoading && boardError && (
              <div className="space-y-4">
                <AlertBanner tone="warning" message={boardError} />
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-800">
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {boardErrorCode === 'MISSING_GEMINI_API_KEY'
                      ? isAr
                        ? 'يمكنك التواصل مباشرة مع فريق العمليات في الشارقة عبر واتساب أو نموذج الطلب الفوري لحجز التوصيل أو التحقق من رحلتك.'
                        : 'You can contact our Sharjah operations desk on WhatsApp or request an airport transfer below while server live search is configured.'
                      : isAr
                        ? 'يرجى إعادة المحاولة لجلب أحدث جداول مطار الشارقة المباشرة.'
                        : 'Click retry to request fresh live SHJ flight updates from Google Search.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button variant="outline" size="sm" onClick={() => loadBoard(direction, true)}>
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
                    </Button>
                    <a
                      href={waFlightHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-[#10243A] text-white text-xs font-semibold hover:bg-[#163B55] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#C6A36A]" />
                      <span>{isAr ? 'مكتب الشارقة عبر واتساب' : 'WhatsApp SHJ Desk'}</span>
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Live Flights Table (Desktop) & Cards (Mobile) */}
            {!boardLoading && !boardError && boardData && (
              <>
                {filteredFlights.length === 0 ? (
                  <div className="text-center py-10 px-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-[#F7F4ED]/60 dark:bg-[#0D1B2C]/60 space-y-3">
                    <p className="text-sm font-medium text-[#10243A] dark:text-white">
                      {boardData.flights.length === 0
                        ? isAr
                          ? 'لم تظهر رحلات مطابقة في نتائج البحث المباشرة لهذه اللحظة. جرب البحث برقم الرحلة المحدد.'
                          : 'No live SHJ schedule rows were returned in this search snapshot. Try looking up a specific flight code.'
                        : isAr
                          ? 'لا توجد رحلات مطابقة لعبارة التصفية الحالية.'
                          : 'No flights match your current filter.'}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {boardFilter && (
                        <Button variant="outline" size="sm" onClick={() => setBoardFilter('')}>
                          {isAr ? 'مسح التصفية' : 'Clear Filter'}
                        </Button>
                      )}
                      <Button
                        variant="gold"
                        size="sm"
                        onClick={() => setActiveTab('lookup')}
                      >
                        {isAr ? 'البحث برقم الرحلة' : 'Look Up Flight Number'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table */}
                    <div className="hidden lg:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-start border-collapse">
                        <thead>
                          <tr className="bg-[#F7F4ED] dark:bg-[#0D1B2C] border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                            <th className="py-3 px-4 text-start">{isAr ? 'الرحلة' : 'Flight'}</th>
                            <th className="py-3 px-4 text-start">{isAr ? 'الناقل' : 'Airline'}</th>
                            <th className="py-3 px-4 text-start">
                              {direction === 'arrivals'
                                ? isAr
                                  ? 'قادمة من'
                                  : 'Origin'
                                : isAr
                                  ? 'متجهة إلى'
                                  : 'Destination'}
                            </th>
                            <th className="py-3 px-4 text-start">{isAr ? 'الموعد' : 'Time (GST)'}</th>
                            <th className="py-3 px-4 text-start">{isAr ? 'الحالة' : 'Status'}</th>
                            <th className="py-3 px-4 text-start">{isAr ? 'البوابة / الصالة' : 'Terminal / Gate'}</th>
                            <th className="py-3 px-4 text-end">{isAr ? 'إجراء' : 'Assistance'}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                          {filteredFlights.map((row, idx) => {
                            const city = isAr && row.cityAr ? row.cityAr : row.cityEn;
                            const note = isAr && row.notesAr ? row.notesAr : row.notesEn;
                            return (
                              <tr
                                key={`${row.flightNumber}-${idx}`}
                                className="hover:bg-[#F7F4ED]/60 dark:hover:bg-[#0D1B2C]/60 transition-colors"
                              >
                                <td className="py-3.5 px-4 font-mono font-semibold text-[#10243A] dark:text-white whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveTab('lookup');
                                      void runFlightLookup(row.flightNumber);
                                    }}
                                    className="hover:text-[#527F83] dark:hover:text-[#C6A36A] underline decoration-dotted underline-offset-4"
                                  >
                                    {row.flightNumber}
                                  </button>
                                </td>
                                <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200">
                                  {row.airline}
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="flex items-center gap-2">
                                    {row.iataRouteCode && (
                                      <span className="font-mono text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#10243A] dark:text-[#C6A36A]">
                                        {row.iataRouteCode}
                                      </span>
                                    )}
                                    <span className="font-medium text-[#10243A] dark:text-white">
                                      {city}
                                    </span>
                                  </div>
                                  {note && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{note}</p>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                                  <span className="font-semibold text-[#10243A] dark:text-white">
                                    {row.scheduledTime || '--:--'}
                                  </span>
                                  {row.estimatedTime && row.estimatedTime !== row.scheduledTime && (
                                    <span className="block text-xs text-amber-700 dark:text-amber-300">
                                      {isAr ? 'المتوقع:' : 'Est:'} {row.estimatedTime}
                                    </span>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-semibold ${getFlightStatusTone(
                                      row.status,
                                    )}`}
                                  >
                                    {formatFlightStatusLabel(row.status, lang)}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                                  {row.terminalOrGate || '—'}
                                </td>
                                <td className="py-3.5 px-4 text-end whitespace-nowrap">
                                  {onRequestFlightAssistance && (
                                    <button
                                      type="button"
                                      onClick={() => buildAssistanceFromBoardRow(row)}
                                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#527F83] dark:text-[#C6A36A] hover:underline"
                                    >
                                      <span>
                                        {direction === 'arrivals'
                                          ? isAr
                                            ? 'طلب توصيل'
                                            : 'Book Transfer'
                                          : isAr
                                            ? 'مساعدة الحجز'
                                            : 'Flight Help'}
                                      </span>
                                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile & Tablet Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 lg:hidden">
                      {filteredFlights.map((row, idx) => {
                        const city = isAr && row.cityAr ? row.cityAr : row.cityEn;
                        return (
                          <div
                            key={`${row.flightNumber}-mobile-${idx}`}
                            className="p-4 rounded-xl bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-800 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveTab('lookup');
                                    void runFlightLookup(row.flightNumber);
                                  }}
                                  className="font-mono text-base font-semibold text-[#10243A] dark:text-white underline decoration-dotted underline-offset-4"
                                >
                                  {row.flightNumber}
                                </button>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                                  {row.airline}
                                </p>
                              </div>
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getFlightStatusTone(
                                  row.status,
                                )}`}
                              >
                                {formatFlightStatusLabel(row.status, lang)}
                              </span>
                            </div>

                            <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
                              <span className="font-medium text-[#10243A] dark:text-white">
                                {row.iataRouteCode ? `${row.iataRouteCode} · ` : ''}
                                {city}
                              </span>
                              <span className="font-mono tabular-nums font-semibold text-[#10243A] dark:text-[#C6A36A]">
                                {row.estimatedTime || row.scheduledTime || '--:--'}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>{row.terminalOrGate || 'SHJ Terminal'}</span>
                              {onRequestFlightAssistance && (
                                <button
                                  type="button"
                                  onClick={() => buildAssistanceFromBoardRow(row)}
                                  className="font-semibold text-[#527F83] dark:text-[#C6A36A] hover:underline"
                                >
                                  {direction === 'arrivals'
                                    ? isAr
                                      ? 'طلب توصيل المطار'
                                      : 'Book Airport Transfer'
                                    : isAr
                                      ? 'تنسيق الرحلة'
                                      : 'Flight Help'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Grounding Citations */}
                {boardData.sources.length > 0 && (
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {isAr ? 'مصادر التحديث المباشر:' : 'Live search sources:'}
                    </span>
                    {boardData.sources.map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:border-[#C6A36A] text-slate-700 dark:text-slate-200 transition-colors"
                      >
                        <span className="truncate max-w-[180px]">{src.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          /* Single Flight Status Lookup */
          <div className="space-y-6">
            <form onSubmit={handleLookupSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-5">
                <FormField
                  label={isAr ? 'رقم الرحلة الجوية' : 'Flight Number'}
                  htmlFor="shj-flight-code"
                  required
                >
                  <TextInput
                    id="shj-flight-code"
                    value={flightCodeInput}
                    onChange={(e) => setFlightCodeInput(e.target.value.toUpperCase())}
                    placeholder="G9101"
                    dir="ltr"
                  />
                </FormField>
              </div>
              <div className="md:col-span-4">
                <FormField label={isAr ? 'تاريخ الرحلة' : 'Flight Date'} htmlFor="shj-flight-date">
                  <TextInput
                    id="shj-flight-date"
                    type="date"
                    value={flightDateInput}
                    onChange={(e) => setFlightDateInput(e.target.value)}
                    dir="ltr"
                  />
                </FormField>
              </div>
              <div className="md:col-span-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={lookupLoading}
                  className="w-full"
                >
                  <Search className="w-4 h-4" />
                  <span>
                    {lookupLoading
                      ? isAr
                        ? 'جاري التحقق...'
                        : 'Checking...'
                      : isAr
                        ? 'فحص حالة الرحلة'
                        : 'Check Live Status'}
                  </span>
                </Button>
              </div>
            </form>

            {/* Quick Flight Code Presets */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {isAr ? 'رموز سريعة شائعة:' : 'Quick lookups:'}
              </span>
              {SAMPLE_FLIGHTS.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => void runFlightLookup(code)}
                  className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 font-mono text-xs font-semibold text-[#10243A] dark:text-slate-200 hover:border-[#C6A36A] transition-colors"
                >
                  {code}
                </button>
              ))}
            </div>

            {lookupError && <AlertBanner tone="warning" message={lookupError} />}

            {lookupLoading && (
              <div className="space-y-3" aria-busy="true">
                <SkeletonBlock className="h-28 w-full rounded-xl" />
                <SkeletonBlock className="h-16 w-full rounded-xl" />
              </div>
            )}

            {!lookupLoading && lookupResult && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: MOTION_EASE }}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F7F4ED] dark:bg-[#0D1B2C] p-5 sm:p-6 space-y-5"
              >
                {/* Flight Identity + Status */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xl font-semibold text-[#10243A] dark:text-white">
                        {lookupResult.flightNumber}
                      </span>
                      {lookupResult.airline && (
                        <span className="text-sm text-slate-600 dark:text-slate-300">
                          · {lookupResult.airline}
                        </span>
                      )}
                    </div>
                    {lookupResult.aircraft && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {lookupResult.aircraft}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-md border text-xs font-semibold ${getFlightStatusTone(
                        lookupResult.status,
                      )}`}
                    >
                      {formatFlightStatusLabel(lookupResult.status, lang)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => void runFlightLookup(lookupResult.flightNumber, true)}
                      aria-label={isAr ? 'تحديث حالة الرحلة' : 'Refresh flight status'}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Route Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isAr ? 'الإقلاع' : 'Departure'}
                    </p>
                    <p className="font-mono text-2xl font-semibold text-[#10243A] dark:text-white">
                      {lookupResult.originCode || '---'}
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      {(isAr && lookupResult.originCityAr
                        ? lookupResult.originCityAr
                        : lookupResult.originCityEn) || '—'}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 pt-1">
                      {isAr ? 'المجدول:' : 'Sched:'} {lookupResult.scheduledDeparture || '--'}
                      {lookupResult.estimatedDeparture && (
                        <span className="block text-[#527F83] dark:text-[#C6A36A]">
                          {isAr ? 'المتوقع/الفعلي:' : 'Est/Act:'} {lookupResult.estimatedDeparture}
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex flex-col items-center justify-center py-2 text-center">
                    <div className="flex items-center gap-2 w-full max-w-[180px]">
                      <span className="h-px flex-1 bg-slate-300 dark:bg-slate-700" />
                      <Plane className="w-5 h-5 text-[#C6A36A] rtl:rotate-180 shrink-0" />
                      <span className="h-px flex-1 bg-slate-300 dark:bg-slate-700" />
                    </div>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1.5">
                      {lookupResult.queriedDate}
                    </p>
                  </div>

                  <div className="space-y-1 md:text-end">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isAr ? 'الوصول' : 'Arrival'}
                    </p>
                    <p className="font-mono text-2xl font-semibold text-[#10243A] dark:text-white">
                      {lookupResult.destinationCode || '---'}
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-200">
                      {(isAr && lookupResult.destinationCityAr
                        ? lookupResult.destinationCityAr
                        : lookupResult.destinationCityEn) || '—'}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 pt-1">
                      {isAr ? 'المجدول:' : 'Sched:'} {lookupResult.scheduledArrival || '--'}
                      {lookupResult.estimatedArrival && (
                        <span className="block text-[#527F83] dark:text-[#C6A36A]">
                          {isAr ? 'المتوقع/الفعلي:' : 'Est/Act:'} {lookupResult.estimatedArrival}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Terminal / Gate / Baggage */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3 rounded-lg bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isAr ? 'مبنى الركاب' : 'Terminal'}
                    </p>
                    <p className="text-sm font-semibold text-[#10243A] dark:text-white mt-0.5">
                      {lookupResult.terminal || '—'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {isAr ? 'البوابة' : 'Gate'}
                    </p>
                    <p className="text-sm font-semibold text-[#10243A] dark:text-white mt-0.5">
                      {lookupResult.gate || '—'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                      <Luggage className="w-3.5 h-3.5" />
                      <span>{isAr ? 'سير الأمتعة' : 'Baggage Claim'}</span>
                    </p>
                    <p className="text-sm font-semibold text-[#10243A] dark:text-white mt-0.5">
                      {lookupResult.baggageBelt || '—'}
                    </p>
                  </div>
                </div>

                {(lookupResult.summaryEn || lookupResult.summaryAr) && (
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {isAr && lookupResult.summaryAr
                      ? lookupResult.summaryAr
                      : lookupResult.summaryEn}
                  </p>
                )}

                {/* Actions + Citations */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {onRequestFlightAssistance && (
                      <Button
                        variant="gold"
                        size="sm"
                        onClick={() => buildAssistanceFromLookup(lookupResult)}
                      >
                        <span>
                          {isAr ? 'طلب تنسيق سفر / استقبال مطار' : 'Coordinate Transfer / Rebooking'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </Button>
                    )}
                    <a
                      href={waFlightHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-[#10243A] dark:text-white hover:border-[#C6A36A] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#527F83] dark:text-[#C6A36A]" />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  {lookupResult.sources.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      {lookupResult.sources.map((src) => (
                        <a
                          key={src.uri}
                          href={src.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 hover:border-[#C6A36A] text-slate-600 dark:text-slate-300 transition-colors"
                        >
                          <span className="truncate max-w-[160px]">{src.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
