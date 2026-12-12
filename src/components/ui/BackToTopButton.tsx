import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { SPRING_SNAPPY } from './MotionPrimitives.tsx';

export function BackToTopButton({ ariaLabel = 'Back to top' }: { ariaLabel?: string }) {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 520;
    if (next !== visible) setVisible(next);
  });

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="back-to-top"
          type="button"
          aria-label={ariaLabel}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          initial={{ opacity: 0, y: 12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.9 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.94 }}
          transition={SPRING_SNAPPY}
          className="fixed bottom-5 start-5 z-30 w-11 h-11 rounded-full bg-white/95 dark:bg-[#112236]/95 backdrop-blur-sm border border-slate-300 dark:border-slate-700 text-[#10243A] dark:text-[#C6A36A] shadow-md flex items-center justify-center hover:border-[#C6A36A] transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
