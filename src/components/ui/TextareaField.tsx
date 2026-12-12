import React from 'react';

export interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export function TextareaField({
  hasError = false,
  className = '',
  rows = 3,
  ...props
}: TextareaFieldProps) {
  return (
    <textarea
      rows={rows}
      className={`w-full min-w-0 p-3 rounded-lg border ${
        hasError
          ? 'border-red-500 dark:border-red-500'
          : 'border-slate-300 dark:border-slate-700 focus:border-[#10243A] dark:focus:border-[#C6A36A]'
      } bg-white dark:bg-[#0D1B2C] text-sm text-[#252B31] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors ${className}`}
      {...props}
    />
  );
}
