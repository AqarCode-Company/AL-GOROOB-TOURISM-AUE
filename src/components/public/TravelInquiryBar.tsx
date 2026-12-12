import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, FileUp, MessageCircle, Send } from 'lucide-react';
import { COPY, SERVICE_LABELS } from '../../lib/i18n.ts';
import { submitPublicInquiry } from '../../lib/firestoreService.ts';
import { buildSafeWhatsappUrl, publicInquirySchema } from '../../lib/validation.ts';
import {
  AlertBanner,
  AnimatedTabs,
  Button,
  CopyButton,
  FormField,
  MOTION_EASE,
  NumberStepper,
  PhoneInput,
  SelectField,
  TextInput,
} from '../ui/index.ts';
import type { BusinessSettings, Language, ServiceSlug } from '../../lib/types.ts';

interface TravelInquiryBarProps {
  lang: Language;
  settings: BusinessSettings;
  selectedService: ServiceSlug;
  preselectedDestination?: string;
  preselectedVisaType?: string;
  preselectedTravelersCount?: number;
  preselectedNotes?: string;
  sourcePage?: string;
  overlapHero?: boolean;
  onSelectService: (svc: ServiceSlug) => void;
}

const SERVICE_TABS: ServiceSlug[] = [
  'flight',
  'hotel',
  'holiday_package',
  'visa',
  'car_rental',
  'cruise',
  'travel_insurance',
  'general',
];

const ALLOWED_DOC_MIMES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const MAX_DOC_BYTES = 5 * 1024 * 1024;

export function TravelInquiryBar({
  lang,
  settings,
  selectedService,
  preselectedDestination = '',
  preselectedVisaType = '',
  preselectedTravelersCount,
  preselectedNotes = '',
  sourcePage = '/',
  overlapHero = true,
  onSelectService,
}: TravelInquiryBarProps) {
  const t = COPY[lang].inquiry;
  const isAr = lang === 'ar';

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+971');
  const [phone, setPhone] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState(preselectedDestination);
  const [travelDates, setTravelDates] = useState('');
  const [travelersCount, setTravelersCount] = useState(preselectedTravelersCount ?? 2);
  const [budget, setBudget] = useState('');
  const [tripType, setTripType] = useState('Round trip');
  const [cabinClass, setCabinClass] = useState('Economy');
  const [visaType, setVisaType] = useState(preselectedVisaType || 'Tourist Visa');
  const [documentAttachmentName, setDocumentAttachmentName] = useState('');
  const [docError, setDocError] = useState('');
  const [message, setMessage] = useState(preselectedNotes);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [lastFingerprint, setLastFingerprint] = useState<{ sig: string; at: number } | null>(null);

  useEffect(() => {
    if (preselectedDestination) {
      setDestination(preselectedDestination);
    }
  }, [preselectedDestination]);

  useEffect(() => {
    if (preselectedVisaType) {
      setVisaType(preselectedVisaType);
    }
  }, [preselectedVisaType]);

  useEffect(() => {
    if (typeof preselectedTravelersCount === 'number' && preselectedTravelersCount >= 1) {
      setTravelersCount(preselectedTravelersCount);
    }
  }, [preselectedTravelersCount]);

  useEffect(() => {
    if (preselectedNotes) {
      setMessage(preselectedNotes);
    }
  }, [preselectedNotes]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDocError('');
    const file = e.target.files?.[0];
    if (!file) {
      setDocumentAttachmentName('');
      return;
    }
    if (!ALLOWED_DOC_MIMES.has(file.type)) {
      setDocError(isAr ? 'يُسمح فقط بملفات PDF أو JPG أو PNG.' : 'Only PDF, JPG, or PNG files are permitted.');
      e.target.value = '';
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setDocError(isAr ? 'الحد الأقصى لحجم الملف 5 ميجابايت.' : 'Maximum file size is 5 MB.');
      e.target.value = '';
      return;
    }
    setDocumentAttachmentName(`${file.name} (${Math.round(file.size / 1024)} KB)`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsed = publicInquirySchema.safeParse({
      serviceCategory: selectedService,
      customerName,
      email,
      countryCode,
      phone,
      destination,
      origin,
      travelDates,
      travelersCount: Number(travelersCount) || 1,
      budget,
      message,
      sourcePage,
      language: lang,
      tripType: selectedService === 'flight' ? tripType : '',
      cabinClass: selectedService === 'flight' ? cabinClass : '',
      visaType: selectedService === 'visa' ? visaType : '',
      documentAttachmentName: selectedService === 'visa' ? documentAttachmentName : '',
    });

    if (!parsed.success) {
      setErrorMsg(t.validationFailed);
      return;
    }

    const sig = `${selectedService}|${email.toLowerCase()}|${destination.toLowerCase()}`;
    if (lastFingerprint && lastFingerprint.sig === sig && Date.now() - lastFingerprint.at < 30000) {
      setErrorMsg(t.duplicateBlocked);
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitPublicInquiry(parsed.data);
      setSubmittedRef(res.referenceNumber);
      setLastFingerprint({ sig, at: Date.now() });
    } catch {
      setErrorMsg(
        isAr
          ? 'تعذر حفظ الاستفسار الآن. يرجى المحاولة مرة أخرى أو التواصل عبر واتساب.'
          : 'Unable to save your inquiry right now. Please try again or reach us via WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForAnother = () => {
    setSubmittedRef(null);
    setMessage('');
    setDocumentAttachmentName('');
    setErrorMsg('');
  };

  const whatsappSummary = isAr
    ? `مرحباً الغروب للسياحة، رقمي المرجعي هو ${submittedRef ?? ''} بخصوص خدمة ${SERVICE_LABELS[selectedService].ar}${destination ? ` (${destination})` : ''}.`
    : `Hello Al Goroob Tourism, my inquiry reference is ${submittedRef ?? ''} for ${SERVICE_LABELS[selectedService].en}${destination ? ` (${destination})` : ''}.`;

  const tabOptions = SERVICE_TABS.map((slug) => ({
    id: slug,
    label: SERVICE_LABELS[slug][lang],
  }));

  const hasSeparateDatesRow = selectedService === 'flight' || selectedService === 'visa';

  return (
    <section
      id="inquiry-builder"
      className={`relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 ${
        overlapHero ? '-mt-10 sm:-mt-16' : 'mt-0'
      }`}
      aria-labelledby="inquiry-heading"
    >
      <div className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-5 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 id="inquiry-heading" className="text-xl sm:text-2xl font-semibold text-[#10243A] dark:text-white tracking-tight">
              {t.heading}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t.subheading}</p>
          </div>
          <p className="text-xs font-mono text-[#527F83] dark:text-[#C6A36A] tabular-nums shrink-0">
            {isAr ? 'عملة التسعير الافتراضية: AED' : 'Default currency: AED'}
          </p>
        </div>

        {/* Service Selector Tabs */}
        <div className="py-4 border-b border-slate-100 dark:border-slate-800">
          <AnimatedTabs
            tabs={tabOptions}
            activeId={selectedService}
            layoutGroupId={`inquiry-tabs-${sourcePage}`}
            ariaLabel="Service Category"
            onChange={(slug) => {
              onSelectService(slug);
              setSubmittedRef(null);
              setErrorMsg('');
            }}
          />
        </div>

        <AnimatePresence mode="wait">
          {submittedRef ? (
            <motion.div
              key="inquiry-success"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: MOTION_EASE }}
              className="py-8 text-center max-w-xl mx-auto"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 mb-4">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-[#10243A] dark:text-white">{t.successTitle}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{t.successBody}</p>
              <div className="my-5 inline-flex items-center gap-3 px-5 py-3 bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-700 rounded-lg">
                <span className="font-mono text-lg font-semibold text-[#10243A] dark:text-[#C6A36A] tabular-nums">
                  {submittedRef}
                </span>
                <CopyButton value={submittedRef} lang={lang} />
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-2">
                <a
                  href={buildSafeWhatsappUrl(settings.whatsappNumber, whatsappSummary)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#10243A] dark:bg-[#C6A36A] text-white dark:text-[#10243A] rounded-lg hover:bg-[#163B55] dark:hover:bg-[#d5b57e] transition-colors whitespace-nowrap min-h-[44px]"
                >
                  <MessageCircle className="w-4 h-4 text-[#C6A36A] dark:text-[#10243A]" />
                  <span>{t.whatsappHandoff}</span>
                </a>
                <Button variant="outline" onClick={resetForAnother}>
                  {t.submitAnother}
                </Button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">{t.whatsappDisclaimer}</p>
            </motion.div>
          ) : (
            <motion.form
              key="inquiry-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
              className="pt-6 space-y-5"
              noValidate
            >
              <AlertBanner tone="error" message={errorMsg} onDismiss={() => setErrorMsg('')} />

              {/* Row 1: Service-specific fields */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedService}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: MOTION_EASE }}
                >
                  {selectedService === 'flight' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                      <FormField label={t.tripType} htmlFor="inq-trip-type">
                        <SelectField
                          id="inq-trip-type"
                          value={tripType}
                          onChange={(e) => setTripType(e.target.value)}
                        >
                          <option value="Round trip">{isAr ? 'ذهاب وعودة' : 'Round trip'}</option>
                          <option value="One-way">{isAr ? 'ذهاب فقط' : 'One-way'}</option>
                          <option value="Multi-city">{isAr ? 'متعدد الوجهات' : 'Multi-city'}</option>
                        </SelectField>
                      </FormField>
                      <FormField label={t.cabinClass} htmlFor="inq-cabin-class">
                        <SelectField
                          id="inq-cabin-class"
                          value={cabinClass}
                          onChange={(e) => setCabinClass(e.target.value)}
                        >
                          <option value="Economy">{isAr ? 'الدرجة السياحية' : 'Economy'}</option>
                          <option value="Premium Economy">{isAr ? 'السياحية الممتازة' : 'Premium Economy'}</option>
                          <option value="Business">{isAr ? 'درجة الأعمال' : 'Business'}</option>
                          <option value="First">{isAr ? 'الدرجة الأولى' : 'First Class'}</option>
                        </SelectField>
                      </FormField>
                      <FormField label={t.origin} htmlFor="inq-origin">
                        <TextInput
                          id="inq-origin"
                          type="text"
                          value={origin}
                          onChange={(e) => setOrigin(e.target.value)}
                          placeholder={isAr ? 'مثال: الشارقة / دبي' : 'e.g. Sharjah (SHJ) / Dubai (DXB)'}
                        />
                      </FormField>
                      <FormField label={t.destination} htmlFor="inq-destination">
                        <TextInput
                          id="inq-destination"
                          type="text"
                          value={destination}
                          onChange={(e) => setDestination(e.target.value)}
                          placeholder={isAr ? 'مثال: لندن / إسطنبول' : 'e.g. London, Istanbul, Cairo'}
                        />
                      </FormField>
                    </div>
                  )}

                  {selectedService === 'visa' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                      <FormField label={t.visaType} htmlFor="inq-visa-type">
                        <SelectField
                          id="inq-visa-type"
                          value={visaType}
                          onChange={(e) => setVisaType(e.target.value)}
                        >
                          <option value="Tourist Visa">{isAr ? 'تأشيرة سياحية' : 'Tourist Visa'}</option>
                          <option value="Business Visa">{isAr ? 'تأشيرة أعمال' : 'Business Visa'}</option>
                          <option value="Family Visit">{isAr ? 'زيارة عائلية' : 'Family Visit'}</option>
                          <option value="Transit Visa">{isAr ? 'تأشيرة عبور' : 'Transit Visa'}</option>
                          <option value="UAE Residency">{isAr ? 'إقامة الإمارات' : 'UAE Residency'}</option>
                          {![
                            'Tourist Visa',
                            'Business Visa',
                            'Family Visit',
                            'Transit Visa',
                            'UAE Residency',
                          ].includes(visaType) && (
                            <option value={visaType}>{visaType}</option>
                          )}
                        </SelectField>
                      </FormField>
                      <FormField label={t.destination} htmlFor="inq-visa-dest">
                        <TextInput
                          id="inq-visa-dest"
                          type="text"
                          value={destination}
                          onChange={(e) => setDestination(e.target.value)}
                          placeholder={isAr ? 'الدولة المطلوبة' : 'Destination country'}
                        />
                      </FormField>
                      <FormField label={t.visaDocument} error={docError} className="sm:col-span-2 lg:col-span-1">
                        <label className="flex items-center gap-2 w-full min-w-0 h-11 px-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B2C] text-xs text-slate-600 dark:text-slate-300 cursor-pointer hover:border-[#10243A] dark:hover:border-[#C6A36A] transition-colors">
                          <FileUp className="w-4 h-4 shrink-0 text-[#527F83] dark:text-[#C6A36A]" />
                          <span className="truncate">
                            {documentAttachmentName || (isAr ? 'اختيار ملف (اختياري)' : 'Attach passport/doc copy (optional)')}
                          </span>
                          <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="sr-only" />
                        </label>
                      </FormField>
                    </div>
                  )}

                  {!hasSeparateDatesRow && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
                      <FormField label={t.destination} htmlFor="inq-general-dest">
                        <TextInput
                          id="inq-general-dest"
                          type="text"
                          value={destination}
                          onChange={(e) => setDestination(e.target.value)}
                          placeholder={isAr ? 'الوجهة أو المدينة' : 'Destination city or country'}
                        />
                      </FormField>
                      <FormField label={t.travelDates} htmlFor="inq-general-dates">
                        <TextInput
                          id="inq-general-dates"
                          type="text"
                          value={travelDates}
                          onChange={(e) => setTravelDates(e.target.value)}
                          placeholder={isAr ? 'مثال: 15 - 22 يناير' : 'e.g. 15 Jan – 22 Jan'}
                        />
                      </FormField>
                      <FormField label={t.budget} htmlFor="inq-budget" className="sm:col-span-2 lg:col-span-1">
                        <TextInput
                          id="inq-budget"
                          type="text"
                          value={budget}
                          onChange={(e) => setBudget(e.target.value)}
                          placeholder={isAr ? 'مثال: 8,000 درهم' : 'e.g. AED 8,000'}
                        />
                      </FormField>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Row 2: Contact Details + Travelers Stepper (12-column zero-collision responsive grid) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
                <FormField label={t.customerName} required htmlFor="inq-name" className="lg:col-span-3">
                  <TextInput
                    id="inq-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isAr ? 'مثال: طارق القاسمي' : 'e.g. Tariq Al Qasimi'}
                  />
                </FormField>

                <FormField label={t.email} required htmlFor="inq-email" className="lg:col-span-3">
                  <TextInput
                    id="inq-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </FormField>

                <FormField label={t.phone} required htmlFor="inq-phone" className="lg:col-span-4">
                  <PhoneInput
                    phoneId="inq-phone"
                    countryCode={countryCode}
                    phone={phone}
                    required
                    onCountryCodeChange={setCountryCode}
                    onPhoneChange={setPhone}
                  />
                </FormField>

                <FormField label={t.travelers} htmlFor="inq-travelers" className="lg:col-span-2">
                  <NumberStepper
                    id="inq-travelers"
                    value={travelersCount}
                    onChange={setTravelersCount}
                    ariaLabel={t.travelers}
                  />
                </FormField>
              </div>

              {/* Row 3: Dates (for flight/visa) + Preferences + Submit CTA */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                {hasSeparateDatesRow && (
                  <FormField
                    label={t.travelDates}
                    htmlFor="inq-flight-dates"
                    className="sm:col-span-5 lg:col-span-3"
                  >
                    <TextInput
                      id="inq-flight-dates"
                      type="text"
                      value={travelDates}
                      onChange={(e) => setTravelDates(e.target.value)}
                      placeholder={isAr ? 'مثال: 15 - 22 يناير' : 'e.g. 15 Jan – 22 Jan'}
                    />
                  </FormField>
                )}

                <FormField
                  label={t.message}
                  htmlFor="inq-message"
                  className={hasSeparateDatesRow ? 'sm:col-span-7 lg:col-span-6' : 'sm:col-span-8 lg:col-span-9'}
                >
                  <TextInput
                    id="inq-message"
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      isAr
                        ? 'اذكر أي تفاصيل إضافية مثل أعمار الأطفال أو تفضيلات الفندق أو المطار'
                        : 'Add preferences such as child ages, hotel star preference, or flexible dates'
                    }
                  />
                </FormField>

                <div className={hasSeparateDatesRow ? 'sm:col-span-12 lg:col-span-3' : 'sm:col-span-4 lg:col-span-3'}>
                  <Button type="submit" disabled={submitting} size="lg" className="w-full h-11 px-5">
                    <Send className="w-4 h-4 text-[#C6A36A] dark:text-[#10243A]" />
                    <span>{submitting ? t.submitting : t.submit}</span>
                  </Button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
