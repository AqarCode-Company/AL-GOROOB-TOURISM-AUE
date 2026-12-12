import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Car,
  Check,
  CheckCircle2,
  Compass,
  Crown,
  MessageCircle,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { BrandImage } from '../BrandImage.tsx';
import {
  AlertBanner,
  Button,
  CopyButton,
  FormField,
  MOTION_EASE,
  NumberStepper,
  PhoneInput,
  SelectField,
  SPRING_SNAPPY,
  TextareaField,
  TextInput,
} from '../ui/index.ts';
import { submitPublicInquiry } from '../../lib/firestoreService.ts';
import { GENERATED_IMAGES } from '../../lib/seedData.ts';
import { buildSafeWhatsappUrl, publicInquirySchema } from '../../lib/validation.ts';
import type { BusinessSettings, Language, ServiceSlug } from '../../lib/types.ts';

export type ConciergeScope = 'combined' | 'chauffeur' | 'safari';

interface VipConciergeFormProps {
  lang: Language;
  settings: BusinessSettings;
  defaultScope?: ConciergeScope;
  sourcePage?: string;
}

interface BilingualOption {
  id: string;
  en: string;
  ar: string;
}

const FLEET_OPTIONS: BilingualOption[] = [
  { id: 'maybach_s680', en: 'Mercedes-Maybach S680', ar: 'مرسيدس مايباخ S680' },
  { id: 'rolls_royce_ghost', en: 'Rolls-Royce Ghost Extended', ar: 'رولز رويس جوست إكستندد' },
  { id: 'range_rover_autobiography', en: 'Range Rover Autobiography LWB', ar: 'رينج روفر أوتوبيوغرافي الطويلة' },
  { id: 'escalade_platinum', en: 'Cadillac Escalade ESV Platinum', ar: 'كاديلاك إسكاليد بلاتينيوم الطويلة' },
  { id: 'vclass_lounge', en: 'Mercedes V-Class Executive Lounge', ar: 'مرسيدس في-كلاس صالون تنفيذي' },
];

const TRANSFER_MODES: BilingualOption[] = [
  { id: 'full_day', en: '10-Hour Dedicated Standby', ar: 'تفرغ كامل لمدة 10 ساعات' },
  { id: 'airport_vip', en: 'Private Jet / Airport VIP Meet & Greet', ar: 'استقبال خاص للطيران الخاص والمطارات' },
  { id: 'multi_day', en: 'Multi-Day Executive Chauffeur', ar: 'سائق خاص لعدة أيام' },
];

const PICKUP_HUBS: BilingualOption[] = [
  { id: 'shj_vip', en: 'Sharjah International Airport (SHJ) VIP', ar: 'مطار الشارقة الدولي — صالة كبار الشخصيات' },
  { id: 'dxb_vip', en: 'Dubai Airport (DXB) / Al Maktoum VIP', ar: 'مطار دبي الدولي / آل مكتوم الخاص' },
  { id: 'sharjah_hotel', en: 'Sharjah Waterfront Residence / Hotel', ar: 'مقر إقامة أو فندق على واجهة الشارقة' },
  { id: 'abu_dhabi', en: 'Abu Dhabi Private Residence / Resort', ar: 'مقر إقامة أو منتجع في أبوظبي' },
];

const CHAUFFEUR_LANGUAGES: BilingualOption[] = [
  { id: 'en_ar', en: 'Bilingual (English & Arabic)', ar: 'ثنائي اللغة (العربية والإنجليزية)' },
  { id: 'en', en: 'English Speaking Chauffeur', ar: 'سائق يتحدث الإنجليزية' },
  { id: 'ar', en: 'Arabic Speaking Chauffeur', ar: 'سائق يتحدث العربية' },
  { id: 'fr_eu', en: 'European Language Specialist', ar: 'متحدث باللغات الأوروبية' },
];

const SAFARI_RESERVES: BilingualOption[] = [
  { id: 'mleiha', en: 'Mleiha Archaeological Reserve (Sharjah)', ar: 'محمية مليحة الأثرية (الشارقة)' },
  { id: 'al_badayer', en: 'Al Badayer Red Dunes Private Enclosure', ar: 'كثبان البداير الحمراء — محمية خاصة' },
  { id: 'ddcr', en: 'Dubai Desert Conservation Reserve', ar: 'محمية دبي الصحراوية' },
  { id: 'liwa', en: 'Liwa Empty Quarter Luxury Dunes', ar: 'صحراء ليوا — الربع الخالي' },
];

const SAFARI_SETTINGS: BilingualOption[] = [
  { id: 'private_majlis', en: 'Private Candlelit Dune Majlis & Chef', ar: 'مجلس صحراوي خاص مع طاهٍ مباشر' },
  { id: 'starlight_pavilion', en: 'Overnight Luxury Starlight Suite Tent', ar: 'مبيت صحراوي فاخر تحت النجوم' },
  { id: 'sunrise_expedition', en: 'Private Sunrise Dune Drive & Breakfast', ar: 'جولة شروق خاصة مع إفطار فاخر' },
];

const BESPOKE_INCLUSIONS: BilingualOption[] = [
  { id: 'private_g_class', en: 'Private Mercedes G-Class / Defender 4x4', ar: 'سيارة دفع رباعي خاصة (G-Class / Defender)' },
  { id: 'falconry', en: 'Private Falconry & Arabian Horse Show', ar: 'عرض صقارة وخيول عربية خاص' },
  { id: 'private_chef', en: 'Dedicated Michelin-Style Desert Chef', ar: 'طاهٍ خاص لقائمة طعام مخصصة' },
  { id: 'astronomer', en: 'Private Stargazing & Astronomer Guide', ar: 'جلسة رصد فلكي خاصة' },
  { id: 'fast_track', en: 'VIP Fast-Track Airport Protocol', ar: 'خدمة إنهاء إجراءات VIP السريعة' },
  { id: 'nda_privacy', en: 'Strict Privacy & Discreet NDA Dispatch', ar: 'بروتوكول سرية وخصوصية مشدد' },
];

const BUDGET_TIERS: BilingualOption[] = [
  { id: '5k_15k', en: 'AED 5,000 – 15,000', ar: '5,000 – 15,000 درهم' },
  { id: '15k_35k', en: 'AED 15,000 – 35,000', ar: '15,000 – 35,000 درهم' },
  { id: '35k_75k', en: 'AED 35,000 – 75,000', ar: '35,000 – 75,000 درهم' },
  { id: '75k_plus', en: 'AED 75,000+ Bespoke Retainer', ar: '+75,000 درهم (تنسيق شامل)' },
];

export function VipConciergeForm({
  lang,
  settings,
  defaultScope = 'combined',
  sourcePage = '/',
}: VipConciergeFormProps) {
  const isAr = lang === 'ar';

  const [scope, setScope] = useState<ConciergeScope>(defaultScope);
  const [fleetId, setFleetId] = useState(FLEET_OPTIONS[0].id);
  const [transferModeId, setTransferModeId] = useState(TRANSFER_MODES[0].id);
  const [pickupHubId, setPickupHubId] = useState(PICKUP_HUBS[0].id);
  const [driverLangId, setDriverLangId] = useState(CHAUFFEUR_LANGUAGES[0].id);
  const [flightTailCode, setFlightTailCode] = useState('');

  const [reserveId, setReserveId] = useState(SAFARI_RESERVES[0].id);
  const [safariSettingId, setSafariSettingId] = useState(SAFARI_SETTINGS[0].id);
  const [selectedInclusions, setSelectedInclusions] = useState<string[]>([
    'private_g_class',
    'private_chef',
    'nda_privacy',
  ]);
  const [dietaryNotes, setDietaryNotes] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+971');
  const [phone, setPhone] = useState('');
  const [travelDates, setTravelDates] = useState('');
  const [guestsCount, setGuestsCount] = useState(2);
  const [budgetId, setBudgetId] = useState(BUDGET_TIERS[1].id);
  const [extraRequests, setExtraRequests] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [lastFingerprint, setLastFingerprint] = useState<{ sig: string; at: number } | null>(null);

  const toggleInclusion = (id: string) => {
    setSelectedInclusions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const labelOf = (list: BilingualOption[], id: string) => {
    const found = list.find((item) => item.id === id) ?? list[0];
    return isAr ? found.ar : found.en;
  };

  const showChauffeur = scope === 'combined' || scope === 'chauffeur';
  const showSafari = scope === 'combined' || scope === 'safari';

  const assembledBrief = useMemo(() => {
    const parts: string[] = [];
    const scopeLabel =
      scope === 'combined'
        ? 'VIP Chauffeur + Private Luxury Desert Safari'
        : scope === 'chauffeur'
          ? 'VIP Executive Chauffeur Only'
          : 'Private Luxury Desert Safari Only';
    parts.push(`[VIP CONCIERGE BRIEF · ${scopeLabel}]`);

    if (showChauffeur) {
      parts.push(
        `Chauffeur Fleet: ${FLEET_OPTIONS.find((f) => f.id === fleetId)?.en ?? fleetId} | Protocol: ${
          TRANSFER_MODES.find((m) => m.id === transferModeId)?.en ?? transferModeId
        } | Chauffeur Language: ${
          CHAUFFEUR_LANGUAGES.find((l) => l.id === driverLangId)?.en ?? driverLangId
        }`,
      );
      if (flightTailCode.trim()) {
        parts.push(`Flight / Tail Ref: ${flightTailCode.trim()}`);
      }
    }

    if (showSafari) {
      parts.push(
        `Desert Reserve: ${SAFARI_RESERVES.find((r) => r.id === reserveId)?.en ?? reserveId} | Setting: ${
          SAFARI_SETTINGS.find((s) => s.id === safariSettingId)?.en ?? safariSettingId
        }`,
      );
      if (selectedInclusions.length > 0) {
        const incLabels = selectedInclusions
          .map((id) => BESPOKE_INCLUSIONS.find((b) => b.id === id)?.en ?? id)
          .join(', ');
        parts.push(`Bespoke Inclusions: ${incLabels}`);
      }
      if (dietaryNotes.trim()) {
        parts.push(`Hospitality & Dietary: ${dietaryNotes.trim()}`);
      }
    }

    if (extraRequests.trim()) {
      parts.push(`Private Concierge Notes: ${extraRequests.trim()}`);
    }

    return parts.join('\n').slice(0, 2450);
  }, [
    scope,
    showChauffeur,
    showSafari,
    fleetId,
    transferModeId,
    driverLangId,
    flightTailCode,
    reserveId,
    safariSettingId,
    selectedInclusions,
    dietaryNotes,
    extraRequests,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const serviceCategory: ServiceSlug = scope === 'chauffeur' ? 'car_rental' : 'holiday_package';
    const originLabel = PICKUP_HUBS.find((p) => p.id === pickupHubId)?.en ?? '';
    const destinationLabel = showSafari
      ? SAFARI_RESERVES.find((r) => r.id === reserveId)?.en ?? 'Sharjah Desert Reserve'
      : 'UAE Executive Chauffeur Circuit';
    const budgetLabel = BUDGET_TIERS.find((b) => b.id === budgetId)?.en ?? '';
    const fleetLabel = showChauffeur
      ? (FLEET_OPTIONS.find((f) => f.id === fleetId)?.en ?? '').slice(0, 40)
      : '';

    const parsed = publicInquirySchema.safeParse({
      serviceCategory,
      customerName,
      email,
      countryCode,
      phone,
      destination: destinationLabel,
      origin: originLabel,
      travelDates,
      travelersCount: guestsCount,
      budget: budgetLabel,
      message: assembledBrief,
      sourcePage,
      language: lang,
      tripType: 'VIP Concierge',
      cabinClass: fleetLabel,
      visaType: '',
      documentAttachmentName: '',
    });

    if (!parsed.success) {
      setErrorMsg(
        isAr
          ? 'يرجى التحقق من إدخال الاسم، البريد الإلكتروني، ورقم الهاتف بشكل صحيح.'
          : 'Please verify your name, email address, and phone number.',
      );
      return;
    }

    const sig = `${parsed.data.email}|${serviceCategory}|${parsed.data.destination}|${fleetId}|${reserveId}`;
    if (lastFingerprint && lastFingerprint.sig === sig && Date.now() - lastFingerprint.at < 45_000) {
      setErrorMsg(
        isAr
          ? 'تم إرسال هذا الطلب الخاص قبل لحظات. يمكنك مراجعة رقم المرجع أدناه.'
          : 'This VIP concierge request was just submitted. Please refer to your reference below.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitPublicInquiry(parsed.data);
      setSubmittedRef(result.referenceNumber);
      setLastFingerprint({ sig, at: Date.now() });
    } catch (err) {
      console.error('VIP concierge submission failed:', err);
      setErrorMsg(
        isAr
          ? 'تعذر إرسال طلب الكونسيرج حالياً. يرجى المحاولة أو التواصل مباشرة عبر واتساب كبار الشخصيات.'
          : 'Unable to submit your concierge brief right now. Please retry or contact our private desk on WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForAnother = () => {
    setSubmittedRef(null);
    setErrorMsg('');
    setExtraRequests('');
    setDietaryNotes('');
    setFlightTailCode('');
  };

  const waVipUrl = buildSafeWhatsappUrl(
    settings.whatsappNumber,
    isAr
      ? `مرحباً مكتب كبار الشخصيات في الغروب للسياحة، أود تنسيق خدمة سائق خاص ورحلة صحراوية فاخرة${
          submittedRef ? ` (مرجع: ${submittedRef})` : ''
        }.`
      : `Hello Al Goroob Private Concierge Desk, I would like to arrange bespoke chauffeur & luxury desert safari service${
          submittedRef ? ` (Ref: ${submittedRef})` : ''
        }.`,
  );

  return (
    <div
      id="vip-concierge"
      className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm"
    >
      {/* Editorial Navy & Gold Concierge Banner */}
      <div className="relative bg-[#10243A] dark:bg-[#07101B] text-white overflow-hidden border-b border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 relative z-10">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#C6A36A]">
                <Crown className="w-4 h-4 shrink-0" />
                <span>
                  {isAr
                    ? 'قسم الضيافة الخاصة وكبار الشخصيات · الشارقة والإمارات'
                    : 'Al Goroob Private Client Desk · Sharjah & UAE'}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-semibold text-white text-balance">
                {isAr
                  ? 'حجز الكونسيرج الخاص: سائق تنفيذي ورحلات صحراوية فاخرة'
                  : 'VIP Concierge Booking: Executive Chauffeur & Private Desert Safari'}
              </h3>
              <p className="text-sm text-white/80 max-w-2xl leading-relaxed">
                {isAr
                  ? 'تنسيق شخصي لسيارات المايباخ والرولز رويس من صالات الطيران الخاصة، مع مخيمات صحراوية معزولة وطهاة مباشرين وفق أعلى معايير الخصوصية.'
                  : 'Bespoke fleet dispatch from private aviation terminals paired with secluded Sharjah and UAE desert reserve dining, tailored entirely to your itinerary and privacy protocol.'}
              </p>
            </div>

            {/* Scope Selector */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  {
                    id: 'combined',
                    en: 'Chauffeur + Desert Safari',
                    ar: 'سائق خاص + سفاري فاخر',
                  },
                  {
                    id: 'chauffeur',
                    en: 'Executive Chauffeur Only',
                    ar: 'سائق تنفيذي فقط',
                  },
                  {
                    id: 'safari',
                    en: 'Private Desert Safari Only',
                    ar: 'سفاري صحراوي خاص فقط',
                  },
                ] as const
              ).map((item) => {
                const active = scope === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setScope(item.id)}
                    className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#C6A36A] text-[#10243A] border-[#C6A36A]'
                        : 'bg-white/5 text-white border-white/20 hover:border-[#C6A36A]'
                    }`}
                  >
                    {isAr ? item.ar : item.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Curated Photography Panel */}
          <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full">
            <BrandImage
              src={scope === 'chauffeur' ? GENERATED_IMAGES.carRental : GENERATED_IMAGES.sharjahDesert}
              alt={isAr ? 'خدمات كبار الشخصيات والصحراء في الشارقة' : 'Private desert and executive chauffeur concierge'}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#10243A] via-[#10243A]/45 to-transparent" />
            <div className="absolute bottom-4 start-4 end-4 p-4 rounded-lg bg-[#0B1726]/80 backdrop-blur-sm border border-white/15 flex items-center justify-between gap-3">
              <div className="text-xs">
                <p className="text-[#C6A36A] font-semibold">
                  {isAr ? 'مكتب التنسيق الفوري' : 'Dedicated Account Director'}
                </p>
                <p className="text-white/80 mt-0.5">
                  {isAr
                    ? 'متاح 24/7 لرحلات الطيران الخاص والفنادق'
                    : '24/7 dispatch for private terminals & luxury resorts'}
                </p>
              </div>
              <ShieldCheck className="w-5 h-5 text-[#C6A36A] shrink-0" />
            </div>
          </div>
        </div>
      </div>

      {/* Form Body */}
      <div className="p-6 sm:p-8 lg:p-10">
        {submittedRef ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: MOTION_EASE }}
            className="rounded-xl bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-lg font-semibold text-[#10243A] dark:text-white">
                    {isAr
                      ? 'تم استلام طلب الكونسيرج الخاص بنجاح'
                      : 'Private VIP Concierge Brief Confirmed'}
                  </h4>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {isAr
                      ? 'يتولى مستشار كبار الشخصيات في الشارقة مراجعة تفضيلات الأسطول والتجربة الصحراوية والتواصل معك فوراً.'
                      : 'Our Sharjah private travel director is reviewing your chauffeur and desert curation preferences and will respond directly.'}
                  </p>
                </div>
              </div>
              <div className="shrink-0">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isAr ? 'الرقم المرجعي' : 'Reference ID'}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono text-base font-semibold text-[#10243A] dark:text-[#C6A36A] tabular-nums">
                    {submittedRef}
                  </span>
                  <CopyButton value={submittedRef} lang={lang} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
              {showChauffeur && (
                <div>
                  <p className="text-slate-500 dark:text-slate-400">
                    {isAr ? 'الفئة المختارة' : 'Executive Fleet'}
                  </p>
                  <p className="font-semibold text-[#10243A] dark:text-white mt-0.5">
                    {labelOf(FLEET_OPTIONS, fleetId)}
                  </p>
                </div>
              )}
              {showSafari && (
                <div>
                  <p className="text-slate-500 dark:text-slate-400">
                    {isAr ? 'المحمية الصحراوية' : 'Desert Reserve'}
                  </p>
                  <p className="font-semibold text-[#10243A] dark:text-white mt-0.5">
                    {labelOf(SAFARI_RESERVES, reserveId)}
                  </p>
                </div>
              )}
              <div>
                <p className="text-slate-500 dark:text-slate-400">
                  {isAr ? 'الضيوف والميزانية' : 'Party & Tier'}
                </p>
                <p className="font-semibold text-[#10243A] dark:text-white mt-0.5">
                  {guestsCount} {isAr ? 'ضيوف' : 'Guests'} · {labelOf(BUDGET_TIERS, budgetId)}
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">
                  {isAr ? 'نقطة الاستقبال' : 'Pick-up Hub'}
                </p>
                <p className="font-semibold text-[#10243A] dark:text-white mt-0.5">
                  {labelOf(PICKUP_HUBS, pickupHubId)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={waVipUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#10243A] text-white text-xs sm:text-sm font-semibold hover:bg-[#163B55] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#C6A36A]" />
                <span>{isAr ? 'متابعة فورية عبر واتساب VIP' : 'Priority WhatsApp Dispatch'}</span>
              </a>
              <Button variant="outline" size="md" onClick={resetForAnother}>
                {isAr ? 'تقديم طلب كونسيرج جديد' : 'Submit Another VIP Brief'}
              </Button>
            </div>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-10" noValidate>
            {errorMsg && <AlertBanner tone="error" message={errorMsg} />}

            {/* Section 1: Chauffeur Specifications */}
            {showChauffeur && (
              <div className="space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <Car className="w-4 h-4 text-[#527F83] dark:text-[#C6A36A]" />
                  <h4 className="text-base font-semibold text-[#10243A] dark:text-white">
                    {isAr
                      ? '01. تفضيلات السائق التنفيذي والأسطول الفاخر'
                      : '01. Executive Chauffeur & Fleet Preferences'}
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <FormField
                    label={isAr ? 'فئة السيارة التنفيذية' : 'Executive Vehicle Class'}
                    htmlFor="vip-fleet-select"
                  >
                    <SelectField
                      id="vip-fleet-select"
                      value={fleetId}
                      onChange={(e) => setFleetId(e.target.value)}
                    >
                      {FLEET_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </SelectField>
                  </FormField>

                  <FormField
                    label={isAr ? 'نمط الخدمة والمدة' : 'Dispatch Protocol & Duration'}
                    htmlFor="vip-transfer-mode"
                  >
                    <SelectField
                      id="vip-transfer-mode"
                      value={transferModeId}
                      onChange={(e) => setTransferModeId(e.target.value)}
                    >
                      {TRANSFER_MODES.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </SelectField>
                  </FormField>

                  <FormField
                    label={isAr ? 'نقطة الاستقبال أو المغادرة' : 'Primary Pick-up Hub'}
                    htmlFor="vip-pickup-hub"
                  >
                    <SelectField
                      id="vip-pickup-hub"
                      value={pickupHubId}
                      onChange={(e) => setPickupHubId(e.target.value)}
                    >
                      {PICKUP_HUBS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </SelectField>
                  </FormField>

                  <FormField
                    label={isAr ? 'لغة السائق المفضلة' : 'Chauffeur Language Preference'}
                    htmlFor="vip-driver-lang"
                  >
                    <SelectField
                      id="vip-driver-lang"
                      value={driverLangId}
                      onChange={(e) => setDriverLangId(e.target.value)}
                    >
                      {CHAUFFEUR_LANGUAGES.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </SelectField>
                  </FormField>

                  <FormField
                    label={isAr ? 'رقم الرحلة أو الطائرة الخاصة (اختياري)' : 'Flight Number / Private Tail (Optional)'}
                    htmlFor="vip-flight-tail"
                  >
                    <TextInput
                      id="vip-flight-tail"
                      value={flightTailCode}
                      onChange={(e) => setFlightTailCode(e.target.value)}
                      placeholder={isAr ? 'مثال: G9101 أو طيران خاص' : 'e.g. G9101 or Private Jet'}
                    />
                  </FormField>
                </div>
              </div>
            )}

            {/* Section 2: Luxury Desert Safari Preferences */}
            {showSafari && (
              <div className="space-y-5">
                <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800">
                  <Compass className="w-4 h-4 text-[#527F83] dark:text-[#C6A36A]" />
                  <h4 className="text-base font-semibold text-[#10243A] dark:text-white">
                    {isAr
                      ? `${showChauffeur ? '02.' : '01.'} تخصيص السفاري الصحراوي الفاخر والضيافة`
                      : `${showChauffeur ? '02.' : '01.'} Private Desert Reserve & Hospitality Curation`}
                  </h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    label={isAr ? 'المحمية أو الوجهة الصحراوية' : 'Desert Reserve Location'}
                    htmlFor="vip-reserve-select"
                  >
                    <SelectField
                      id="vip-reserve-select"
                      value={reserveId}
                      onChange={(e) => setReserveId(e.target.value)}
                    >
                      {SAFARI_RESERVES.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </SelectField>
                  </FormField>

                  <FormField
                    label={isAr ? 'تجربة المجلس والمبيت' : 'Evening / Overnight Experience'}
                    htmlFor="vip-safari-setting"
                  >
                    <SelectField
                      id="vip-safari-setting"
                      value={safariSettingId}
                      onChange={(e) => setSafariSettingId(e.target.value)}
                    >
                      {SAFARI_SETTINGS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </SelectField>
                  </FormField>

                  <FormField
                    label={isAr ? 'التفضيلات الغذائية والضيافة' : 'Dining & Hospitality Notes'}
                    htmlFor="vip-dietary-notes"
                  >
                    <TextInput
                      id="vip-dietary-notes"
                      value={dietaryNotes}
                      onChange={(e) => setDietaryNotes(e.target.value)}
                      placeholder={
                        isAr
                          ? 'مثال: عشاء حلال خاص، خالٍ من المكسرات، قهوة مختصة...'
                          : 'e.g. Halal fine dining, nut-free, artisan mocktails...'
                      }
                    />
                  </FormField>
                </div>

                {/* Curated Inclusions Grid */}
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {isAr
                      ? 'اختر الإضافات والتجهيزات الحصرية المطلوبة:'
                      : 'Select bespoke inclusions & security protocols:'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {BESPOKE_INCLUSIONS.map((item) => {
                      const checked = selectedInclusions.includes(item.id);
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          onClick={() => toggleInclusion(item.id)}
                          whileTap={{ scale: 0.99 }}
                          transition={SPRING_SNAPPY}
                          className={`text-start px-3.5 py-2.5 rounded-lg border text-xs font-medium flex items-center gap-2.5 transition-colors ${
                            checked
                              ? 'bg-[#10243A] text-white border-[#C6A36A] dark:bg-[#163B55]'
                              : 'bg-[#F7F4ED] dark:bg-[#0D1B2C] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-[#C6A36A]'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-[#C6A36A] border-[#C6A36A] text-[#10243A]'
                                : 'border-slate-400 dark:border-slate-600'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                          </span>
                          <span>{isAr ? item.ar : item.en}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Section 3: Guest & Dispatch Details */}
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 pb-3 border-b border-slate-200 dark:border-slate-800">
                <Crown className="w-4 h-4 text-[#527F83] dark:text-[#C6A36A]" />
                <h4 className="text-base font-semibold text-[#10243A] dark:text-white">
                  {isAr
                    ? `${showChauffeur && showSafari ? '03.' : '02.'} بيانات الضيف والمواعيد`
                    : `${showChauffeur && showSafari ? '03.' : '02.'} Principal Guest & Schedule`}
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <FormField label={isAr ? 'الاسم الكامل / اللقب' : 'Full Name / Title'} htmlFor="vip-name" required>
                  <TextInput
                    id="vip-name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isAr ? 'الاسم الكامل' : 'Principal guest or assistant'}
                  />
                </FormField>

                <FormField label={isAr ? 'البريد الإلكتروني' : 'Email Address'} htmlFor="vip-email" required>
                  <TextInput
                    id="vip-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="office@domain.com"
                    dir="ltr"
                  />
                </FormField>

                <FormField label={isAr ? 'الهاتف / واتساب المباشر' : 'Direct Phone / WhatsApp'} htmlFor="vip-phone" required>
                  <PhoneInput
                    phoneId="vip-phone"
                    required
                    countryCode={countryCode}
                    onCountryCodeChange={setCountryCode}
                    phone={phone}
                    onPhoneChange={setPhone}
                    placeholder="50 123 4567"
                  />
                </FormField>

                <FormField label={isAr ? 'عدد الضيوف' : 'Guests Count'} htmlFor="vip-guests">
                  <NumberStepper
                    id="vip-guests"
                    min={1}
                    max={20}
                    value={guestsCount}
                    onChange={setGuestsCount}
                    ariaLabel={isAr ? 'عدد الضيوف' : 'Number of VIP guests'}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <FormField label={isAr ? 'التواريخ المفضلة' : 'Preferred Date(s)'} htmlFor="vip-dates">
                  <TextInput
                    id="vip-dates"
                    value={travelDates}
                    onChange={(e) => setTravelDates(e.target.value)}
                    placeholder={isAr ? 'مثال: 18 – 21 ديسمبر' : 'e.g. 18 – 21 Dec 2026'}
                  />
                </FormField>

                <FormField label={isAr ? 'النطاق التقديري للميزانية' : 'Indicative Budget Tier'} htmlFor="vip-budget">
                  <SelectField
                    id="vip-budget"
                    value={budgetId}
                    onChange={(e) => setBudgetId(e.target.value)}
                  >
                    {BUDGET_TIERS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {isAr ? opt.ar : opt.en}
                      </option>
                    ))}
                  </SelectField>
                </FormField>

                {!showChauffeur && (
                  <FormField
                    label={isAr ? 'نقطة الانطلاق / الفندق' : 'Pick-up Resort or Residence'}
                    htmlFor="vip-safari-pickup"
                  >
                    <SelectField
                      id="vip-safari-pickup"
                      value={pickupHubId}
                      onChange={(e) => setPickupHubId(e.target.value)}
                    >
                      {PICKUP_HUBS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {isAr ? opt.ar : opt.en}
                        </option>
                      ))}
                    </SelectField>
                  </FormField>
                )}
              </div>

              <FormField
                label={isAr ? 'ملاحظات خاصة، حراسة، أو ترتيبات إضافية' : 'Additional Bespoke Requests or Security Preferences'}
                htmlFor="vip-extra-requests"
              >
                <TextareaField
                  id="vip-extra-requests"
                  rows={3}
                  value={extraRequests}
                  onChange={(e) => setExtraRequests(e.target.value)}
                  placeholder={
                    isAr
                      ? 'أضف أي ترتيبات تتعلق بالخصوصية، التصوير، مقاعد الأطفال التنفيذية، أو تنسيق الفنادق...'
                      : 'Specify private security coordination, child executive seats, photography permissions, or suite pairing...'
                  }
                />
              </FormField>
            </div>

            {/* Submit Strip */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAr
                  ? 'تُعالج جميع طلبات كبار الشخصيات بسرية تامة ويُؤكد السعر النهائي كتابياً قبل التنفيذ.'
                  : 'All private client briefs are handled in strict confidence with written confirmation before dispatch.'}
              </p>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={waVipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-[#10243A] dark:text-white hover:border-[#C6A36A] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#527F83] dark:text-[#C6A36A]" />
                  <span>{isAr ? 'مكتب واتساب VIP' : 'WhatsApp VIP Desk'}</span>
                </a>
                <Button type="submit" variant="gold" size="lg" disabled={submitting}>
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? isAr
                        ? 'جاري التسجيل...'
                        : 'Dispatching...'
                      : isAr
                        ? 'إرسال طلب الكونسيرج الخاص'
                        : 'Submit VIP Concierge Brief'}
                  </span>
                </Button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
