import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lock,
  MapPin,
  MessageCircle,
  Search,
} from 'lucide-react';
import { BrandImage } from '../BrandImage.tsx';
import { SiteHeader } from './SiteHeader.tsx';
import { SiteFooter } from './SiteFooter.tsx';
import { TravelInquiryBar } from './TravelInquiryBar.tsx';
import { CatalogCard } from './CatalogCard.tsx';
import { ServiceDetailModal } from './ServiceDetailModal.tsx';
import { ServiceLandingPage } from './ServiceLandingPage.tsx';
import { PackagesPage } from './PackagesPage.tsx';
import { AboutPage, ContactPage } from './AboutContactPages.tsx';
import {
  AnimatedAccordion,
  BackToTopButton,
  Button,
  EmptyState,
  LanguageSwitch,
  MOTION_EASE,
  MotionReveal,
  MotionSpotlightCard,
  PageTransition,
  ParallaxBanner,
  ScrollProgressBar,
  SectionHeader,
  SkeletonCard,
  SPRING_SNAPPY,
  StaggerGroup,
  StaggerItem,
  StatusBadge,
  TextInput,
  ThemeSwitch,
} from '../ui/index.ts';
import {
  COPY,
  formatTimestamp,
  SERVICE_LABELS,
} from '../../lib/i18n.ts';
import {
  getBusinessSettings,
  getPublishedCatalog,
  getPublishedFaqs,
  getPublishedServices,
  lookupPublicInquiryStatus,
} from '../../lib/firestoreService.ts';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_FAQS,
  DEFAULT_SERVICE_CATEGORIES,
  GENERATED_IMAGES,
} from '../../lib/seedData.ts';
import { buildSafeWhatsappUrl, REF_PATTERN } from '../../lib/validation.ts';
import type {
  BusinessSettings,
  CatalogItem,
  FaqItem,
  InquiryPublicStatus,
  Language,
  PublicPageRoute,
  ServiceCategory,
  ServiceSlug,
} from '../../lib/types.ts';

interface PublicWebsiteProps {
  lang: Language;
  darkMode: boolean;
  currentRoute: PublicPageRoute;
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

const DEFAULT_IMAGE_BY_SLUG: Record<string, string> = Object.fromEntries(
  DEFAULT_SERVICE_CATEGORIES.map((s) => [s.slug, s.heroImage]),
);

export function PublicWebsite({
  lang,
  darkMode,
  currentRoute,
  onToggleDarkMode,
  onToggleLang,
  onNavigatePath,
  onNavigateAdmin,
}: PublicWebsiteProps) {
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
  const [services, setServices] = useState<ServiceCategory[]>(DEFAULT_SERVICE_CATEGORIES);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [selectedService, setSelectedService] = useState<ServiceSlug>('flight');
  const [preselectedDestination, setPreselectedDestination] = useState('');
  const [activeServiceModal, setActiveServiceModal] = useState<ServiceCategory | null>(null);
  const [activeStoryChapter, setActiveStoryChapter] = useState(0);
  const [openFaqId, setOpenFaqId] = useState<string | null>(DEFAULT_FAQS[0]?.id ?? null);

  const [lookupRef, setLookupRef] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<InquiryPublicStatus | null>(null);
  const [lookupError, setLookupError] = useState('');
  const galleryRef = useRef<HTMLDivElement>(null);

  const t = COPY[lang];
  const isAr = lang === 'ar';

  useEffect(() => {
    let cancelled = false;
    async function loadPublicData() {
      try {
        const [s, svc, cat, faqRows] = await Promise.all([
          getBusinessSettings(),
          getPublishedServices(),
          getPublishedCatalog(),
          getPublishedFaqs(),
        ]);
        if (!cancelled) {
          setSettings(s);
          setServices(
            svc.map((item) => ({
              ...item,
              heroImage: DEFAULT_IMAGE_BY_SLUG[item.slug] || item.heroImage,
            })),
          );
          setCatalog(cat);
          setFaqs(faqRows);
        }
      } catch (err) {
        console.warn('Using fallback agency profile while data loads:', err);
      } finally {
        if (!cancelled) setLoadingCatalog(false);
      }
    }
    loadPublicData();
    return () => {
      cancelled = true;
    };
  }, []);

  const galleryItems = useMemo(
    () => [
      {
        titleEn: 'Sharjah Waterfront & Heritage',
        titleAr: 'واجهة الشارقة والضيافة الإماراتية',
        regionEn: 'Sharjah · UAE',
        regionAr: 'الشارقة · الإمارات',
        image: GENERATED_IMAGES.sharjahDesert,
        service: 'holiday_package' as ServiceSlug,
      },
      {
        titleEn: 'Istanbul & Bosphorus Escapes',
        titleAr: 'إسطنبول ومضيق البوسفور',
        regionEn: 'Turkey · Culture & Stays',
        regionAr: 'تركيا · ثقافة وإقامة',
        image: GENERATED_IMAGES.istanbulBosphorus,
        service: 'holiday_package' as ServiceSlug,
      },
      {
        titleEn: 'Swiss Alps & Alpine Retreats',
        titleAr: 'جبال الألب والمنتجعات الجبلية',
        regionEn: 'Europe · Mountain',
        regionAr: 'أوروبا · طبيعة جبلية',
        image: GENERATED_IMAGES.swissAlps,
        service: 'holiday_package' as ServiceSlug,
      },
      {
        titleEn: 'Maldives Lagoon Villas',
        titleAr: 'فلل جزر المالديف البحرية',
        regionEn: 'Indian Ocean · Island',
        regionAr: 'المحيط الهندي · جزر',
        image: GENERATED_IMAGES.maldives,
        service: 'hotel' as ServiceSlug,
      },
      {
        titleEn: 'Kyoto Cultural Heritage',
        titleAr: 'التراث الثقافي في كيوتو',
        regionEn: 'Japan · Culture',
        regionAr: 'اليابان · رحلات ثقافية',
        image: GENERATED_IMAGES.kyoto,
        service: 'visa' as ServiceSlug,
      },
      {
        titleEn: 'Mediterranean & Gulf Cruises',
        titleAr: 'رحلات بحرية في المتوسط والخليج',
        regionEn: 'Ocean Voyages',
        regionAr: 'إبحار دولي',
        image: GENERATED_IMAGES.cruise,
        service: 'cruise' as ServiceSlug,
      },
      {
        titleEn: 'Worldwide Executive Car Rental',
        titleAr: 'تأجير السيارات حول العالم',
        regionEn: 'Chauffeur & Self-Drive',
        regionAr: 'تنقلات دولية',
        image: GENERATED_IMAGES.carRental,
        service: 'car_rental' as ServiceSlug,
      },
      {
        titleEn: 'International Executive Flights',
        titleAr: 'رحلات الطيران الدولية',
        regionEn: 'Global Routing',
        regionAr: 'مسارات عالمية',
        image: GENERATED_IMAGES.flight,
        service: 'flight' as ServiceSlug,
      },
    ],
    [],
  );

  const storyChapters = t.storytelling.chapters;
  const storyImages = [
    GENERATED_IMAGES.flight,
    GENERATED_IMAGES.cruise,
    GENERATED_IMAGES.sharjahDesert,
    GENERATED_IMAGES.visaTravel,
  ];

  const scrollToInquiry = (svc?: ServiceSlug, dest?: string) => {
    if (svc) setSelectedService(svc);
    if (dest) setPreselectedDestination(dest);
    const el = document.getElementById('inquiry-builder');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      onNavigatePath('/');
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    const cleaned = lookupRef.trim().toUpperCase();
    if (!REF_PATTERN.test(cleaned)) {
      setLookupError(t.lookup.notFound);
      return;
    }
    setLookupLoading(true);
    try {
      const result = await lookupPublicInquiryStatus(cleaned);
      if (!result) {
        setLookupError(t.lookup.notFound);
      } else {
        setLookupResult(result);
      }
    } catch {
      setLookupError(t.lookup.notFound);
    } finally {
      setLookupLoading(false);
    }
  };

  const heroHeadline = isAr ? settings.heroHeadlineAr : settings.heroHeadlineEn;
  const heroSupport = isAr ? settings.heroSupportAr : settings.heroSupportEn;
  const tagline = isAr ? settings.taglineAr : settings.taglineEn;

  const activeServiceObj =
    currentRoute.page === 'service'
      ? services.find((s) => s.slug === currentRoute.slug) || services[0]
      : null;

  const subRouteKey =
    currentRoute.page === 'service' ? `service-${currentRoute.slug}` : currentRoute.page;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F4ED] dark:bg-[#0B1726] text-[#252B31] dark:text-slate-100">
      <ScrollProgressBar />

      <SiteHeader
        lang={lang}
        darkMode={darkMode}
        currentRoute={currentRoute}
        settings={settings}
        onToggleDarkMode={onToggleDarkMode}
        onToggleLang={onToggleLang}
        onNavigatePath={onNavigatePath}
        onNavigateAdmin={onNavigateAdmin}
        onRequestTrip={() => scrollToInquiry()}
      />

      <main className="flex-1">
        <PageTransition routeKey={subRouteKey}>
          {currentRoute.page === 'service' && activeServiceObj ? (
            <ServiceLandingPage
              service={activeServiceObj}
              allServices={services}
              faqs={faqs}
              lang={lang}
              darkMode={darkMode}
              settings={settings}
              onToggleDarkMode={onToggleDarkMode}
              onToggleLang={onToggleLang}
              onNavigatePath={onNavigatePath}
              onNavigateAdmin={onNavigateAdmin}
            />
          ) : currentRoute.page === 'packages' ? (
            <PackagesPage
              catalog={catalog}
              loadingCatalog={loadingCatalog}
              lang={lang}
              darkMode={darkMode}
              settings={settings}
              onToggleDarkMode={onToggleDarkMode}
              onToggleLang={onToggleLang}
              onNavigatePath={onNavigatePath}
              onNavigateAdmin={onNavigateAdmin}
            />
          ) : currentRoute.page === 'about' ? (
            <AboutPage
              lang={lang}
              darkMode={darkMode}
              settings={settings}
              services={services}
              onToggleDarkMode={onToggleDarkMode}
              onToggleLang={onToggleLang}
              onNavigatePath={onNavigatePath}
              onNavigateAdmin={onNavigateAdmin}
            />
          ) : currentRoute.page === 'contact' ? (
            <ContactPage
              lang={lang}
              darkMode={darkMode}
              settings={settings}
              onToggleDarkMode={onToggleDarkMode}
              onToggleLang={onToggleLang}
              onNavigatePath={onNavigatePath}
              onNavigateAdmin={onNavigateAdmin}
            />
          ) : (
            <div>
              {/* 1. Cinematic Hero with Scroll-Linked Parallax */}
              <section className="hero-section relative min-h-[540px] sm:min-h-[620px] lg:min-h-[78vh] pt-24 pb-18 sm:pb-28 flex flex-col justify-between overflow-hidden bg-[#10243A] dark:bg-[#07101B] text-white">
                <ParallaxBanner offsetPx={72}>
                  <BrandImage
                    src={GENERATED_IMAGES.heroSharjah}
                    alt={isAr ? 'الواجهة البحرية في الشارقة' : 'Sharjah waterfront twilight skyline'}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10243A] via-[#10243A]/65 to-[#10243A]/45" />
                </ParallaxBanner>

                {/* Utility row inside Hero (Theme Switch, Language Switcher & Admin Access) */}
                <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-white/85">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#C6A36A]" />
                    <span>{t.hero.locationTag}</span>
                  </span>
                  <div className="flex items-center gap-3 sm:gap-4">
                    <ThemeSwitch
                      darkMode={darkMode}
                      lang={lang}
                      onToggle={onToggleDarkMode}
                      showLabel
                      tone="dark-surface"
                    />
                    <LanguageSwitch lang={lang} onToggle={onToggleLang} tone="dark-surface" />
                    <button
                      type="button"
                      onClick={onNavigateAdmin}
                      className="inline-flex items-center gap-1.5 hover:text-[#C6A36A] transition-colors py-1"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>{t.nav.adminPortal}</span>
                    </button>
                  </div>
                </div>

                <StaggerGroup
                  immediate
                  staggerChildren={0.09}
                  className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 my-auto pt-10 pb-8"
                >
                  <StaggerItem>
                    <p className="text-sm font-medium text-[#C6A36A] mb-3">{tagline}</p>
                  </StaggerItem>
                  <StaggerItem>
                    <h1
                      className="text-balance font-semibold tracking-tight text-white max-w-3xl"
                      style={{ fontSize: 'clamp(2.35rem, 4.4vw, 4rem)', lineHeight: 1.08 }}
                    >
                      {heroHeadline}
                    </h1>
                  </StaggerItem>
                  <StaggerItem>
                    <p className="mt-5 text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed">
                      {heroSupport}
                    </p>
                  </StaggerItem>

                  <StaggerItem>
                    <div className="mt-8 flex flex-wrap items-center gap-4">
                      <Button variant="gold" size="lg" onClick={() => scrollToInquiry()}>
                        <span>{t.hero.requestTrip}</span>
                        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                      </Button>
                      <a
                        href="#services"
                        className="inline-flex items-center gap-2 px-5 py-3 border border-white/30 text-white text-sm font-medium rounded-lg hover:bg-white/10 transition-colors min-h-[46px]"
                      >
                        <span>{t.hero.exploreServices}</span>
                      </a>
                    </div>
                  </StaggerItem>
                </StaggerGroup>
              </section>

              {/* 2. Multi-Service Inquiry Interface */}
              <MotionReveal immediate delay={0.12}>
                <TravelInquiryBar
                  lang={lang}
                  settings={settings}
                  selectedService={selectedService}
                  preselectedDestination={preselectedDestination}
                  sourcePage="/"
                  onSelectService={setSelectedService}
                />
              </MotionReveal>

              {/* 3. Asymmetric Core Services Bento Showcase with Cursor Spotlight Cards */}
              <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
                <MotionReveal className="mb-12">
                  <SectionHeader
                    eyebrow={t.servicesSection.eyebrow}
                    title={t.servicesSection.title}
                    subtitle={t.servicesSection.subtitle}
                  />
                </MotionReveal>

                <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {services.map((svc, idx) => {
                    const isFeaturedWide = idx === 0 || idx === 3 || idx === 4 || idx === 7;
                    const title = isAr ? svc.titleAr : svc.titleEn;
                    const summary = isAr ? svc.summaryAr : svc.summaryEn;
                    const num = String(idx + 1).padStart(2, '0');
                    return (
                      <StaggerItem key={svc.id} className={isFeaturedWide ? 'lg:col-span-2' : ''}>
                        <MotionSpotlightCard className="h-full group bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between transition-colors hover:border-[#C6A36A]">
                          <div className={`grid ${isFeaturedWide ? 'lg:grid-cols-2' : 'grid-cols-1'} flex-1 h-full`}>
                            <div className={`overflow-hidden ${isFeaturedWide ? 'h-52 sm:h-60 lg:h-full min-h-[220px]' : 'h-48 sm:h-52'}`}>
                              <BrandImage
                                src={svc.heroImage}
                                alt={title}
                                label={title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            <div className="p-6 flex flex-col justify-between relative z-20">
                              <div>
                                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2 font-mono tabular-nums">
                                  <span>{num}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    {svc.confirmedByAdmin
                                      ? isAr
                                        ? 'معتمد'
                                        : 'Verified'
                                      : isAr
                                        ? 'استفسار مباشر'
                                        : 'Direct Inquiry'}
                                  </span>
                                </div>
                                <h3 className="text-xl font-semibold text-[#10243A] dark:text-white">{title}</h3>
                                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                                  {summary}
                                </p>
                              </div>

                              <div className="pt-5 mt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                                <button
                                  type="button"
                                  onClick={() => onNavigatePath(`/services/${svc.slug}`)}
                                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#10243A] dark:text-[#C6A36A] hover:text-[#527F83] transition-colors py-1"
                                >
                                  <span>{t.servicesSection.openService}</span>
                                  <ArrowRight className="w-4 h-4 rtl:rotate-180 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                                </button>
                                <div className="flex items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() => setActiveServiceModal(svc)}
                                    className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#10243A] dark:hover:text-white py-1"
                                  >
                                    {t.pages.quickPreview}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => scrollToInquiry(SLUG_TO_INQUIRY[svc.slug] || 'general')}
                                    className="text-xs font-medium text-[#527F83] dark:text-[#C6A36A] hover:underline py-1"
                                  >
                                    {t.nav.requestTrip}
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </MotionSpotlightCard>
                      </StaggerItem>
                    );
                  })}
                </StaggerGroup>
              </section>

              {/* 4. Sticky Service Storytelling with Shared-Element Chapter Highlight */}
              <section id="storytelling" className="bg-[#10243A] dark:bg-[#07101B] text-white py-20 sm:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
                      <MotionReveal>
                        <p className="text-xs font-medium text-[#C6A36A]">{t.storytelling.eyebrow}</p>
                        <h2 className="text-3xl font-semibold mt-2 text-balance">{t.storytelling.title}</h2>
                      </MotionReveal>
                      <div className="space-y-3">
                        {storyChapters.map((chap, idx) => {
                          const active = activeStoryChapter === idx;
                          return (
                            <button
                              key={chap.id}
                              type="button"
                              onClick={() => setActiveStoryChapter(idx)}
                              className="relative w-full text-start p-4 rounded-xl border border-white/10 hover:border-white/25 transition-colors overflow-hidden"
                            >
                              {active && (
                                <motion.div
                                  layoutId="story-active-bg"
                                  transition={SPRING_SNAPPY}
                                  className="absolute inset-0 bg-[#163B55] border border-[#C6A36A] rounded-xl -z-0"
                                />
                              )}
                              <div className="relative z-10">
                                <div className="flex items-center gap-2 text-xs text-[#C6A36A] font-mono tabular-nums mb-1">
                                  <span>{String(idx + 1).padStart(2, '0')}</span>
                                </div>
                                <h3 className="text-base font-semibold text-white">{chap.title}</h3>
                                <p className="text-sm text-white/75 mt-1 leading-relaxed">{chap.body}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-6">
                      {storyImages.map((imgSrc, idx) => (
                        <MotionReveal key={storyChapters[idx]?.id ?? idx} delay={idx * 0.04}>
                          <motion.div
                            onViewportEnter={() => setActiveStoryChapter(idx)}
                            viewport={{ amount: 0.55 }}
                            onMouseEnter={() => setActiveStoryChapter(idx)}
                            whileHover={{ y: -2 }}
                            transition={SPRING_SNAPPY}
                            className="rounded-xl overflow-hidden border border-white/10 bg-[#163B55] dark:bg-[#112236]"
                          >
                            <div className="aspect-[16/10] overflow-hidden">
                              <BrandImage
                                src={imgSrc}
                                alt={storyChapters[idx]?.title ?? 'Travel experience'}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="p-5 flex items-center justify-between gap-4">
                              <div>
                                <p className="text-sm font-semibold text-white">{storyChapters[idx]?.title}</p>
                                <p className="text-xs text-white/70 mt-0.5">{storyChapters[idx]?.body}</p>
                              </div>
                            </div>
                          </motion.div>
                        </MotionReveal>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* 5. Horizontal Destination Gallery with Interactive Snap Scroll & Nav Controls */}
              <section className="overflow-hidden bg-white dark:bg-[#0F1F33] py-16 sm:py-20 border-b border-slate-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <MotionReveal className="mb-10">
                    <SectionHeader
                      eyebrow={t.gallery.eyebrow}
                      title={t.gallery.title}
                      subtitle={t.gallery.subtitle}
                      action={
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={isAr ? 'السابق' : 'Scroll previous'}
                            onClick={() =>
                              galleryRef.current?.scrollBy({ left: isAr ? 380 : -380, behavior: 'smooth' })
                            }
                            className="w-10 h-10 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center text-[#10243A] dark:text-white hover:border-[#C6A36A] transition-colors"
                          >
                            <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                          </button>
                          <button
                            type="button"
                            aria-label={isAr ? 'التالي' : 'Scroll next'}
                            onClick={() =>
                              galleryRef.current?.scrollBy({ left: isAr ? -380 : 380, behavior: 'smooth' })
                            }
                            className="w-10 h-10 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center text-[#10243A] dark:text-white hover:border-[#C6A36A] transition-colors"
                          >
                            <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                          </button>
                        </div>
                      }
                    />
                  </MotionReveal>

                  <div
                    ref={galleryRef}
                    className="flex gap-5 sm:gap-6 overflow-x-auto scrollbar-thin pb-5 snap-x snap-mandatory"
                  >
                    {galleryItems.map((item) => {
                      const title = isAr ? item.titleAr : item.titleEn;
                      const region = isAr ? item.regionAr : item.regionEn;
                      return (
                        <motion.div
                          key={item.titleEn}
                          whileHover={{ y: -4 }}
                          transition={SPRING_SNAPPY}
                          className="snap-start shrink-0 w-[280px] sm:w-[340px] lg:w-[368px] bg-[#F7F4ED] dark:bg-[#112236] border border-slate-200 dark:border-slate-800 hover:border-[#C6A36A] rounded-xl overflow-hidden flex flex-col justify-between transition-colors"
                        >
                          <div className="aspect-[4/3] overflow-hidden">
                            <BrandImage
                              src={item.image}
                              alt={title}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                          <div className="p-5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-xs text-[#527F83] dark:text-[#C6A36A] truncate">{region}</p>
                              <h3 className="text-base font-semibold text-[#10243A] dark:text-white mt-0.5 truncate">
                                {title}
                              </h3>
                            </div>
                            <Button
                              size="sm"
                              onClick={() => scrollToInquiry(item.service, title)}
                            >
                              {t.nav.requestTrip}
                            </Button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* 6. Published Offerings (Admin-Confirmed Catalog) */}
              <section id="packages" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
                <MotionReveal className="mb-10">
                  <SectionHeader
                    eyebrow={t.catalogSection.eyebrow}
                    title={t.catalogSection.title}
                    action={
                      <button
                        type="button"
                        onClick={() => onNavigatePath('/packages')}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#10243A] dark:text-[#C6A36A] hover:underline whitespace-nowrap"
                      >
                        <span>{t.nav.packages}</span>
                        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                      </button>
                    }
                  />
                </MotionReveal>

                {loadingCatalog ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                  </div>
                ) : catalog.length === 0 ? (
                  <MotionReveal>
                    <EmptyState
                      title={t.catalogSection.emptyTitle}
                      body={t.catalogSection.emptyBody}
                      action={
                        <Button onClick={() => scrollToInquiry('holiday_package')}>
                          {t.catalogSection.requestQuote}
                        </Button>
                      }
                    />
                  </MotionReveal>
                ) : (
                  <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {catalog.map((item) => (
                      <StaggerItem key={item.id}>
                        <CatalogCard
                          item={item}
                          lang={lang}
                          onRequestQuote={(svc, dest) => scrollToInquiry(svc, dest)}
                        />
                      </StaggerItem>
                    ))}
                  </StaggerGroup>
                )}
              </section>

              {/* 7. How Booking Works + Reference Lookup */}
              <section
                id="process"
                className="bg-white dark:bg-[#0F1F33] border-y border-slate-200 dark:border-slate-800 py-20"
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
                  <div>
                    <MotionReveal>
                      <SectionHeader
                        eyebrow={t.processSection.eyebrow}
                        title={t.processSection.title}
                      />
                    </MotionReveal>
                    <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
                      {t.processSection.steps.map((st) => (
                        <StaggerItem key={st.step}>
                          <MotionSpotlightCard className="h-full p-6 rounded-xl bg-[#F7F4ED] dark:bg-[#112236] border border-slate-200 dark:border-slate-800">
                            <span className="text-xs font-mono font-semibold text-[#C6A36A] tabular-nums">
                              {st.step}
                            </span>
                            <h3 className="text-base font-semibold text-[#10243A] dark:text-white mt-2">
                              {st.title}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                              {st.body}
                            </p>
                          </MotionSpotlightCard>
                        </StaggerItem>
                      ))}
                    </StaggerGroup>
                  </div>

                  {/* Public Reference Lookup */}
                  <MotionReveal>
                    <div className="bg-[#10243A] dark:bg-[#112236] border border-transparent dark:border-slate-800 text-white rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="max-w-lg">
                        <p className="text-xs font-medium text-[#C6A36A]">{t.lookup.eyebrow}</p>
                        <h3 className="text-2xl font-semibold mt-1">{t.lookup.title}</h3>
                        <p className="text-xs text-white/75 mt-2">{t.lookup.privacyNote}</p>
                      </div>

                      <div className="flex-1 min-w-0 max-w-xl">
                        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
                          <TextInput
                            type="text"
                            mono
                            value={lookupRef}
                            onChange={(e) => setLookupRef(e.target.value)}
                            placeholder={t.lookup.placeholder}
                            containerClassName="flex-1"
                            className="bg-white! dark:bg-[#0B1726]! text-[#10243A]! dark:text-white! uppercase"
                          />
                          <Button type="submit" variant="gold" disabled={lookupLoading} className="h-11 px-5 shrink-0">
                            <Search className="w-4 h-4" />
                            <span>{t.lookup.button}</span>
                          </Button>
                        </form>

                        {lookupError && <p className="text-xs text-amber-300 mt-2">{lookupError}</p>}
                        {lookupResult && (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.22, ease: MOTION_EASE }}
                            className="mt-3 p-3.5 rounded-lg bg-[#163B55] border border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <span className="font-mono font-semibold text-[#C6A36A] tabular-nums">
                              {lookupResult.referenceNumber}
                            </span>
                            <span>{SERVICE_LABELS[lookupResult.serviceCategory]?.[lang]}</span>
                            <StatusBadge status={lookupResult.status} lang={lang} className="text-white" />
                            <span className="text-white/70 font-mono tabular-nums">
                              {formatTimestamp(lookupResult.updatedAt, lang)}
                            </span>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  </MotionReveal>
                </div>
              </section>

              {/* 8. Frequently Asked Questions with AnimatedAccordion */}
              <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <MotionReveal className="mb-10">
                  <p className="text-xs font-medium text-[#527F83] dark:text-[#C6A36A]">{t.faqSection.eyebrow}</p>
                  <h2 className="text-3xl font-semibold text-[#10243A] dark:text-white mt-2">
                    {t.faqSection.title}
                  </h2>
                </MotionReveal>

                <AnimatedAccordion
                  items={faqs.map((faq) => ({
                    id: faq.id,
                    title: isAr ? faq.questionAr : faq.questionEn,
                    content: isAr ? faq.answerAr : faq.answerEn,
                  }))}
                  openId={openFaqId}
                  onToggle={(id) => setOpenFaqId((prev) => (prev === id ? null : id))}
                />
              </section>
            </div>
          )}
        </PageTransition>
      </main>

      <SiteFooter
        lang={lang}
        darkMode={darkMode}
        settings={settings}
        services={services}
        onToggleDarkMode={onToggleDarkMode}
        onToggleLang={onToggleLang}
        onNavigatePath={onNavigatePath}
        onNavigateAdmin={onNavigateAdmin}
        onRequestTrip={() => scrollToInquiry()}
      />

      <BackToTopButton ariaLabel={isAr ? 'العودة للأعلى' : 'Back to top'} />

      {/* Compact Floating WhatsApp CTA with subtle spring hover */}
      <motion.a
        href={buildSafeWhatsappUrl(
          settings.whatsappNumber,
          isAr ? 'مرحباً الغروب للسياحة، أود الاستفسار عن رحلة.' : 'Hello Al Goroob Tourism, I have a travel inquiry.',
        )}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.95 }}
        transition={SPRING_SNAPPY}
        className="fixed bottom-5 end-5 z-30 w-12 h-12 rounded-full bg-[#10243A] border border-[#C6A36A] text-[#C6A36A] shadow-lg flex items-center justify-center hover:bg-[#163B55] transition-colors"
      >
        <MessageCircle className="w-5 h-5" />
      </motion.a>

      <ServiceDetailModal
        service={activeServiceModal}
        lang={lang}
        settings={settings}
        onClose={() => setActiveServiceModal(null)}
        onRequestService={(slug) => scrollToInquiry(slug)}
        onOpenServicePage={(slug) => onNavigatePath(`/services/${slug}`)}
      />
    </div>
  );
}
