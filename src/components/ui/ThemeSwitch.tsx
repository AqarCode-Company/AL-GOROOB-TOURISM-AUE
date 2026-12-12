import { motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { COPY } from '../../lib/i18n.ts';
import { SPRING_SNAPPY } from './MotionPrimitives.tsx';
import type { Language } from '../../lib/types.ts';

interface ThemeSwitchProps {
  darkMode: boolean;
  lang: Language;
  onToggle: () => void;
  showLabel?: boolean;
  tone?: 'auto' | 'dark-surface';
  className?: string;
}

export function ThemeSwitch({
  darkMode,
  lang,
  onToggle,
  showLabel = false,
  tone = 'auto',
  className = '',
}: ThemeSwitchProps) {
  const t = COPY[lang].nav;
  const label = darkMode ? t.darkMode : t.lightMode;

  const trackClasses =
    tone === 'dark-surface'
      ? 'bg-white/15 border-white/25 hover:border-[#C6A36A]'
      : darkMode
        ? 'bg-[#163B55] border-[#C6A36A]/60 hover:border-[#C6A36A]'
        : 'bg-slate-200 border-slate-300 hover:border-[#10243A]';

  const labelClasses =
    tone === 'dark-surface'
      ? 'text-white/85'
      : 'text-slate-700 dark:text-slate-200';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={darkMode}
      aria-label={label}
      title={label}
      onClick={onToggle}
      className={`inline-flex items-center gap-2 select-none group shrink-0 ${className}`}
    >
      {showLabel && (
        <span className={`text-xs font-medium whitespace-nowrap ${labelClasses}`}>
          {label}
        </span>
      )}
      <span
        className={`relative inline-flex items-center w-12 h-6.5 rounded-full border transition-colors p-0.5 ${
          darkMode ? 'justify-end' : 'justify-start'
        } ${trackClasses}`}
      >
        <motion.span
          layout
          transition={SPRING_SNAPPY}
          className={`flex items-center justify-center w-5 h-5 rounded-full shadow-sm ${
            darkMode
              ? 'bg-[#10243A] text-[#C6A36A]'
              : 'bg-white text-[#10243A]'
          }`}
        >
          {darkMode ? <Moon className="w-3 h-3" /> : <Sun className="w-3 h-3" />}
        </motion.span>
      </span>
    </button>
  );
}
