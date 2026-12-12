import { useState } from 'react';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { BrandImage } from '../BrandImage.tsx';
import { TravelInquiryBar } from './TravelInquiryBar.tsx';
import { ShjFlightTrackerWidget } from './ShjFlightTrackerWidget.tsx';
import { UaeVisaCalculatorWidget, type VisaQuotePrefill } from './UaeVisaCalculatorWidget.tsx';
import { VipConciergeForm } from './VipConciergeForm.tsx';
import {
  AnimatedAccordion,
  Button,
  Card,
  MotionReveal,
  MotionSpotlightCard,
  PageHero,
  SectionHeader,
  StaggerGroup,
  StaggerItem,
} from '../ui/index.ts';
import { COPY } from '../../lib/i18n.ts';
import { buildSafeWhatsappUrl } from '../../lib/validation.ts';
import type {
  BusinessSettings,
  FaqItem,
  Language,
  ServiceCategory,
  ServiceSlug,
} from '../../lib/types.ts';

interface ServiceLandingPageProps {
  service: ServiceCategory;
  allServices: ServiceCategory[];
  faqs: FaqItem[];
  lang: Language;
  darkMode: boolean;
  settings: BusinessSettings;
  onToggleDarkMode: () => void;
  onToggleLang: () => void;
  onNavigatePath: (path: string) => void;
  onNavigateAdmin: () => void;
}

const SLUG_TO_INQUIRY: Record<string, ServiceSlug> = {
  'global-flight-tickets': 'flight',
  'hotel-booking': 'hotel',
  'outbound-holiday-packages': 'holiday_package',
  'inbound-holiday-packages': 'holiday_package',
  'visa-services': 'visa',
  cruises: 'cruise',
  'worldwide-car-rental': 'car_rental',
  'travel-insurance': 'travel_insurance',
};

export function ServiceLandingPage({
  service,
  allServices,
  faqs,
  lang,
  darkMode,
  settings,
  onToggleDarkMode,
  onToggleLang,
  onNavigatePath,
  onNavigateAdmin,
}: ServiceLandingPageProps) {
  const isAr = lang === 'ar';
  const t = COPY[lang];
  const initialSlug = SLUG_TO_INQUIRY[service.slug] || 'general';
  const [selectedService, setSelectedService] = useState<ServiceSlug>(initialSlug);
  const [visaPrefill, setVisaPrefill] = useState<VisaQuotePrefill | null>(null);
  const [prefillDest, setPrefillDest] = useState('');
  const [prefillNotes, setPrefillNotes] = useState('');

  const title = isAr ? service.titleAr : service.titleEn;
  const summary = isAr ? service.summaryAr : service.summaryEn;
  const description = isAr ? service.descriptionAr : service.descriptionEn;
  const requiredInfo = isAr ? service.requiredInfoAr : service.requiredInfoEn;
  const otherServices = allServices.filter((s) => s.slug !== service.slug);

  const waText = isAr
    ? `مرحباً الغروب للسياحة، أود الاستفسار عن خدمة: ${service.titleAr}`
    : `Hello Al Goroob Tourism, I would like to inquire about: ${service.titleEn}`;

  const relatedFaqs = faqs
    .filter((f) => {
      if (service.slug === 'visa-services') return f.category === 'visa' || f.category === 'booking';
      if (service.slug === 'global-flight-tickets') return f.category === 'flights' || f.category === 'booking';
      return true;
    })
    .slice(0, 3);

  const [openFaqId, setOpenFaqId] = useState<string | null>(relatedFaqs[0]?.id ?? null);

  return (
    <div className="bg-[#F7F4ED] dark:bg-[#0B1726] text-[#252B31] dark:text-slate-100">
      <PageHero
        eyebrow={`0${service.displayOrder} · ${isAr ? 'خدمات الغروب للسياحة' : 'Al Goroob Tourism Service'}`}
        title={title}
        subtitle={summary}
        imageSrc={service.heroImage}
        imageAlt={title}
        breadcrumbs={[
          { label: t.nav.home, onClick: () => onNavigatePath('/') },
          { label: t.nav.services, onClick: () => onNavigatePath('/#services') },
          { label: title },
        ]}
        lang={lang}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onToggleLang={onToggleLang}
        onNavigateAdmin={onNavigateAdmin}
        actions={
          <>
            <Button
              variant="gold"
              size="lg"
              onClick={() => {
                setSelectedService(initialSlug);
                document.getElementById('inquiry-builder')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <span>{t.nav.requestTrip}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Button>
            <a
              href={buildSafeWhatsappUrl(settings.whatsappNumber, waText)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 border border-white/30 text-white text-sm font-medium rounded-lg hover:bg-white/10 min-h-[46px] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#C6A36A]" />
              <span>WhatsApp</span>
            </a>
          </>
        }
      />

      {/* Details + Checklist */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <MotionReveal className="lg:col-span-7">
            <Card padding="lg" className="h-full space-y-5">
              <h2 className="text-xl font-semibold text-[#10243A] dark:text-white">
                {t.pages.serviceBenefitsTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {description}
              </p>
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {t.processSection.steps.slice(0, 2).map((step) => (
                  <div
                    key={step.step}
                    className="p-4 rounded-lg bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-800"
                  >
                    <span className="text-xs font-mono text-[#C6A36A] font-semibold tabular-nums">
                      {step.step}
                    </span>
                    <h3 className="text-sm font-semibold text-[#10243A] dark:text-white mt-1">{step.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {step.body}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </MotionReveal>

          <MotionReveal delay={0.08} className="lg:col-span-5">
            <Card padding="lg" className="h-full flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#527F83] dark:text-[#C6A36A]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.pages.serviceChecklistTitle}</span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{requiredInfo}</p>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200 dark:border-slate-800">
                {isAr
                  ? 'جميع الأسعار والتوفر تُؤكد كتابياً من قبل مستشارينا في الشارقة قبل تثبيت الحجز.'
                  : 'All pricing and supplier availability are confirmed in writing by our Sharjah team prior to booking.'}
              </p>
            </Card>
          </MotionReveal>
        </div>
      </section>

      {/* UAE Visa Requirements Calculator & Status Tracker (for Visa Services) */}
      {service.slug === 'visa-services' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <MotionReveal>
            <UaeVisaCalculatorWidget
              lang={lang}
              settings={settings}
              defaultTab="calculator"
              onRequestVisaQuote={(prefill) => {
                setSelectedService('visa');
                setPrefillDest('Sharjah / UAE');
                setVisaPrefill(prefill);
                setPrefillNotes(prefill.notes);
                document.getElementById('inquiry-builder')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </MotionReveal>
        </section>
      )}

      {/* Live SHJ Airport Arrivals/Departures & Flight Tracker (for Global Flight Tickets) */}
      {service.slug === 'global-flight-tickets' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <MotionReveal>
            <ShjFlightTrackerWidget
              lang={lang}
              settings={settings}
              defaultTab="board"
              onRequestFlightAssistance={(prefill) => {
                setSelectedService(prefill.service);
                setPrefillDest(prefill.destination);
                setPrefillNotes(prefill.notes);
                document.getElementById('inquiry-builder')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </MotionReveal>
        </section>
      )}

      {/* VIP Concierge Chauffeur & Private Desert Safari Brief */}
      {(service.slug === 'worldwide-car-rental' || service.slug === 'inbound-holiday-packages') && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <MotionReveal>
            <VipConciergeForm
              lang={lang}
              settings={settings}
              defaultScope={service.slug === 'worldwide-car-rental' ? 'chauffeur' : 'combined'}
              sourcePage={`/services/${service.slug}`}
            />
          </MotionReveal>
        </section>
      )}

      {/* Pre-selected Inquiry Form */}
      <MotionReveal className="pb-16">
        <TravelInquiryBar
          lang={lang}
          settings={settings}
          selectedService={selectedService}
          preselectedDestination={prefillDest}
          preselectedVisaType={visaPrefill?.visaType}
          preselectedTravelersCount={visaPrefill?.travelersCount}
          preselectedNotes={prefillNotes || visaPrefill?.notes}
          sourcePage={`/services/${service.slug}`}
          overlapHero={false}
          onSelectService={setSelectedService}
        />
      </MotionReveal>

      {/* Related FAQs */}
      {relatedFaqs.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <SectionHeader eyebrow={t.faqSection.eyebrow} title={t.faqSection.title} className="mb-8" />
          <AnimatedAccordion
            items={relatedFaqs.map((faq) => ({
              id: faq.id,
              title: isAr ? faq.questionAr : faq.questionEn,
              content: isAr ? faq.answerAr : faq.answerEn,
            }))}
            openId={openFaqId}
            onToggle={(id) => setOpenFaqId((prev) => (prev === id ? null : id))}
          />
        </section>
      )}

      {/* Other 7 Services */}
      <section className="bg-white dark:bg-[#0F1F33] border-t border-slate-200 dark:border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow={t.servicesSection.eyebrow}
            title={t.pages.relatedServicesTitle}
            className="mb-8"
          />
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {otherServices.map((item) => {
              const itemTitle = isAr ? item.titleAr : item.titleEn;
              return (
                <StaggerItem key={item.id}>
                  <MotionSpotlightCard className="h-full rounded-xl bg-[#F7F4ED] dark:bg-[#112236] border border-slate-200 dark:border-slate-800 hover:border-[#C6A36A] transition-colors">
                    <button
                      type="button"
                      onClick={() => onNavigatePath(`/services/${item.slug}`)}
                      className="group w-full h-full text-start flex flex-col"
                    >
                      <div className="h-32 w-full overflow-hidden">
                        <BrandImage
                          src={item.heroImage}
                          alt={itemTitle}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-mono text-[#527F83] dark:text-[#C6A36A] tabular-nums">
                          0{item.displayOrder}
                        </p>
                        <h3 className="text-sm font-semibold text-[#10243A] dark:text-white mt-0.5">
                          {itemTitle}
                        </h3>
                      </div>
                    </button>
                  </MotionSpotlightCard>
                </StaggerItem>
              );
            })}
            <StaggerItem key="all-packages-slot">
              <MotionSpotlightCard className="h-full rounded-xl bg-[#10243A] text-white border border-[#C6A36A]/40 hover:border-[#C6A36A] transition-colors">
                <button
                  type="button"
                  onClick={() => onNavigatePath('/packages')}
                  className="group w-full h-full min-h-[208px] text-start p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-[11px] font-mono text-[#C6A36A] tabular-nums">09</p>
                    <h3 className="text-base font-semibold text-white mt-1">{t.nav.packages}</h3>
                    <p className="text-xs text-white/75 mt-2 leading-relaxed">
                      {isAr
                        ? 'استعرض العروض المعتمدة أو صمّم باقة متكاملة من فريق الشارقة.'
                        : 'Browse admin-confirmed packages or build a tailored multi-service itinerary.'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C6A36A]">
                    <span>{t.pages.viewDetails}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                  </span>
                </button>
              </MotionSpotlightCard>
            </StaggerItem>
          </StaggerGroup>
        </div>
      </section>
    </div>
  );
}
