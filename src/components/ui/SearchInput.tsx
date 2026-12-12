import { AnimatePresence, motion } from 'motion/react';
import { Search, X } from 'lucide-react';
import { TextInput } from './TextInput.tsx';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  controlSize?: 'sm' | 'md';
  className?: string;
  ariaLabel?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  controlSize = 'sm',
  className = '',
  ariaLabel,
}: SearchInputProps) {
  return (
    <TextInput
      type="text"
      controlSize={controlSize}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel || placeholder}
      containerClassName={className}
      startIcon={<Search className="w-4 h-4" />}
      endIcon={
        <AnimatePresence>
          {value && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.14 }}
              onClick={() => onChange('')}
              aria-label="Clear search"
              className="p-0.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </motion.button>
          )}
        </AnimatePresence>
      }
    />
  );
}
