import React, { useEffect, useState } from 'react';
import { Calendar, CheckSquare, MessageCircle, Send, UserCheck, X } from 'lucide-react';
import {
  AlertBanner,
  Button,
  CopyButton,
  Dialog,
  FormField,
  SelectField,
  SkeletonBlock,
  StatusBadge,
  TextareaField,
  TextInput,
} from '../ui/index.ts';
import {
  addInquiryNote,
  convertInquiryToBooking,
  fetchInquiryNotes,
  updateInquiryWorkflow,
} from '../../lib/firestoreService.ts';
import {
  formatTimestamp,
  SERVICE_LABELS,
  STATUS_LABELS,
} from '../../lib/i18n.ts';
import { buildSafeWhatsappUrl } from '../../lib/validation.ts';
import type {
  Inquiry,
  InquiryNote,
  InquiryStatus,
  Language,
  StaffUser,
} from '../../lib/types.ts';

interface InquiryDetailDrawerProps {
  inquiry: Inquiry | null;
  lang: Language;
  staff: StaffUser[];
  whatsappNumber: string;
  onClose: () => void;
  onUpdated: () => Promise<void>;
}

const ALL_STATUSES: InquiryStatus[] = [
  'new',
  'assigned',
  'contacted',
  'in_progress',
  'waiting_for_customer',
  'quotation_sent',
  'confirmed',
  'cancelled',
  'closed',
];

export function InquiryDetailDrawer({
  inquiry,
  lang,
  staff,
  whatsappNumber,
  onClose,
  onUpdated,
}: InquiryDetailDrawerProps) {
  const isAr = lang === 'ar';
  const [notes, setNotes] = useState<InquiryNote[]>([]);
  const [loadingNotes, setLoadingNotes] = useState(false);

  const [status, setStatus] = useState<InquiryStatus>('new');
  const [assignedToUid, setAssignedToUid] = useState('');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');
  const [quotationAmount, setQuotationAmount] = useState('');
  const [quotationNotes, setQuotationNotes] = useState('');

  const [noteContent, setNoteContent] = useState('');
  const [noteChannel, setNoteChannel] = useState<InquiryNote['channel']>('internal');
  const [supplierInfo, setSupplierInfo] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!inquiry) return;
    setStatus(inquiry.status);
    setAssignedToUid(inquiry.assignedToUid || '');
    setNextFollowUpDate(inquiry.nextFollowUpDate || '');
    setQuotationAmount(inquiry.quotationAmount ? String(inquiry.quotationAmount) : '');
    setQuotationNotes(inquiry.quotationNotes || '');
    setFeedback(null);

    setLoadingNotes(true);
    fetchInquiryNotes(inquiry.id)
      .then(setNotes)
      .catch(() => setNotes([]))
      .finally(() => setLoadingNotes(false));
  }, [inquiry]);

  const handleSaveWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiry) return;
    setSaving(true);
    setFeedback(null);
    try {
      const assignedStaff = staff.find((s) => s.uid === assignedToUid);
      const parsedAmount = quotationAmount.trim() ? Number(quotationAmount) : undefined;
      await updateInquiryWorkflow(
        inquiry,
        {
          status,
          assignedToUid: assignedToUid.trim(),
          assignedToName: assignedStaff?.displayName || (assignedToUid ? 'Assigned Staff' : ''),
          nextFollowUpDate: nextFollowUpDate.trim(),
          ...(parsedAmount !== undefined && !Number.isNaN(parsedAmount)
            ? { quotationAmount: parsedAmount, quotationCurrency: 'AED' }
            : {}),
          quotationNotes: quotationNotes.trim(),
        },
        `Status: ${status}${assignedStaff ? ` · Assigned to ${assignedStaff.displayName}` : ''}`,
      );
      await onUpdated();
      const refreshedNotes = await fetchInquiryNotes(inquiry.id);
      setNotes(refreshedNotes);
      setFeedback({ tone: 'success', message: isAr ? 'تم حفظ التحديثات.' : 'Workflow updates saved.' });
    } catch {
      setFeedback({ tone: 'error', message: isAr ? 'فشل حفظ التحديثات.' : 'Failed to save updates.' });
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiry || !noteContent.trim()) return;
    setSaving(true);
    try {
      await addInquiryNote(
        inquiry.id,
        noteChannel === 'internal' ? 'internal' : 'communication',
        noteChannel,
        noteContent,
      );
      setNoteContent('');
      const refreshedNotes = await fetchInquiryNotes(inquiry.id);
      setNotes(refreshedNotes);
    } finally {
      setSaving(false);
    }
  };

  const handleConvertToBooking = async () => {
    if (!inquiry) return;
    setSaving(true);
    setFeedback(null);
    try {
      const bookingId = await convertInquiryToBooking(inquiry, supplierInfo || 'Pending supplier confirmation');
      await onUpdated();
      const refreshedNotes = await fetchInquiryNotes(inquiry.id);
      setNotes(refreshedNotes);
      setFeedback({
        tone: 'success',
        message: isAr
          ? `تم إنشاء طلب الحجز ${bookingId} بانتظار التأكيد.`
          : `Created pending booking request ${bookingId}.`,
      });
    } catch {
      setFeedback({
        tone: 'error',
        message: isAr ? 'تعذر إنشاء طلب الحجز.' : 'Could not create booking request.',
      });
    } finally {
      setSaving(false);
    }
  };

  const waHref = inquiry
    ? buildSafeWhatsappUrl(
        inquiry.phone ? `${inquiry.countryCode || ''}${inquiry.phone}` : whatsappNumber,
        `Hello ${inquiry.customerName}, regarding your Al Goroob Tourism inquiry (${inquiry.referenceNumber}).`,
      )
    : '#';

  return (
    <Dialog
      open={Boolean(inquiry)}
      onClose={onClose}
      variant="drawer"
      maxWidthClass="max-w-2xl"
      ariaLabelledBy="drawer-inquiry-ref"
    >
      {inquiry && (
        <div className="p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center flex-wrap gap-2 text-xs text-slate-500 font-mono tabular-nums">
                <span id="drawer-inquiry-ref" className="font-semibold text-[#10243A] dark:text-[#C6A36A]">
                  {inquiry.referenceNumber}
                </span>
                <CopyButton value={inquiry.referenceNumber} lang={lang} />
                <span aria-hidden="true">·</span>
                <StatusBadge status={inquiry.status} lang={lang} />
                <span aria-hidden="true">·</span>
                <span>{SERVICE_LABELS[inquiry.serviceCategory]?.[lang]}</span>
                <span aria-hidden="true">·</span>
                <span>{formatTimestamp(inquiry.createdAt, lang)}</span>
              </div>
              <h2 className="text-xl font-semibold mt-1.5">{inquiry.customerName}</h2>
              <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                {inquiry.email} · {inquiry.countryCode} {inquiry.phone}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close inquiry details"
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <AlertBanner
            tone={feedback?.tone || 'info'}
            message={feedback?.message}
            onDismiss={() => setFeedback(null)}
          />

          {/* Travel Requirements Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <span className="text-slate-500 block">{isAr ? 'الوجهة' : 'Destination'}</span>
              <span className="font-medium mt-0.5 block">{inquiry.destination || '—'}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{isAr ? 'المغادرة' : 'Origin'}</span>
              <span className="font-medium mt-0.5 block">{inquiry.origin || '—'}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{isAr ? 'التواريخ' : 'Dates'}</span>
              <span className="font-medium mt-0.5 block">{inquiry.travelDates || '—'}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{isAr ? 'المسافرون' : 'Travelers'}</span>
              <span className="font-medium mt-0.5 block tabular-nums">{inquiry.travelersCount ?? 1}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{isAr ? 'الميزانية' : 'Budget'}</span>
              <span className="font-medium mt-0.5 block">{inquiry.budget || '—'}</span>
            </div>
            <div>
              <span className="text-slate-500 block">{isAr ? 'التفاصيل الإضافية' : 'Extras'}</span>
              <span className="font-medium mt-0.5 block">
                {inquiry.cabinClass || inquiry.visaType || inquiry.tripType || '—'}
              </span>
            </div>
            {inquiry.documentAttachmentName && (
              <div className="col-span-full pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-slate-500">Document metadata: </span>
                <span className="font-mono">{inquiry.documentAttachmentName}</span>
              </div>
            )}
            {inquiry.message && (
              <div className="col-span-full pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 block mb-1">{isAr ? 'رسالة العميل' : 'Customer Message'}</span>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{inquiry.message}</p>
              </div>
            )}
          </div>

          {/* Status, Assignment, Follow-up, Quotation Form */}
          <form onSubmit={handleSaveWorkflow} className="space-y-4 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#C6A36A]" />
              <span>{isAr ? 'إدارة الحالة والتعيين والعرض' : 'Status, Assignment & Quotation'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <FormField label={isAr ? 'الحالة' : 'Status'} htmlFor="drawer-status">
                <SelectField
                  id="drawer-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as InquiryStatus)}
                >
                  {ALL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {STATUS_LABELS[st][lang]}
                    </option>
                  ))}
                </SelectField>
              </FormField>

              <FormField label={isAr ? 'الموظف المسؤول' : 'Assigned Staff'} htmlFor="drawer-assignee">
                <SelectField
                  id="drawer-assignee"
                  value={assignedToUid}
                  onChange={(e) => setAssignedToUid(e.target.value)}
                >
                  <option value="">{isAr ? 'غير معين' : 'Unassigned'}</option>
                  {staff.map((member) => (
                    <option key={member.uid} value={member.uid}>
                      {member.displayName} ({member.role})
                    </option>
                  ))}
                </SelectField>
              </FormField>

              <FormField label={isAr ? 'تاريخ المتابعة القادم' : 'Next Follow-up Date'} htmlFor="drawer-followup">
                <TextInput
                  id="drawer-followup"
                  type="date"
                  mono
                  startIcon={<Calendar className="w-4 h-4" />}
                  value={nextFollowUpDate}
                  onChange={(e) => setNextFollowUpDate(e.target.value)}
                />
              </FormField>

              <FormField label={isAr ? 'قيمة العرض (AED)' : 'Quotation Amount (AED)'} htmlFor="drawer-amount">
                <TextInput
                  id="drawer-amount"
                  type="number"
                  min={0}
                  mono
                  value={quotationAmount}
                  onChange={(e) => setQuotationAmount(e.target.value)}
                  placeholder="0"
                />
              </FormField>
            </div>

            <FormField label={isAr ? 'ملاحظات عرض السعر' : 'Quotation Notes'} htmlFor="drawer-notes">
              <TextareaField
                id="drawer-notes"
                rows={2}
                value={quotationNotes}
                onChange={(e) => setQuotationNotes(e.target.value)}
                placeholder={isAr ? 'تفاصيل الباقة، الشروط، وصلاحية السعر...' : 'Fare breakdown, inclusions, and validity window...'}
              />
            </FormField>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <MessageCircle className="w-4 h-4 text-[#527F83]" />
                <span>{isAr ? 'مراسلة العميل واتساب' : 'Open Customer WhatsApp'}</span>
              </a>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>
                {saving ? (isAr ? 'جارٍ الحفظ...' : 'Saving...') : isAr ? 'حفظ التحديثات' : 'Save Workflow Changes'}
              </Button>
            </div>
          </form>

          {/* Explicit Booking Conversion */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-[#527F83]" />
                <span>{isAr ? 'تحويل إلى طلب حجز' : 'Convert to Booking Request'}</span>
              </h3>
              <span className="text-[11px] text-slate-500">
                {isAr ? 'يبدأ بانتظار التأكيد' : 'Starts as Pending Confirmation'}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
              <TextInput
                type="text"
                containerClassName="flex-1"
                value={supplierInfo}
                onChange={(e) => setSupplierInfo(e.target.value)}
                placeholder={isAr ? 'اسم المورد / شركة الطيران / الفندق' : 'Supplier / Airline / Hotel reference'}
              />
              <Button variant="gold" size="sm" disabled={saving} onClick={handleConvertToBooking} className="h-11 shrink-0">
                {isAr ? 'إنشاء طلب حجز' : 'Create Booking Request'}
              </Button>
            </div>
          </div>

          {/* Communication Log & Internal Notes */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-4">
            <h3 className="text-sm font-semibold">
              {isAr ? 'سجل التواصل والملاحظات الداخلية' : 'Communication History & Internal Notes'}
            </h3>

            <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
              <SelectField
                containerClassName="w-full sm:w-44 shrink-0"
                aria-label={isAr ? 'قناة التواصل' : 'Communication channel'}
                value={noteChannel}
                onChange={(e) => setNoteChannel(e.target.value as InquiryNote['channel'])}
              >
                <option value="internal">Internal Note</option>
                <option value="phone">Phone Call</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="in_person">In Office</option>
              </SelectField>
              <TextInput
                type="text"
                containerClassName="flex-1"
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder={isAr ? 'أضف ملاحظة أو ملخص تواصل...' : 'Log internal note or customer communication...'}
              />
              <Button type="submit" variant="primary" size="sm" disabled={saving || !noteContent.trim()} className="h-11 shrink-0">
                <Send className="w-3.5 h-3.5" />
                <span>{isAr ? 'إضافة' : 'Log'}</span>
              </Button>
            </form>

            {loadingNotes ? (
              <SkeletonBlock className="h-16 w-full" />
            ) : notes.length === 0 ? (
              <p className="text-xs text-slate-500">
                {isAr ? 'لا توجد ملاحظات مسجلة بعد.' : 'No notes or communications logged yet.'}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {notes.map((n) => (
                  <li
                    key={n.id}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 text-slate-500 mb-1">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {n.authorName} · {n.channel}
                      </span>
                      <span className="font-mono tabular-nums">{formatTimestamp(n.createdAt, lang)}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{n.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
