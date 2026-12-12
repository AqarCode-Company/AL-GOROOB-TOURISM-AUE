import { Mail, MessageCircle, Phone } from 'lucide-react';
import { COPY } from '../../lib/i18n.ts';
import { buildSafeWhatsappUrl } from '../../lib/validation.ts';
import { Button, LanguageSwitch, ThemeSwitch } from '../ui/index.ts';
import { UaeWeatherWidget } from './UaeWeatherWidget.tsx';
import type { BusinessSettings, Language, ServiceCategory } from '../../lib/types.ts';

interface SiteFooterProps {
  lang: Language;
  darkMode: boolean;
  settings: BusinessSettings;
  services: ServiceCategory[];
  onToggleDarkMode: () => void;
  onToggleLang: () => void;
  onNavigatePath: (path: string) => void;
  onNavigateAdmin: () => void;
  onRequestTrip: () => void;
}

export function SiteFooter({
  lang,
  darkMode,
  settings,
  services,
  onToggleDarkMode,
  onToggleLang,
  onNavigatePath,
  onNavigateAdmin,
  onRequestTrip,
}: SiteFooterProps) {
  const t = COPY[lang];
  const isAr = lang === 'ar';

  return (
    <footer className="bg-[#10243A] dark:bg-[#07101B] text-white pt-16 pb-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pb-12 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-semibold text-balance">{t.footer.ctaTitle}</h2>
            <p className="text-sm text-white/75 mt-2">{t.footer.ctaSubtitle}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="gold" size="lg" onClick={onRequestTrip}>
              {t.nav.requestTrip}
            </Button>
            <a
              href={buildSafeWhatsappUrl(
                settings.whatsappNumber,
                isAr ? 'مرحباً الغروب للسياحة' : 'Hello Al Goroob Tourism',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 border border-white/25 text-white text-sm font-medium rounded-lg hover:bg-white/10 min-h-[46px] whitespace-nowrap transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#C6A36A]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        <UaeWeatherWidget lang={lang} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-y-10 gap-x-8 py-12 text-sm">
          <div className="sm:col-span-2 lg:col-span-2 min-w-0">
            <h3 className="font-semibold text-white mb-3">
              {isAr ? settings.companyNameAr : settings.companyNameEn}
            </h3>
            <p className="text-xs text-white/75 leading-relaxed max-w-md">
              {isAr ? settings.aboutSummaryAr : settings.aboutSummaryEn}
            </p>
            <p className="text-xs text-white/65 leading-relaxed mt-4 max-w-md">
              {isAr ? settings.addressAr : settings.addressEn}
            </p>
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-white mb-3">{t.footer.servicesLabel}</h3>
            <ul className="space-y-2 text-xs text-white/80">
              {services.slice(0, 6).map((svc) => (
                <li key={svc.id}>
                  <button
                    type="button"
                    onClick={() => onNavigatePath(`/services/${svc.slug}`)}
                    className="hover:text-[#C6A36A] text-start transition-colors"
                  >
                    {isAr ? svc.titleAr : svc.titleEn}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0">
            <h3 className="font-semibold text-white mb-3">{t.footer.contactsLabel}</h3>
            <ul className="space-y-2 text-xs text-white/80">
              <li className="flex items-center gap-2 font-mono tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#C6A36A] shrink-0" />
                <a href={`tel:${settings.primaryPhone.replace(/\s+/g, '')}`} className="hover:text-white truncate">
                  {settings.primaryPhone}
                </a>
              </li>
              {settings.secondaryPhone && (
                <li className="flex items-center gap-2 font-mono tabular-nums">
                  <Phone className="w-3.5 h-3.5 text-[#C6A36A] shrink-0" />
                  <a href={`tel:${settings.secondaryPhone.replace(/\s+/g, '')}`} className="hover:text-white truncate">
                    {settings.secondaryPhone}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2 min-w-0">
                <Mail className="w-3.5 h-3.5 text-[#C6A36A] shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-white break-all">
                  {settings.email}
                </a>
              </li>
            </ul>
            {!settings.phonesVerified && (
              <p className="text-[11px] text-white/55 mt-2">{t.footer.verificationNotice}</p>
            )}
          </div>

          <div>
            <h3 className="font-semibold text-white mb-3">{t.footer.socialLabel}</h3>
            <ul className="space-y-2 text-xs text-white/80">
              <li>
                <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#C6A36A]">
                  Facebook
                </a>
              </li>
              <li>
                <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#C6A36A]">
                  Instagram
                </a>
              </li>
              <li>
                <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#C6A36A]">
                  LinkedIn
                </a>
              </li>
              <li className="pt-1">
                <button type="button" onClick={() => onNavigatePath('/about')} className="hover:text-[#C6A36A]">
                  {t.nav.about}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigatePath('/contact')} className="hover:text-[#C6A36A]">
                  {t.nav.contact}
                </button>
              </li>
              <li className="pt-1">
                <button type="button" onClick={onNavigateAdmin} className="text-[#C6A36A] hover:underline">
                  {t.nav.adminPortal}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/70">
          <p>© {new Date().getFullYear()} {t.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <ThemeSwitch
              darkMode={darkMode}
              lang={lang}
              onToggle={onToggleDarkMode}
              showLabel
              tone="dark-surface"
            />
            <LanguageSwitch lang={lang} onToggle={onToggleLang} tone="dark-surface" />
          </div>
        </div>
      </div>
    </footer>
  );
}
