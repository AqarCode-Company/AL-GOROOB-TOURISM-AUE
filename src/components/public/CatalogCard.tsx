import { BrandImage } from '../BrandImage.tsx';
import { Button, MotionSpotlightCard } from '../ui/index.ts';
import { CATALOG_TYPE_LABELS, COPY, formatCurrencyAed } from '../../lib/i18n.ts';
import type { CatalogItem, Language, ServiceSlug } from '../../lib/types.ts';

interface CatalogCardProps {
  item: CatalogItem;
  lang: Language;
  showTypeTag?: boolean;
  onRequestQuote: (service: ServiceSlug, destinationTitle: string) => void;
}

function mapCatalogTypeToService(itemType: CatalogItem['itemType']): ServiceSlug {
  switch (itemType) {
    case 'hotel':
      return 'hotel';
    case 'car':
      return 'car_rental';
    case 'cruise':
      return 'cruise';
    case 'visa':
      return 'visa';
    case 'insurance':
      return 'travel_insurance';
    default:
      return 'holiday_package';
  }
}

export function CatalogCard({
  item,
  lang,
  showTypeTag = false,
  onRequestQuote,
}: CatalogCardProps) {
  const isAr = lang === 'ar';
  const t = COPY[lang];
  const title = isAr ? item.titleAr : item.titleEn;
  const summary = isAr ? item.summaryAr : item.summaryEn;

  return (
    <MotionSpotlightCard className="h-full bg-white dark:bg-[#112236] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between hover:border-[#C6A36A] transition-colors">
      <div>
        <div className="aspect-[4/3] overflow-hidden">
          <BrandImage
            src={item.imageUrl}
            alt={title}
            label={title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="p-6">
          <div className="flex items-center flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
            {showTypeTag && (
              <>
                <span className="text-[#527F83] dark:text-[#C6A36A] font-medium">
                  {CATALOG_TYPE_LABELS[item.itemType][lang]}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{item.destination || item.country || (isAr ? 'متعدد الوجهات' : 'Flexible Destination')}</span>
            {item.duration && (
              <>
                <span aria-hidden="true">·</span>
                <span>{item.duration}</span>
              </>
            )}
          </div>
          <h3 className="text-lg font-semibold text-[#10243A] dark:text-white">{title}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 line-clamp-3 leading-relaxed">
            {summary}
          </p>
        </div>
      </div>

      <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 mt-auto">
        <span className="text-sm font-semibold text-[#10243A] dark:text-[#C6A36A] font-mono tabular-nums">
          {typeof item.confirmedPrice === 'number' && item.confirmedPrice > 0
            ? formatCurrencyAed(item.confirmedPrice, lang, item.currency || 'AED')
            : t.catalogSection.priceOnRequest}
        </span>
        <Button size="sm" onClick={() => onRequestQuote(mapCatalogTypeToService(item.itemType), title)}>
          {t.catalogSection.requestQuote}
        </Button>
      </div>
    </MotionSpotlightCard>
  );
}
