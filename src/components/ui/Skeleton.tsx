export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-lg bg-slate-200/80 dark:bg-slate-800/80 animate-pulse ${className}`}
    />
  );
}

export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      <SkeletonBlock className="h-48 w-full rounded-none" />
      <div className="p-6 space-y-3">
        <SkeletonBlock className="h-3 w-28" />
        <SkeletonBlock className="h-5 w-3/4" />
        <SkeletonBlock className="h-12 w-full" />
      </div>
    </div>
  );
}

export function SkeletonTableRows({ rows = 4, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className="h-11">
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c} className="px-3">
              <SkeletonBlock className="h-3.5 w-full max-w-[120px]" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
