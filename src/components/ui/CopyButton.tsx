import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';
import { COPY } from '../../lib/i18n.ts';
import type { Language } from '../../lib/types.ts';

interface CopyButtonProps {
  value: string;
  lang: Language;
  label?: string;
  className?: string;
}

export function CopyButton({ value, lang, label, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const t = COPY[lang].pages;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked in restricted browser contexts
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? t.copiedAction : `${t.copyAction} ${value}`}
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-[#527F83] dark:text-[#C6A36A] hover:underline whitespace-nowrap shrink-0 ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{t.copiedAction}</span>
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="inline-flex items-center gap-1"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{label ?? t.copyAction}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
