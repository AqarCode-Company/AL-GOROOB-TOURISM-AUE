import React from 'react';

export interface TextInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  controlSize?: 'sm' | 'md';
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  mono?: boolean;
  hasError?: boolean;
  containerClassName?: string;
}

export function TextInput({
  controlSize = 'md',
  startIcon,
  endIcon,
  mono = false,
  hasError = false,
  containerClassName = '',
  className = '',
  ...props
}: TextInputProps) {
  const heightClass = controlSize === 'sm' ? 'h-9 text-xs' : 'h-11 text-sm';
  const startPad = startIcon ? 'ps-9' : 'ps-3';
  const endPad = endIcon ? 'pe-9' : 'pe-3';

  return (
    <div className={`relative w-full min-w-0 ${containerClassName}`}>
      {startIcon && (
        <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-slate-400 dark:text-slate-500">
          {startIcon}
        </span>
      )}
      <input
        className={`w-full min-w-0 ${heightClass} ${startPad} ${endPad} rounded-lg border ${
          hasError
            ? 'border-red-500 dark:border-red-500'
            : 'border-slate-300 dark:border-slate-700 focus:border-[#10243A] dark:focus:border-[#C6A36A]'
        } bg-white dark:bg-[#0D1B2C] text-[#252B31] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors ${
          mono ? 'font-mono tabular-nums' : ''
        } ${className}`}
        {...props}
      />
      {endIcon && (
        <span className="absolute inset-y-0 end-3 flex items-center text-slate-400 dark:text-slate-500">
          {endIcon}
        </span>
      )}
    </div>
  );
}
