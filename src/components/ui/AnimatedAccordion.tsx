import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { MOTION_EASE } from './MotionPrimitives.tsx';

export interface AccordionItemData {
  id: string;
  title: string;
  content: string;
  meta?: string;
}

interface AnimatedAccordionProps {
  items: AccordionItemData[];
  openId: string | null;
  onToggle: (id: string) => void;
  className?: string;
}

export function AnimatedAccordion({
  items,
  openId,
  onToggle,
  className = '',
}: AnimatedAccordionProps) {
  return (
    <div
      className={`divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#112236] rounded-xl overflow-hidden ${className}`}
    >
      {items.map((item) => {
        const expanded = openId === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => onToggle(item.id)}
              className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start hover:bg-slate-50 dark:hover:bg-[#162C46] transition-colors"
            >
              <div className="min-w-0">
                {item.meta && (
                  <span className="block text-[11px] font-mono text-[#527F83] dark:text-[#C6A36A] mb-0.5">
                    {item.meta}
                  </span>
                )}
                <span className="text-base font-medium text-[#10243A] dark:text-white">
                  {item.title}
                </span>
              </div>
              <motion.span
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.22, ease: MOTION_EASE }}
                className="shrink-0 text-slate-500 dark:text-slate-400"
              >
                <ChevronDown className="w-5 h-5" />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: MOTION_EASE }}
                  className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  {item.content}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
