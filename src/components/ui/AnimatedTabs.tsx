import { motion } from 'motion/react';
import { SPRING_SNAPPY } from './MotionPrimitives.tsx';

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface AnimatedTabsProps<T extends string> {
  tabs: TabOption<T>[];
  activeId: T;
  onChange: (id: T) => void;
  layoutGroupId: string;
  ariaLabel?: string;
  className?: string;
}

export function AnimatedTabs<T extends string>({
  tabs,
  activeId,
  onChange,
  layoutGroupId,
  ariaLabel,
  className = '',
}: AnimatedTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`flex items-center gap-1.5 overflow-x-auto scrollbar-thin ${className}`}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`relative px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              active
                ? 'text-white dark:text-[#10243A]'
                : 'text-[#252B31] dark:text-slate-200 hover:text-[#10243A] dark:hover:text-white'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutGroupId}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-[#10243A] dark:bg-[#C6A36A] -z-0"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
