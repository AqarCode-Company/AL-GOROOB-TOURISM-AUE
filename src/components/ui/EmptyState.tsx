import React from 'react';

interface EmptyStateProps {
  title: string;
  body: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title, body, action, className = '' }: EmptyStateProps) {
  return (
    <div
      className={`bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 ${className}`}
    >
      <div className="max-w-2xl">
        <h3 className="text-lg font-semibold text-[#10243A] dark:text-white">{title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">{body}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
