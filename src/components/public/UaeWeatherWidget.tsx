import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Clock,
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  Droplets,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  formatUaeLocalClock,
  getWeatherConditionLabel,
  isUaeDaytimeNow,
  UAE_DESTINATIONS,
  useLiveClock,
  useUaeWeather,
  type UaeDestinationId,
} from '../../lib/uaeWeatherService.ts';
import { SPRING_SNAPPY } from '../ui/MotionPrimitives.tsx';
import type { Language } from '../../lib/types.ts';

function WeatherConditionIcon({
  conditionType,
  isDaytime,
  className = 'w-7 h-7',
}: {
  conditionType: string;
  isDaytime: boolean;
  className?: string;
}) {
  const upper = conditionType.toUpperCase();
  if (upper.includes('THUNDER')) {
    return <CloudLightning className={`${className} text-[#C6A36A]`} />;
  }
  if (upper.includes('RAIN') || upper.includes('SHOWER')) {
    return <CloudRain className={`${className} text-sky-300`} />;
  }
  if (upper.includes('FOG') || upper.includes('MIST') || upper.includes('HAZE') || upper.includes('DUST')) {
    return <CloudFog className={`${className} text-slate-300`} />;
  }
  if (upper.includes('WIND')) {
    return <Wind className={`${className} text-sky-200`} />;
  }
  if (upper === 'PARTLY_CLOUDY' || upper === 'MOSTLY_CLEAR') {
    return isDaytime ? (
      <CloudSun className={`${className} text-[#C6A36A]`} />
    ) : (
      <Cloud className={`${className} text-slate-300`} />
    );
  }
  if (upper.includes('CLOUD')) {
    return <Cloud className={`${className} text-slate-300`} />;
  }
  return isDaytime ? (
    <Sun className={`${className} text-[#C6A36A]`} />
  ) : (
    <Moon className={`${className} text-[#C6A36A]`} />
  );
}

export function HeaderLiveWeatherBadge({
  lang,
  onClick,
}: {
  lang: Language;
  onClick: () => void;
}) {
  const isAr = lang === 'ar';
  const now = useLiveClock(30000);
  const { snapshot } = useUaeWeather('sharjah');
  const { timeText } = formatUaeLocalClock(now, lang, snapshot?.timeZoneId || 'Asia/Dubai', false);
  const isDay = snapshot ? snapshot.isDaytime : isUaeDaytimeNow('Asia/Dubai');

  return (
    <button
      type="button"
      onClick={onClick}
      title={isAr ? 'الطقس والتوقيت المحلي في الشارقة والإمارات' : 'Sharjah & UAE Live Weather & Local Time'}
      className="hidden xl:inline-flex items-center gap-2 px-2.5 h-9 rounded-lg border border-white/15 bg-white/[0.04] hover:border-[#C6A36A]/70 hover:bg-white/[0.08] text-xs text-white/90 transition-colors shrink-0 whitespace-nowrap"
    >
      <WeatherConditionIcon
        conditionType={snapshot?.conditionType || 'CLEAR'}
        isDaytime={isDay}
        className="w-3.5 h-3.5 shrink-0"
      />
      <span className="font-medium text-white/85">{isAr ? 'الشارقة' : 'Sharjah'}</span>
      <span aria-hidden="true" className="text-white/30">·</span>
      <span className="font-mono tabular-nums text-white">{timeText}</span>
      {snapshot?.temperatureC !== null && snapshot?.temperatureC !== undefined && (
        <>
          <span aria-hidden="true" className="text-white/30">·</span>
          <span className="font-mono tabular-nums font-semibold text-[#C6A36A]">
            {snapshot.temperatureC}°C
          </span>
        </>
      )}
    </button>
  );
}

export function UaeWeatherWidget({ lang }: { lang: Language }) {
  const isAr = lang === 'ar';
  const [activeDestId, setActiveDestId] = useState<UaeDestinationId>('sharjah');
  const now = useLiveClock(1000);
  const { snapshot, loading, error, refresh } = useUaeWeather(activeDestId);

  const activeDest =
    UAE_DESTINATIONS.find((d) => d.id === activeDestId) ?? UAE_DESTINATIONS[0];
  const timeZone = snapshot?.timeZoneId || activeDest.timeZoneId;
  const { timeText, dateText } = formatUaeLocalClock(now, lang, timeZone, true);
  const isDay = snapshot ? snapshot.isDaytime : isUaeDaytimeNow(timeZone);

  const conditionText = snapshot
    ? getWeatherConditionLabel(snapshot.conditionType, snapshot.conditionTextEn, lang)
    : isAr
      ? 'توقيت الإمارات مباشر'
      : 'UAE Live Local Time';

  return (
    <section
      id="uae-weather-widget"
      aria-label={isAr ? 'الطقس والتوقيت المحلي في الإمارات' : 'Sharjah and UAE live weather and local time'}
      className="py-8 border-b border-white/10"
    >
      <div className="bg-[#0B1726]/80 border border-white/15 rounded-xl p-5 sm:p-6 space-y-5">
        {/* Header & Destination Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-[#C6A36A]">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isAr
                  ? 'دليل المسافر القادم إلى الإمارات'
                  : 'Incoming Traveler Briefing · UAE'}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-semibold text-white mt-1">
              {isAr
                ? 'الطقس المباشر والتوقيت المحلي في الشارقة والإمارات'
                : 'Live Weather & Local Time Across Sharjah & UAE'}
            </h3>
          </div>

          <div
            role="tablist"
            aria-label={isAr ? 'اختر الوجهة في الإمارات' : 'Select UAE destination'}
            className="flex flex-wrap items-center gap-1.5 bg-[#10243A] p-1 rounded-lg border border-white/10"
          >
            {UAE_DESTINATIONS.map((dest) => {
              const selected = dest.id === activeDestId;
              return (
                <button
                  key={dest.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveDestId(dest.id)}
                  className={`relative px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    selected ? 'text-[#10243A]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="uae-weather-dest-tab"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-md bg-[#C6A36A]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{isAr ? dest.nameAr : dest.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Clock + Google Maps Weather Card Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Local UAE Clock Card */}
          <div className="lg:col-span-5 bg-white/[0.04] border border-white/10 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-white/65 truncate">
                  {isAr ? activeDest.subtitleAr : activeDest.subtitleEn}
                </p>
                <p className="text-base font-semibold text-white mt-0.5 truncate">
                  {isAr ? activeDest.nameAr : activeDest.nameEn}, {isAr ? 'الإمارات' : 'UAE'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.06] border border-white/10 text-[11px] font-mono text-white/85 shrink-0">
                <Clock className="w-3 h-3 text-[#C6A36A]" />
                <span>GST (UTC+4)</span>
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-4 pt-1">
              <p
                dir="ltr"
                className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums tracking-tight text-white"
              >
                {timeText}
              </p>
              <div className="text-end text-xs text-white/70 shrink-0">
                <p>{dateText}</p>
                <p className="text-[#C6A36A] mt-0.5">
                  {isDay ? (isAr ? 'نهار' : 'Daytime') : isAr ? 'مساء' : 'Evening'}
                </p>
              </div>
            </div>
          </div>

          {/* Live Google Maps Weather Card */}
          <div className="lg:col-span-7 bg-white/[0.04] border border-white/10 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0">
            {loading && !snapshot ? (
              <div className="flex items-center justify-between gap-4 py-3 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-white/10" />
                  <div className="space-y-2">
                    <div className="h-6 w-20 rounded bg-white/10" />
                    <div className="h-3 w-32 rounded bg-white/10" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3 w-48">
                  <div className="h-10 rounded bg-white/10" />
                  <div className="h-10 rounded bg-white/10" />
                  <div className="h-10 rounded bg-white/10" />
                </div>
              </div>
            ) : error && !snapshot ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">
                    {isAr
                      ? 'تعذر تحميل حالة الطقس المباشرة مؤقتاً'
                      : 'Live weather conditions temporarily unavailable'}
                  </p>
                  <p className="text-xs text-white/65 mt-1">
                    {isAr
                      ? 'التوقيت المحلي في الإمارات يعمل مباشرة. يمكنك إعادة المحاولة لتحديث بيانات الطقس.'
                      : 'UAE local time remains live. Try refreshing to reconnect weather observations.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => refresh()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/20 hover:bg-white/10 text-xs font-medium text-white shrink-0 self-start sm:self-center transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>{isAr ? 'إعادة المحاولة' : 'Retry'}</span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-[#10243A] border border-white/10 flex items-center justify-center shrink-0">
                      <WeatherConditionIcon
                        conditionType={snapshot?.conditionType || 'CLEAR'}
                        isDaytime={isDay}
                        className="w-6 h-6"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span
                          dir="ltr"
                          className="text-2xl sm:text-3xl font-semibold font-mono tabular-nums text-white"
                        >
                          {snapshot?.temperatureC !== null && snapshot?.temperatureC !== undefined
                            ? `${snapshot.temperatureC}°C`
                            : '—'}
                        </span>
                        {snapshot?.uvIndex !== null && snapshot?.uvIndex !== undefined && (
                          <span className="text-[11px] font-mono tabular-nums text-white/65">
                            UV {snapshot.uvIndex}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-white/80 truncate">{conditionText}</p>
                    </div>
                  </div>

                  {/* Three Clean Micro Metrics */}
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
                    <div className="bg-[#10243A]/70 border border-white/10 rounded-lg px-3 py-2 min-w-0">
                      <div className="flex items-center gap-1 text-[11px] text-white/60">
                        <Thermometer className="w-3 h-3 text-[#C6A36A] shrink-0" />
                        <span className="truncate">{isAr ? 'المحسوسة' : 'Feels Like'}</span>
                      </div>
                      <p dir="ltr" className="text-xs font-mono tabular-nums font-semibold text-white mt-0.5">
                        {snapshot?.feelsLikeC !== null && snapshot?.feelsLikeC !== undefined
                          ? `${snapshot.feelsLikeC}°C`
                          : '—'}
                      </p>
                    </div>

                    <div className="bg-[#10243A]/70 border border-white/10 rounded-lg px-3 py-2 min-w-0">
                      <div className="flex items-center gap-1 text-[11px] text-white/60">
                        <Droplets className="w-3 h-3 text-sky-300 shrink-0" />
                        <span className="truncate">{isAr ? 'الرطوبة' : 'Humidity'}</span>
                      </div>
                      <p dir="ltr" className="text-xs font-mono tabular-nums font-semibold text-white mt-0.5">
                        {snapshot?.humidityPct !== null && snapshot?.humidityPct !== undefined
                          ? `${snapshot.humidityPct}%`
                          : '—'}
                      </p>
                    </div>

                    <div className="bg-[#10243A]/70 border border-white/10 rounded-lg px-3 py-2 min-w-0">
                      <div className="flex items-center gap-1 text-[11px] text-white/60">
                        <Wind className="w-3 h-3 text-white/80 shrink-0" />
                        <span className="truncate">{isAr ? 'الرياح' : 'Wind'}</span>
                      </div>
                      <p dir="ltr" className="text-xs font-mono tabular-nums font-semibold text-white mt-0.5">
                        {snapshot?.windKmh !== null && snapshot?.windKmh !== undefined
                          ? `${snapshot.windKmh} km/h`
                          : '—'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Google Maps Attribution & Manual Refresh */}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10 text-[11px] text-white/55">
                  <span>
                    {isAr
                      ? 'بيانات الطقس عبر Google Maps'
                      : 'Weather data by Google Maps'}
                  </span>
                  <button
                    type="button"
                    onClick={() => refresh()}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 text-white/75 hover:text-[#C6A36A] transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                    <span>{isAr ? 'تحديث' : 'Refresh'}</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
