import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  IdCard,
  MessageCircle,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  AnimatedTabs,
  Button,
  CopyButton,
  FormField,
  MOTION_EASE,
  NumberStepper,
  SelectField,
  SPRING_SNAPPY,
  StatusBadge,
  TextInput,
} from '../ui/index.ts';
import { COPY, formatTimestamp, SERVICE_LABELS } from '../../lib/i18n.ts';
import { lookupPublicInquiryStatus } from '../../lib/firestoreService.ts';
import { buildSafeWhatsappUrl, REF_PATTERN } from '../../lib/validation.ts';
import {
  evaluateVisaGuidance,
  mapStatusToStageIndex,
  PASSPORT_REGIONS,
  TRACKER_STAGES,
  VISA_OPTIONS,
  type ApplyingLocation,
  type PassportRegionId,
  type VisaCategoryTrack,
  type VisaOptionId,
} from '../../lib/visaRules.ts';
import type { BusinessSettings, InquiryPublicStatus, Language } from '../../lib/types.ts';

export type VisaWidgetTab = 'calculator' | 'tracker';

export interface VisaQuotePrefill {
  visaType: string;
  travelersCount: number;
  notes: string;
}

interface UaeVisaCalculatorWidgetProps {
  lang: Language;
  settings: BusinessSettings;
  defaultTab?: VisaWidgetTab;
  onRequestVisaQuote?: (prefill: VisaQuotePrefill) => void;
}

export function UaeVisaCalculatorWidget({
  lang,
  settings,
  defaultTab = 'calculator',
  onRequestVisaQuote,
}: UaeVisaCalculatorWidgetProps) {
  const isAr = lang === 'ar';
  const t = COPY[lang];

  const [activeTab, setActiveTab] = useState<VisaWidgetTab>(defaultTab);
  const [track, setTrack] = useState<VisaCategoryTrack>('tourist');
  const [selectedVisaId, setSelectedVisaId] = useState<VisaOptionId>('tourist_30_single');
  const [passportRegion, setPassportRegion] = useState<PassportRegionId>('preapproved_visa');
  const [applyingFrom, setApplyingFrom] = useState<ApplyingLocation>('outside_uae');
  const [applicantsCount, setApplicantsCount] = useState(1);
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});

  // Status Tracker state (real Firestore public status lookup)
  const [refInput, setRefInput] = useState('');
  const [trackerLoading, setTrackerLoading] = useState(false);
  const [trackerError, setTrackerError] = useState('');
  const [trackerResult, setTrackerResult] = useState<InquiryPublicStatus | null>(null);

  const trackOptions = useMemo(
    () => VISA_OPTIONS.filter((opt) => opt.track === track),
    [track],
  );

  const activeOption = useMemo(
    () =>
      VISA_OPTIONS.find((opt) => opt.id === selectedVisaId) ??
      trackOptions[0] ??
      VISA_OPTIONS[0],
    [selectedVisaId, trackOptions],
  );

  const handleTrackChange = (nextTrack: VisaCategoryTrack) => {
    setTrack(nextTrack);
    const firstInTrack = VISA_OPTIONS.find((opt) => opt.track === nextTrack);
    if (firstInTrack) {
      setSelectedVisaId(firstInTrack.id);
      setCheckedDocs({});
    }
  };

  const guidance = useMemo(
    () =>
      evaluateVisaGuidance(
        activeOption,
        passportRegion,
        applyingFrom,
        applicantsCount,
        lang,
      ),
    [activeOption, passportRegion, applyingFrom, applicantsCount, lang],
  );

  const selectedRegionLabel =
    PASSPORT_REGIONS.find((r) => r.id === passportRegion)?.[isAr ? 'labelAr' : 'labelEn'] || '';

  const locationLabel =
    applyingFrom === 'inside_uae'
      ? isAr
        ? 'من داخل الإمارات'
        : 'Inside UAE'
      : isAr
        ? 'من خارج الإمارات'
        : 'Outside UAE';

  const summaryNotes = isAr
    ? `نوع التأشيرة: ${activeOption.labelAr} | فئة الجواز: ${selectedRegionLabel} | التقديم: ${locationLabel} | عدد المتقدمين: ${applicantsCount}`
    : `Visa Type: ${activeOption.labelEn} | Passport Category: ${selectedRegionLabel} | Location: ${locationLabel} | Applicants: ${applicantsCount}`;

  const waQuoteHref = buildSafeWhatsappUrl(
    settings.whatsappNumber,
    isAr
      ? `مرحباً الغروب للسياحة، أرغب في متابعة طلب تأشيرة الإمارات:\n${summaryNotes}`
      : `Hello Al Goroob Tourism, I would like visa guidance & quotation:\n${summaryNotes}`,
  );

  const handleTrackerLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackerError('');
    setTrackerResult(null);
    const cleaned = refInput.trim().toUpperCase();
    if (!REF_PATTERN.test(cleaned)) {
      setTrackerError(t.lookup.notFound);
      return;
    }
    setTrackerLoading(true);
    try {
      const res = await lookupPublicInquiryStatus(cleaned);
      if (!res) {
        setTrackerError(t.lookup.notFound);
      } else {
        setTrackerResult(res);
      }
    } catch {
      setTrackerError(t.lookup.notFound);
    } finally {
      setTrackerLoading(false);
    }
  };

  const stageMeta = trackerResult ? mapStatusToStageIndex(trackerResult.status) : null;

  return (
    <div
      id="visa-calculator"
      className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden"
    >
      {/* Top Header Strip */}
      <div className="bg-[#10243A] dark:bg-[#0B1726] text-white px-5 sm:px-8 py-6 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#C6A36A]">
            {isAr
              ? 'أداة تأشيرات الإمارات والتتبع المباشر'
              : 'UAE Tourist & Residency Visa Center'}
          </p>
          <h3 className="text-xl sm:text-2xl font-semibold mt-1">
            {isAr
              ? 'حاسبة متطلبات التأشيرة والإقامة وتتبع حالة الطلب'
              : 'Visa Requirements Calculator & Application Tracker'}
          </h3>
        </div>

        <div
          role="tablist"
          aria-label={isAr ? 'وضع أداة التأشيرات' : 'Visa hub mode'}
          className="flex flex-wrap items-center gap-1.5 bg-[#163B55] p-1 rounded-lg border border-white/15 self-start lg:self-center"
        >
          {(
            [
              {
                id: 'calculator' as const,
                label: isAr ? 'حاسبة المتطلبات' : 'Requirements Calculator',
              },
              {
                id: 'tracker' as const,
                label: isAr ? 'تتبع حالة الطلب' : 'Status Tracking',
              },
            ]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  active ? 'text-[#10243A]' : 'text-white/80 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="visa-hub-mode"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-md bg-[#C6A36A]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-8">
        {activeTab === 'calculator' ? (
          <div className="space-y-6">
            {/* Tourist vs Residency Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <AnimatedTabs<VisaCategoryTrack>
                layoutGroupId="visa-category-track"
                activeId={track}
                onChange={handleTrackChange}
                className="bg-[#F7F4ED] dark:bg-[#0D1B2C] p-1 rounded-xl border border-slate-200 dark:border-slate-800"
                tabs={[
                  {
                    id: 'tourist',
                    label: isAr ? 'التأشيرات السياحية والترانزيت' : 'Tourist & Transit Visas',
                  },
                  {
                    id: 'residency',
                    label: isAr ? 'تأشيرات الإقامة في الإمارات' : 'UAE Residency Visas',
                  },
                ]}
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'مستندات وتقديرات إرشادية وفق أنظمة الإمارات'
                  : 'Indicative guidance based on UAE ICP / GDRFA criteria'}
              </span>
            </div>

            {/* Calculator Inputs Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
              <FormField
                label={isAr ? 'نوع التأشيرة أو الإقامة' : 'Visa / Residency Type'}
                htmlFor="calc-visa-option"
                className="lg:col-span-5"
              >
                <SelectField
                  id="calc-visa-option"
                  value={activeOption.id}
                  onChange={(e) => {
                    setSelectedVisaId(e.target.value as VisaOptionId);
                    setCheckedDocs({});
                  }}
                >
                  {trackOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {isAr ? opt.labelAr : opt.labelEn}
                    </option>
                  ))}
                </SelectField>
              </FormField>

              <FormField
                label={isAr ? 'فئة الجواز / الجنسية' : 'Passport / Nationality Category'}
                htmlFor="calc-passport-region"
                className="lg:col-span-3"
              >
                <SelectField
                  id="calc-passport-region"
                  value={passportRegion}
                  onChange={(e) => setPassportRegion(e.target.value as PassportRegionId)}
                >
                  {PASSPORT_REGIONS.map((reg) => (
                    <option key={reg.id} value={reg.id}>
                      {isAr ? reg.labelAr : reg.labelEn}
                    </option>
                  ))}
                </SelectField>
              </FormField>

              <FormField
                label={isAr ? 'مكان التقديم' : 'Applying From'}
                htmlFor="calc-applying-from"
                className="lg:col-span-2"
              >
                <SelectField
                  id="calc-applying-from"
                  value={applyingFrom}
                  onChange={(e) => setApplyingFrom(e.target.value as ApplyingLocation)}
                >
                  <option value="outside_uae">{isAr ? 'خارج الإمارات' : 'Outside UAE'}</option>
                  <option value="inside_uae">{isAr ? 'داخل الإمارات' : 'Inside UAE'}</option>
                </SelectField>
              </FormField>

              <FormField
                label={isAr ? 'عدد المتقدمين' : 'Applicants'}
                htmlFor="calc-applicants"
                className="lg:col-span-2"
              >
                <NumberStepper
                  id="calc-applicants"
                  min={1}
                  max={20}
                  value={applicantsCount}
                  onChange={setApplicantsCount}
                  ariaLabel={isAr ? 'عدد المتقدمين' : 'Applicants'}
                />
              </FormField>
            </div>

            {/* Dynamic Calculation Output */}
            <motion.div
              key={`${activeOption.id}-${passportRegion}-${applyingFrom}-${applicantsCount}`}
              initial={{ opacity: 0.6, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: MOTION_EASE }}
              className="rounded-xl bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-5"
            >
              {/* Eligibility Pathway Summary */}
              <div
                className={`p-4 rounded-lg border flex items-start gap-3 ${
                  guidance.pathwayTone === 'success'
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-900/50'
                    : guidance.pathwayTone === 'warning'
                      ? 'bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900/50'
                      : 'bg-white dark:bg-[#112236] border-slate-200 dark:border-slate-800'
                }`}
              >
                <ShieldCheck className="w-5 h-5 text-[#527F83] dark:text-[#C6A36A] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-[#10243A] dark:text-white">
                    {guidance.pathwayTitle}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {guidance.pathwaySummary}
                  </p>
                </div>
              </div>

              {/* 3 Key Requirement Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="p-3.5 rounded-lg bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <CalendarClock className="w-3.5 h-3.5 text-[#C6A36A] shrink-0" />
                    <span className="truncate">
                      {isAr ? 'المدة التقديرية للمعالجة' : 'Est. Processing Window'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#10243A] dark:text-white mt-1.5">
                    {guidance.processingTime}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <FileCheck2 className="w-3.5 h-3.5 text-[#527F83] shrink-0" />
                    <span className="truncate">
                      {isAr ? 'الصلاحية ونوع الدخول' : 'Validity & Entry Terms'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#10243A] dark:text-white mt-1.5">
                    {guidance.stayValidity}
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <IdCard className="w-3.5 h-3.5 text-[#C6A36A] shrink-0" />
                    <span className="truncate">
                      {isAr ? 'شرط جواز السفر' : 'Passport Requirement'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#10243A] dark:text-white mt-1.5">
                    {guidance.passportRule}
                  </p>
                </div>
              </div>

              {/* Interactive Document Checklist */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#10243A] dark:text-white">
                    <ClipboardCheck className="w-4 h-4 text-[#C6A36A]" />
                    <span>
                      {isAr
                        ? 'قائمة المستندات المطلوبة (انقر للمراجعة الشخصية)'
                        : 'Document Preparation Checklist (Tap to Track Readiness)'}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {Object.values(checkedDocs).filter(Boolean).length} / {guidance.checklist.length}{' '}
                    {isAr ? 'جاهز' : 'ready'}
                  </span>
                </div>

                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {guidance.checklist.map((docItem, idx) => {
                    const key = `${activeOption.id}-${idx}`;
                    const checked = Boolean(checkedDocs[key]);
                    return (
                      <li key={key}>
                        <button
                          type="button"
                          onClick={() =>
                            setCheckedDocs((prev) => ({ ...prev, [key]: !prev[key] }))
                          }
                          className={`w-full text-start p-3 rounded-lg border transition-colors flex items-start gap-2.5 ${
                            checked
                              ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-800'
                              : 'bg-white dark:bg-[#112236] border-slate-200 dark:border-slate-800 hover:border-[#C6A36A]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#527F83] border-[#527F83] text-white'
                                : 'border-slate-300 dark:border-slate-600'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs leading-relaxed ${
                                checked
                                  ? 'line-through text-slate-500 dark:text-slate-400'
                                  : 'text-[#252B31] dark:text-slate-200'
                              }`}
                            >
                              {docItem.text}
                            </p>
                            <span
                              className={`inline-block mt-1 text-[10px] font-medium ${
                                docItem.required
                                  ? 'text-[#527F83] dark:text-[#C6A36A]'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {docItem.required
                                ? isAr
                                  ? 'مستند أساسي'
                                  : 'Required'
                                : isAr
                                  ? 'عند الاقتضاء'
                                  : 'If applicable'}
                            </span>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Footer Disclaimer + Action CTAs */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                  {isAr
                    ? 'تنبيه مهم: هذه المتطلبات والمدد الزمنية إرشادية فقط؛ تخضع الرسوم النهائية بالدرهم الإماراتي وقرارات الموافقة لأنظمة الهجرة الإماراتية وتأكيد فريقنا في الشارقة كتابياً.'
                    : 'Indicative guidance only: final AED fees, inclusions, and filing eligibility are confirmed in writing by our Sharjah desk subject to UAE ICP / GDRFA regulations.'}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <a
                    href={waQuoteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#112236] hover:border-[#C6A36A] text-xs font-medium text-[#10243A] dark:text-white transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#527F83] dark:text-[#C6A36A]" />
                    <span>{isAr ? 'استشارة واتساب' : 'WhatsApp Visa Desk'}</span>
                  </a>
                  {onRequestVisaQuote && (
                    <Button
                      variant="primary"
                      onClick={() =>
                        onRequestVisaQuote({
                          visaType: activeOption.inquiryVisaTypeEn,
                          travelersCount: applicantsCount,
                          notes: summaryNotes,
                        })
                      }
                      className="h-11 px-5 text-xs"
                    >
                      <span>{isAr ? 'طلب تنسيق التأشيرة' : 'Request Visa Coordination'}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        ) : (
          /* Status Tracking Tab */
          <div className="space-y-6">
            <div className="max-w-2xl">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr
                  ? 'أدخل الرقم المرجعي لاستفسار التأشيرة أو السفر (مثال: AGT-20261212-AB12) لعرض المرحلة الحالية وتحديثات فريق الشارقة.'
                  : 'Enter your Al Goroob inquiry or visa coordination reference number (e.g. AGT-20261212-AB12) to view real-time milestone progress.'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t.lookup.privacyNote}</p>
            </div>

            <form onSubmit={handleTrackerLookup} className="flex flex-col sm:flex-row gap-3 max-w-2xl">
              <TextInput
                type="text"
                mono
                value={refInput}
                onChange={(e) => setRefInput(e.target.value)}
                placeholder={t.lookup.placeholder}
                aria-label={t.lookup.placeholder}
                containerClassName="flex-1"
                className="uppercase"
              />
              <Button type="submit" variant="gold" disabled={trackerLoading} className="h-11 px-6 shrink-0">
                <Search className="w-4 h-4" />
                <span>{trackerLoading ? (isAr ? 'جارٍ البحث...' : 'Checking...') : t.lookup.button}</span>
              </Button>
            </form>

            {trackerError && (
              <div className="p-4 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2.5 max-w-2xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{trackerError}</span>
              </div>
            )}

            {trackerResult && stageMeta && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: MOTION_EASE }}
                className="rounded-xl bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-6"
              >
                {/* Reference Summary Strip */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center flex-wrap gap-2.5">
                    <span className="font-mono text-sm font-semibold text-[#10243A] dark:text-[#C6A36A] tabular-nums">
                      {trackerResult.referenceNumber}
                    </span>
                    <CopyButton value={trackerResult.referenceNumber} lang={lang} />
                    <StatusBadge status={trackerResult.status} lang={lang} />
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-3">
                    <span>{SERVICE_LABELS[trackerResult.serviceCategory]?.[lang]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {isAr ? 'آخر تحديث: ' : 'Updated: '}
                      {formatTimestamp(trackerResult.updatedAt, lang)}
                    </span>
                  </div>
                </div>

                {/* Action Needed / Cancelled Callout */}
                {stageMeta.needsAction && (
                  <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      {isAr
                        ? 'مطلوب إجراء من العميل: فريقنا في الشارقة بانتظار مستند محدّث أو تأكيدك للمتابعة.'
                        : 'Action needed: our Sharjah desk is waiting for an updated document or your confirmation to proceed.'}
                    </span>
                  </div>
                )}

                {stageMeta.isCancelled ? (
                  <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-800 dark:text-red-200">
                    {isAr
                      ? 'تم إلغاء هذا الطلب. يمكنك التواصل معنا عبر واتساب لإعادة الفتح أو تقديم استفسار جديد.'
                      : 'This request has been cancelled. Contact our Sharjah desk on WhatsApp to reopen it or submit a new inquiry.'}
                  </div>
                ) : (
                  /* 5-Stage Visual Milestone Stepper */
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    {TRACKER_STAGES.map((stage, idx) => {
                      const done = idx < stageMeta.activeIndex;
                      const current = idx === stageMeta.activeIndex;
                      return (
                        <div
                          key={stage.key}
                          className={`p-3 rounded-lg border transition-colors ${
                            current
                              ? 'bg-white dark:bg-[#112236] border-[#C6A36A] shadow-xs'
                              : done
                                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                                : 'bg-white/60 dark:bg-[#112236]/40 border-slate-200 dark:border-slate-800 opacity-65'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              0{idx + 1}
                            </span>
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            ) : current ? (
                              <span className="w-2.5 h-2.5 rounded-full bg-[#C6A36A]" />
                            ) : (
                              <span className="w-2.5 h-2.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                            )}
                          </div>
                          <p
                            className={`text-xs font-semibold mt-2 ${
                              current
                                ? 'text-[#10243A] dark:text-[#C6A36A]'
                                : 'text-[#252B31] dark:text-slate-200'
                            }`}
                          >
                            {isAr ? stage.labelAr : stage.labelEn}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isAr
                      ? 'هل لديك استفسار حول هذا الطلب؟ تواصل مباشرة مع مكتب الشارقة.'
                      : 'Questions about this reference? Message our Sharjah desk directly.'}
                  </span>
                  <a
                    href={buildSafeWhatsappUrl(
                      settings.whatsappNumber,
                      isAr
                        ? `مرحباً الغروب للسياحة، أستفسر عن حالة طلبي رقم: ${trackerResult.referenceNumber}`
                        : `Hello Al Goroob Tourism, following up on reference: ${trackerResult.referenceNumber}`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-[#10243A] dark:bg-[#C6A36A] text-white dark:text-[#10243A] text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{isAr ? 'متابعة عبر واتساب' : 'Follow up on WhatsApp'}</span>
                  </a>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
