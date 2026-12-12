import React from 'react';
import { Lock } from 'lucide-react';
import { BrandImage } from '../BrandImage.tsx';
import { Breadcrumb, type BreadcrumbItem } from './Breadcrumb.tsx';
import { LanguageSwitch } from './LanguageSwitch.tsx';
import { MotionReveal, ParallaxBanner } from './MotionPrimitives.tsx';
import { ThemeSwitch } from './ThemeSwitch.tsx';
import { COPY } from '../../lib/i18n.ts';
import type { Language } from '../../lib/types.ts';

interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  imageSrc?: string;
  imageAlt?: string;
  breadcrumbs: BreadcrumbItem[];
  lang: Language;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onToggleLang: () => void;
  onNavigateAdmin: () => void;
  actions?: React.ReactNode;
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  imageSrc,
  imageAlt,
  breadcrumbs,
  lang,
  darkMode,
  onToggleDarkMode,
  onToggleLang,
  onNavigateAdmin,
  actions,
}: PageHeroProps) {
  const t = COPY[lang];

  return (
    <section className="relative pt-24 pb-16 bg-[#10243A] dark:bg-[#07101B] text-white overflow-hidden">
      {imageSrc && (
        <ParallaxBanner offsetPx={48}>
          <BrandImage src={imageSrc} alt={imageAlt || title} className="w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10243A] via-[#10243A]/78 to-[#10243A]/60" />
        </ParallaxBanner>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-white/80">
          <Breadcrumb items={breadcrumbs} className="text-white/85" />
          <div className="flex items-center gap-3">
            <ThemeSwitch darkMode={darkMode} lang={lang} onToggle={onToggleDarkMode} tone="dark-surface" />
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

        <MotionReveal immediate y={16} className="max-w-3xl">
          <p className="text-xs font-medium text-[#C6A36A]">{eyebrow}</p>
          <h1
            className="font-semibold text-white mt-2 text-balance tracking-tight"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)', lineHeight: 1.1 }}
          >
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm sm:text-base text-white/85 mt-4 leading-relaxed">{subtitle}</p>
          )}
          {actions && <div className="mt-7 flex flex-wrap gap-3">{actions}</div>}
        </MotionReveal>
      </div>
    </section>
  );
}
