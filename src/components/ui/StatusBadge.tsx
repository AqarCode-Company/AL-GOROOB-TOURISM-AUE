import { CheckCircle2, Clock, FileCheck2, Send, XCircle } from 'lucide-react';
import { BOOKING_STATUS_LABELS, STATUS_LABELS } from '../../lib/i18n.ts';
import type { BookingStatus, InquiryStatus, Language } from '../../lib/types.ts';

type StatusValue = InquiryStatus | BookingStatus | 'published' | 'draft' | 'confirmed_admin' | 'pending_admin';

interface StatusBadgeProps {
  status: StatusValue;
  lang: Language;
  className?: string;
}

function getStatusPresentation(status: StatusValue, lang: Language) {
  switch (status) {
    case 'confirmed':
    case 'confirmed_admin':
    case 'published':
      return {
        label:
          status === 'confirmed_admin'
            ? lang === 'ar'
              ? 'معتمد'
              : 'Confirmed'
            : status === 'published'
              ? lang === 'ar'
                ? 'منشور'
                : 'Published'
              : STATUS_LABELS.confirmed[lang],
        tone: 'text-emerald-700 dark:text-emerald-300',
        Icon: CheckCircle2,
      };
    case 'quotation_sent':
      return {
        label: STATUS_LABELS.quotation_sent[lang],
        tone: 'text-[#527F83] dark:text-[#C6A36A]',
        Icon: Send,
      };
    case 'cancelled':
    case 'closed':
      return {
        label: STATUS_LABELS[status][lang],
        tone: 'text-red-700 dark:text-red-400',
        Icon: XCircle,
      };
    case 'new':
    case 'pending_confirmation':
    case 'pending_admin':
    case 'waiting_for_customer':
    case 'draft':
      return {
        label:
          status === 'pending_confirmation'
            ? BOOKING_STATUS_LABELS.pending_confirmation[lang]
            : status === 'pending_admin'
              ? lang === 'ar'
                ? 'بانتظار الاعتماد'
                : 'Pending Confirm'
              : status === 'draft'
                ? lang === 'ar'
                  ? 'مسودة'
                  : 'Draft'
                : STATUS_LABELS[status][lang],
        tone: 'text-amber-700 dark:text-amber-300',
        Icon: Clock,
      };
    default:
      return {
        label: STATUS_LABELS[status][lang],
        tone: 'text-[#10243A] dark:text-slate-200',
        Icon: FileCheck2,
      };
  }
}

export function StatusBadge({ status, lang, className = '' }: StatusBadgeProps) {
  const { label, tone, Icon } = getStatusPresentation(status, lang);

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${tone} ${className}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
