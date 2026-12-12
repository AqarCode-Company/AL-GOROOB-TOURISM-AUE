import { AnimatedNumber } from './MotionPrimitives.tsx';

interface KpiCardProps {
  label: string;
  value: number;
  suffix?: string;
  helper?: string;
  onClick?: () => void;
}

export function KpiCard({ label, value, suffix = '', helper, onClick }: KpiCardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      {...(onClick ? { type: 'button' as const, onClick } : {})}
      className={`w-full text-start bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 transition-colors ${
        onClick ? 'hover:border-[#C6A36A] cursor-pointer' : ''
      }`}
    >
      <span className="text-xs text-slate-500 dark:text-slate-400 block">{label}</span>
      <span className="text-2xl font-semibold font-mono tabular-nums mt-1 block text-[#10243A] dark:text-white">
        <AnimatedNumber value={value} suffix={suffix} />
      </span>
      {helper && <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">{helper}</span>}
    </Tag>
  );
}
