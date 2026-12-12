import React from 'react';

interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}

export const INPUT_CONTROL_CLASS =
  'w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B2C] text-sm text-[#252B31] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors';

export function FormField({
  label,
  required = false,
  error,
  htmlFor,
  children,
  className = '',
}: FormFieldProps) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label
        htmlFor={htmlFor}
        title={label}
        className="block truncate text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
      >
        {label} {required && <span className="text-red-600 dark:text-red-400">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-700 dark:text-red-400 mt-1">{error}</p>}
    </div>
  );
}
