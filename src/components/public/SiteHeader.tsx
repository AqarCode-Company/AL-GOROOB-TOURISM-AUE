import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { COPY } from '../../lib/i18n.ts';
import { Button, LanguageSwitch, MOTION_EASE, SPRING_SNAPPY, ThemeSwitch } from '../ui/index.ts';
import { HeaderLiveWeatherBadge } from './UaeWeatherWidget.tsx';
import type { BusinessSettings, Language, PublicPageRoute } from '../../lib/types.ts';

interface SiteHeaderProps {
  lang: Language;
  darkMode: boolean;
  currentRoute: PublicPageRoute;
  settings: BusinessSettings;
  onToggleDarkMode: () => void;
  onToggleLang: () => void;
  onNavigatePath: (path: string) => void;
  onNavigateAdmin: () => void;
  onRequestTrip: () => void;
}

export function SiteHeader({
  lang,
  darkMode,
  currentRoute,
  settings,
  onToggleDarkMode,
  onToggleLang,
  onNavigatePath,
  onNavigateAdmin,
  onRequestTrip,
}: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = COPY[lang];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const brandName = lang === 'ar' ? settings.companyNameAr : settings.companyNameEn;

  const navItems = [
    { path: '/services/global-flight-tickets', label: t.nav.services, matchPage: 'service' as const },
    { path: '/packages', label: t.nav.packages, matchPage: 'packages' as const },
    { path: '/services/visa-services', label: t.nav.visas, matchSlug: 'visa-services' },
    { path: '/about', label: t.nav.about, matchPage: 'about' as const },
    { path: '/contact', label: t.nav.contact, matchPage: 'contact' as const },
  ];

  const handleNavClick = (path: string) => {
    setMobileOpen(false);
    if (path === '/services/global-flight-tickets' && currentRoute.page === 'home') {
      document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    onNavigatePath(path);
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#10243A]/95 dark:bg-[#07101B]/95 backdrop-blur-md border-b border-white/10 text-white'
            : 'bg-[#10243A]/80 dark:bg-[#07101B]/85 backdrop-blur-sm text-white border-b border-white/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigatePath('/')}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-[#C6A36A] transition-colors"
          >
            {brandName}
          </button>

          {/* Zone 2: Concise single-line navigation links with shared-element active underline */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-white/85"
          >
            {navItems.map((item) => {
              const isActive =
                item.matchSlug
                  ? currentRoute.page === 'service' && currentRoute.slug === item.matchSlug
                  : item.matchPage
                    ? currentRoute.page === item.matchPage
                    : false;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNavClick(item.path)}
                  className={`relative transition-colors whitespace-nowrap shrink-0 py-1.5 ${
                    isActive ? 'text-[#C6A36A]' : 'hover:text-[#C6A36A]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute bottom-0 inset-x-0 h-0.5 bg-[#C6A36A] rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Live UAE Weather/Time + Single Primary Action (+ Mobile Hamburger) */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <HeaderLiveWeatherBadge
              lang={lang}
              onClick={() => {
                document.getElementById('uae-weather-widget')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
            <Button
              variant="gold"
              size="sm"
              onClick={onRequestTrip}
              className="hidden sm:inline-flex min-h-[40px] px-4"
            >
              {t.nav.requestTrip}
            </Button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer with AnimatePresence */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: MOTION_EASE }}
            className="fixed inset-0 z-50 bg-[#10243A] dark:bg-[#07101B] text-white flex flex-col justify-between p-6 lg:hidden overflow-y-auto scrollbar-thin"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onNavigatePath('/');
                  }}
                  className="text-lg font-bold text-white"
                >
                  {brandName}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="p-2 rounded-lg hover:bg-white/10 min-w-[44px] min-h-[44px] flex items-center justify-center"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="mt-8 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => handleNavClick('/')}
                  className="text-start text-lg font-medium py-2 border-b border-white/10 hover:text-[#C6A36A] transition-colors"
                >
                  {t.nav.home}
                </button>
                {navItems.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => handleNavClick(item.path)}
                    className="text-start text-lg font-medium py-2 border-b border-white/10 hover:text-[#C6A36A] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex flex-col gap-4 pt-6 border-t border-white/10">
              <Button
                variant="gold"
                size="lg"
                onClick={() => {
                  setMobileOpen(false);
                  onRequestTrip();
                }}
                className="w-full"
              >
                {t.nav.requestTrip}
              </Button>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <ThemeSwitch
                  darkMode={darkMode}
                  lang={lang}
                  onToggle={onToggleDarkMode}
                  showLabel
                  tone="dark-surface"
                />
                <LanguageSwitch lang={lang} onToggle={onToggleLang} tone="dark-surface" />
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateAdmin();
                }}
                className="text-start text-sm text-[#C6A36A] hover:underline py-1"
              >
                {t.nav.adminPortal}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
