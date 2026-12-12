import React from 'react';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  darkSurface?: boolean;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  className = '',
  darkSurface = false,
}: SectionHeaderProps) {
  return (
    <div className={`flex flex-col md:flex-row md:items-end justify-between gap-4 ${className}`}>
      <div className="max-w-2xl">
        <p
          className={`text-xs font-medium tracking-wide ${
            darkSurface ? 'text-[#C6A36A]' : 'text-[#527F83] dark:text-[#C6A36A]'
          }`}
        >
          {eyebrow}
        </p>
        <h2
          className={`text-3xl sm:text-4xl font-semibold tracking-tight mt-2 text-balance ${
            darkSurface ? 'text-white' : 'text-[#10243A] dark:text-white'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`text-sm sm:text-base mt-3 leading-relaxed ${
              darkSurface ? 'text-white/80' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
