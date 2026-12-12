import React from 'react';
import { SkeletonTableRows } from './Skeleton.tsx';

interface DataTableProps {
  headers: React.ReactNode;
  children: React.ReactNode;
  isEmpty?: boolean;
  emptyMessage?: string;
  loading?: boolean;
  colSpan: number;
  className?: string;
}

export function DataTable({
  headers,
  children,
  isEmpty = false,
  emptyMessage = 'No records found.',
  loading = false,
  colSpan,
  className = '',
}: DataTableProps) {
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto scrollbar-thin ${className}`}
    >
      <table className="w-full text-xs text-start">
        <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
          {headers}
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
          {loading ? (
            <SkeletonTableRows cols={colSpan} />
          ) : isEmpty ? (
            <tr>
              <td colSpan={colSpan} className="py-10 text-center text-slate-500 dark:text-slate-400">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  );
}
