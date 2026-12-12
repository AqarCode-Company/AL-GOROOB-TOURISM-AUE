import { X, MessageCircle, ArrowRight } from 'lucide-react';
import { BrandImage } from '../BrandImage.tsx';
import { Button, Dialog } from '../ui/index.ts';
import { buildSafeWhatsappUrl } from '../../lib/validation.ts';
import type { BusinessSettings, Language, ServiceCategory, ServiceSlug } from '../../lib/types.ts';

interface ServiceDetailModalProps {
  service: ServiceCategory | null;
  lang: Language;
  settings: BusinessSettings;
  onClose: () => void;
  onRequestService: (slug: ServiceSlug) => void;
  onOpenServicePage?: (slug: string) => void;
}

const SLUG_MAP: Record<string, ServiceSlug> = {
  'global-flight-tickets': 'flight',
  'hotel-booking': 'hotel',
  'outbound-holiday-packages': 'holiday_package',
  'inbound-holiday-packages': 'holiday_package',
  'visa-services': 'visa',
  cruises: 'cruise',
  'worldwide-car-rental': 'car_rental',
  'travel-insurance': 'travel_insurance',
};

export function ServiceDetailModal({
  service,
  lang,
  settings,
  onClose,
  onRequestService,
  onOpenServicePage,
}: ServiceDetailModalProps) {
  const isAr = lang === 'ar';
  const title = service ? (isAr ? service.titleAr : service.titleEn) : '';
  const description = service ? (isAr ? service.descriptionAr : service.descriptionEn) : '';
  const requiredInfo = service ? (isAr ? service.requiredInfoAr : service.requiredInfoEn) : '';
  const mappedSlug = service ? SLUG_MAP[service.slug] || 'general' : 'general';

  const waText = service
    ? isAr
      ? `مرحباً الغروب للسياحة، أود الاستفسار عن خدمة: ${service.titleAr}`
      : `Hello Al Goroob Tourism, I would like to inquire about: ${service.titleEn}`
    : '';

  return (
    <Dialog open={Boolean(service)} onClose={onClose} ariaLabelledBy="service-modal-title">
      {service && (
        <>
          <div className="relative h-56 sm:h-64 overflow-hidden">
            <BrandImage src={service.heroImage} alt={title} className="w-full h-full object-cover" label={title} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10243A]/90 via-[#10243A]/35 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="absolute top-4 end-4 p-2 rounded-lg bg-[#10243A]/80 text-white hover:bg-[#10243A] min-w-[40px] min-h-[40px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="absolute bottom-5 inset-x-6 text-white">
              <p className="text-xs text-[#C6A36A] font-medium">
                {isAr ? 'خدمات الغروب للسياحة' : 'Al Goroob Tourism Service'}
              </p>
              <h2 id="service-modal-title" className="text-2xl sm:text-3xl font-semibold mt-1">
                {title}
              </h2>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div>
              <h3 className="text-sm font-semibold text-[#10243A] dark:text-white">
                {isAr ? 'نظرة عامة على الخدمة' : 'Service Overview'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-2">{description}</p>
            </div>

            <div className="p-4 rounded-lg bg-[#F7F4ED] dark:bg-[#0D1B2C] border border-slate-200 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-[#10243A] dark:text-[#C6A36A]">
                {isAr ? 'المعلومات المطلوبة للاستفسار' : 'Information Needed for Quotation'}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">{requiredInfo}</p>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isAr
                ? 'ملاحظة: يتم تأكيد الأسعار والتوفر الفعلي كتابياً عبر مستشارينا في الشارقة. لا يتم عرض مخزون مباشر غير مؤكد أو ضمانات موافقة على التأشيرات.'
                : 'Note: Final rates and supplier availability are confirmed in writing by our Sharjah advisors. We do not display unverified live fares or guarantee visa approvals.'}
            </p>

            <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <Button
                onClick={() => {
                  onClose();
                  onRequestService(mappedSlug);
                }}
              >
                <span>{isAr ? 'تقديم طلب لهذه الخدمة' : 'Inquire About This Service'}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180 text-[#C6A36A] dark:text-[#10243A]" />
              </Button>
              {onOpenServicePage && (
                <Button
                  variant="outline"
                  onClick={() => {
                    const targetSlug = service.slug;
                    onClose();
                    onOpenServicePage(targetSlug);
                  }}
                >
                  <span>{isAr ? 'فتح صفحة الخدمة الكاملة' : 'Open Full Service Page'}</span>
                </Button>
              )}
              <a
                href={buildSafeWhatsappUrl(settings.whatsappNumber, waText)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 border border-slate-300 dark:border-slate-700 text-[#10243A] dark:text-slate-100 text-sm font-medium rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 text-[#527F83] dark:text-[#C6A36A]" />
                <span>{isAr ? 'تواصل عبر واتساب' : 'Ask on WhatsApp'}</span>
              </a>
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}
