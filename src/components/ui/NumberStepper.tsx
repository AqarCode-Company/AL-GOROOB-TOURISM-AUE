import { Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { SPRING_SNAPPY } from './MotionPrimitives.tsx';

interface NumberStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  ariaLabel: string;
  id?: string;
}

export function NumberStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  ariaLabel,
  id,
}: NumberStepperProps) {
  const safeVal = Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;

  const update = (next: number) => {
    onChange(Math.min(max, Math.max(min, next)));
  };

  return (
    <div className="flex items-center justify-between w-full min-w-0 h-11 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B2C] overflow-hidden">
      <motion.button
        type="button"
        whileTap={safeVal <= min ? undefined : { scale: 0.9 }}
        transition={SPRING_SNAPPY}
        disabled={safeVal <= min}
        onClick={() => update(safeVal - 1)}
        aria-label={`Decrease ${ariaLabel}`}
        className="h-full px-3 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0"
      >
        <Minus className="w-3.5 h-3.5" />
      </motion.button>

      <input
        id={id}
        type="number"
        min={min}
        max={max}
        value={safeVal}
        aria-label={ariaLabel}
        onChange={(e) => {
          const parsed = parseInt(e.target.value, 10);
          if (!Number.isNaN(parsed)) update(parsed);
        }}
        className="w-full min-w-0 text-center bg-transparent text-sm font-mono font-semibold tabular-nums text-[#10243A] dark:text-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />

      <motion.button
        type="button"
        whileTap={safeVal >= max ? undefined : { scale: 0.9 }}
        transition={SPRING_SNAPPY}
        disabled={safeVal >= max}
        onClick={() => update(safeVal + 1)}
        aria-label={`Increase ${ariaLabel}`}
        className="h-full px-3 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0"
      >
        <Plus className="w-3.5 h-3.5" />
      </motion.button>
    </div>
  );
}
