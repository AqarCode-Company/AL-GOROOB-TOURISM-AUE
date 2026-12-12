import { useState } from 'react';
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { TravelInquiryBar } from './TravelInquiryBar.tsx';
import {
  Button,
  Card,
  CopyButton,
  EmptyState,
  MotionReveal,
  MotionSpotlightCard,
  PageHero,
  SectionHeader,
  StaggerGroup,
  StaggerItem,
} from '../ui/index.ts';
import { COPY } from '../../lib/i18n.ts';
import { GENERATED_IMAGES } from '../../lib/seedData.ts';
import { buildSafeWhatsappUrl } from '../../lib/validation.ts';
import type { BusinessSettings, Language, ServiceCategory, ServiceSlug } from '../../lib/types.ts';

interface SharedPageProps {
  lang: Language;
  darkMode: boolean;
  settings: BusinessSettings;
  services: ServiceCategory[];
  onToggleDarkMode: () => void;
  onToggleLang: () => void;
  onNavigatePath: (path: string) => void;
  onNavigateAdmin: () => void;
}

export function AboutPage({
  lang,
  darkMode,
  settings,
  services,
  onToggleDarkMode,
  onToggleLang,
  onNavigatePath,
  onNavigateAdmin,
}: SharedPageProps) {
  const isAr = lang === 'ar';
  const t = COPY[lang];

  return (
    <div className="bg-[#F7F4ED] dark:bg-[#0B1726] text-[#252B31] dark:text-slate-100">
      <PageHero
        eyebrow={t.pages.aboutEyebrow}
        title={t.pages.aboutTitle}
        subtitle={isAr ? settings.aboutSummaryAr : settings.aboutSummaryEn}
        imageSrc={GENERATED_IMAGES.sharjahDesert}
        imageAlt={isAr ? settings.companyNameAr : settings.companyNameEn}
        breadcrumbs={[
          { label: t.nav.home, onClick: () => onNavigatePath('/') },
          { label: t.nav.about },
        ]}
        lang={lang}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onToggleLang={onToggleLang}
        onNavigateAdmin={onNavigateAdmin}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        <div>
          <SectionHeader
            eyebrow={t.pages.aboutEyebrow}
            title={t.pages.aboutStandardsTitle}
            className="mb-8"
          />
          <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.pages.aboutStandards.map((item, idx) => (
              <StaggerItem key={item.title}>
                <MotionSpotlightCard className="h-full bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8">
                  <span className="text-xs font-mono font-semibold text-[#C6A36A] tabular-nums">
                    0{idx + 1}
                  </span>
                  <h3 className="text-lg font-semibold text-[#10243A] dark:text-white mt-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{item.body}</p>
                </MotionSpotlightCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        <div>
          <SectionHeader
            eyebrow={t.servicesSection.eyebrow}
            title={t.pages.allServices}
            className="mb-8"
          />
          <StaggerGroup className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((svc) => (
              <StaggerItem key={svc.id}>
                <MotionSpotlightCard className="h-full bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl hover:border-[#C6A36A] transition-colors">
                  <button
                    type="button"
                    onClick={() => onNavigatePath(`/services/${svc.slug}`)}
                    className="group w-full h-full text-start p-5 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <span className="text-xs font-mono text-[#527F83] dark:text-[#C6A36A] tabular-nums">
                        0{svc.displayOrder}
                      </span>
                      <h3 className="text-base font-semibold text-[#10243A] dark:text-white mt-1">
                        {isAr ? svc.titleAr : svc.titleEn}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-3 leading-relaxed">
                        {isAr ? svc.summaryAr : svc.summaryEn}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#10243A] dark:text-[#C6A36A]">
                      <span>{t.pages.viewDetails}</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180 group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform" />
                    </span>
                  </button>
                </MotionSpotlightCard>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        <MotionReveal>
          <EmptyState
            title={t.footer.ctaTitle}
            body={t.footer.ctaSubtitle}
            action={
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="outline" onClick={() => onNavigatePath('/packages')}>
                  {t.nav.packages}
                </Button>
                <Button onClick={() => onNavigatePath('/contact')}>
                  {t.nav.requestTrip}
                </Button>
              </div>
            }
          />
        </MotionReveal>
      </section>
    </div>
  );
}

export function ContactPage({
  lang,
  darkMode,
  settings,
  onToggleDarkMode,
  onToggleLang,
  onNavigatePath,
  onNavigateAdmin,
}: Omit<SharedPageProps, 'services'>) {
  const isAr = lang === 'ar';
  const t = COPY[lang];
  const [selectedService, setSelectedService] = useState<ServiceSlug>('general');

  return (
    <div className="bg-[#F7F4ED] dark:bg-[#0B1726] text-[#252B31] dark:text-slate-100">
      <PageHero
        eyebrow={t.pages.contactEyebrow}
        title={t.pages.contactTitle}
        subtitle={t.pages.contactSubtitle}
        imageSrc={GENERATED_IMAGES.heroSharjah}
        imageAlt={t.footer.officeLabel}
        breadcrumbs={[
          { label: t.nav.home, onClick: () => onNavigatePath('/') },
          { label: t.nav.contact },
        ]}
        lang={lang}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onToggleLang={onToggleLang}
        onNavigateAdmin={onNavigateAdmin}
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <StaggerGroup className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StaggerItem>
            <Card padding="lg" className="h-full space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#527F83] dark:text-[#C6A36A]">
                <MapPin className="w-4 h-4" />
                <span>{t.footer.officeLabel}</span>
              </div>
              <p className="text-sm text-[#10243A] dark:text-white leading-relaxed">
                {isAr ? settings.addressAr : settings.addressEn}
              </p>
            </Card>
          </StaggerItem>

          <StaggerItem>
            <Card padding="lg" className="h-full space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#527F83] dark:text-[#C6A36A]">
                <Phone className="w-4 h-4" />
                <span>{t.footer.contactsLabel}</span>
              </div>
              <div className="space-y-2 text-sm font-mono tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <a href={`tel:${settings.primaryPhone.replace(/\s+/g, '')}`} className="hover:underline">
                    {settings.primaryPhone}
                  </a>
                  <CopyButton value={settings.primaryPhone} lang={lang} />
                </div>
                {settings.secondaryPhone && (
                  <div className="flex items-center justify-between gap-2">
                    <a href={`tel:${settings.secondaryPhone.replace(/\s+/g, '')}`} className="hover:underline">
                      {settings.secondaryPhone}
                    </a>
                    <CopyButton value={settings.secondaryPhone} lang={lang} />
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <a href={`mailto:${settings.email}`} className="font-sans text-sm hover:underline truncate">
                    {settings.email}
                  </a>
                  <CopyButton value={settings.email} lang={lang} />
                </div>
              </div>
              {!settings.phonesVerified && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.footer.verificationNotice}</p>
              )}
            </Card>
          </StaggerItem>

          <StaggerItem>
            <Card padding="lg" className="h-full space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#527F83] dark:text-[#C6A36A]">
                <Mail className="w-4 h-4" />
                <span>{t.footer.socialLabel}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={buildSafeWhatsappUrl(
                    settings.whatsappNumber,
                    isAr ? 'مرحباً الغروب للسياحة' : 'Hello Al Goroob Tourism',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#10243A] dark:bg-[#C6A36A] text-white dark:text-[#10243A] text-xs font-semibold rounded-lg hover:bg-[#163B55] dark:hover:bg-[#d5b57e] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 border border-slate-300 dark:border-slate-700 text-xs rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 border border-slate-300 dark:border-slate-700 text-xs rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  Instagram
                </a>
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 border border-slate-300 dark:border-slate-700 text-xs rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  LinkedIn
                </a>
              </div>
            </Card>
          </StaggerItem>
        </StaggerGroup>
      </section>

      <MotionReveal className="pb-16">
        <TravelInquiryBar
          lang={lang}
          settings={settings}
          selectedService={selectedService}
          sourcePage="/contact"
          overlapHero={false}
          onSelectService={setSelectedService}
        />
      </MotionReveal>
    </div>
  );
}
