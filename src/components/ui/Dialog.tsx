import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MOTION_EASE, SPRING_SNAPPY } from './MotionPrimitives.tsx';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  ariaLabelledBy?: string;
  variant?: 'modal' | 'drawer';
  maxWidthClass?: string;
  children: React.ReactNode;
}

export function Dialog({
  open,
  onClose,
  ariaLabelledBy,
  variant = 'modal',
  maxWidthClass = 'max-w-3xl',
  children,
}: DialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="dialog-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: MOTION_EASE }}
          className={
            variant === 'drawer'
              ? 'fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end'
              : 'fixed inset-0 z-50 bg-[#10243A]/70 backdrop-blur-sm flex items-center justify-center p-4'
          }
          role="dialog"
          aria-modal="true"
          aria-labelledby={ariaLabelledBy}
          onClick={onClose}
        >
          {variant === 'drawer' ? (
            <motion.div
              key="drawer-panel"
              initial={{ x: isRtl ? -48 : 48, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: isRtl ? -48 : 48, opacity: 0 }}
              transition={SPRING_SNAPPY}
              className={`w-full ${maxWidthClass} bg-white dark:bg-[#112236] text-slate-900 dark:text-slate-100 h-full overflow-y-auto scrollbar-thin border-s border-slate-200 dark:border-slate-800`}
              onClick={(e) => e.stopPropagation()}
            >
              {children}
            </motion.div>
          ) : (
            <motion.div
              key="modal-panel"
              initial={{ scale: 0.96, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.97, y: 8, opacity: 0 }}
              transition={SPRING_SNAPPY}
              className={`bg-white dark:bg-[#112236] text-[#252B31] dark:text-slate-100 rounded-xl ${maxWidthClass} w-full max-h-[90vh] overflow-y-auto scrollbar-thin border border-slate-200 dark:border-slate-800`}
              onClick={(e) => e.stopPropagation()}
            >
              {children}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
