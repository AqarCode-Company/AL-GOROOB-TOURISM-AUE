import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectFieldProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  controlSize?: 'sm' | 'md';
  containerClassName?: string;
}

export function SelectField({
  controlSize = 'md',
  containerClassName = '',
  className = '',
  children,
  ...props
}: SelectFieldProps) {
  const heightClass = controlSize === 'sm' ? 'h-9 text-xs' : 'h-11 text-sm';

  return (
    <div className={`relative w-full min-w-0 ${containerClassName}`}>
      <select
        className={`w-full min-w-0 appearance-none ${heightClass} ps-3 pe-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B2C] text-[#252B31] dark:text-slate-100 focus:border-[#10243A] dark:focus:border-[#C6A36A] transition-colors cursor-pointer ${className}`}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none w-4 h-4 text-slate-500 dark:text-slate-400 absolute top-1/2 -translate-y-1/2 end-3"
      />
    </div>
  );
}
