import { Globe } from 'lucide-react';
import { COPY } from '../../lib/i18n.ts';
import type { Language } from '../../lib/types.ts';

interface LanguageSwitchProps {
  lang: Language;
  onToggle: () => void;
  compact?: boolean;
  tone?: 'auto' | 'dark-surface';
  className?: string;
}

export function LanguageSwitch({
  lang,
  onToggle,
  compact = false,
  tone = 'auto',
  className = '',
}: LanguageSwitchProps) {
  const isAr = lang === 'ar';
  const label = compact ? (isAr ? 'EN' : 'العربية') : COPY[lang].nav.switchLang;

  const styleClasses =
    tone === 'dark-surface'
      ? 'border-white/20 text-white/90 hover:bg-white/10 hover:border-[#C6A36A]'
      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isAr ? 'Switch language to English' : 'التبديل إلى اللغة العربية'}
      className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${styleClasses} ${className}`}
    >
      <Globe className="w-3.5 h-3.5 text-[#C6A36A] shrink-0" />
      <span>{label}</span>
    </button>
  );
}
