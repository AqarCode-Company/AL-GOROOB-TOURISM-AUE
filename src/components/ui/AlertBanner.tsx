import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { MOTION_EASE } from './MotionPrimitives.tsx';

export type AlertTone = 'success' | 'error' | 'warning' | 'info';

interface AlertBannerProps {
  tone?: AlertTone;
  message: string | null | undefined;
  onDismiss?: () => void;
  className?: string;
}

const TONE_MAP: Record<AlertTone, { box: string; icon: typeof Info }> = {
  success: {
    box: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200',
    icon: CheckCircle2,
  },
  error: {
    box: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
    icon: AlertCircle,
  },
  warning: {
    box: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200',
    icon: AlertCircle,
  },
  info: {
    box: 'bg-slate-50 dark:bg-[#162C46] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100',
    icon: Info,
  },
};

export function AlertBanner({
  tone = 'info',
  message,
  onDismiss,
  className = '',
}: AlertBannerProps) {
  const { box, icon: Icon } = TONE_MAP[tone];

  return (
    <AnimatePresence initial={false}>
      {message ? (
        <motion.div
          role={tone === 'error' ? 'alert' : 'status'}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: MOTION_EASE }}
          className={`flex items-start justify-between gap-3 p-3.5 rounded-lg border text-xs sm:text-sm ${box} ${className}`}
        >
          <div className="flex items-start gap-2.5">
            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{message}</span>
          </div>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss message"
              className="p-0.5 rounded hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
