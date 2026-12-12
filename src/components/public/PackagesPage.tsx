import { useMemo, useState } from 'react';
import { TravelInquiryBar } from './TravelInquiryBar.tsx';
import { CurrencyConverterWidget } from './CurrencyConverterWidget.tsx';
import { CatalogCard } from './CatalogCard.tsx';
import {
  AnimatedTabs,
  Button,
  Card,
  EmptyState,
  MotionReveal,
  PageHero,
  SearchInput,
  SkeletonCard,
  StaggerGroup,
  StaggerItem,
} from '../ui/index.ts';
import { CATALOG_TYPE_LABELS, COPY } from '../../lib/i18n.ts';
import { GENERATED_IMAGES } from '../../lib/seedData.ts';
import type {
  BusinessSettings,
  CatalogItem,
  CatalogItemType,
  Language,
  ServiceSlug,
} from '../../lib/types.ts';

interface PackagesPageProps {
  catalog: CatalogItem[];
  loadingCatalog: boolean;
  lang: Language;
  darkMode: boolean;
  settings: BusinessSettings;
  onToggleDarkMode: () => void;
  onToggleLang: () => void;
  onNavigatePath: (path: string) => void;
  onNavigateAdmin: () => void;
}

const FILTER_TYPES: ('all' | CatalogItemType)[] = [
  'all',
  'package',
  'hotel',
  'destination',
  'cruise',
  'car',
  'visa',
  'insurance',
  'offer',
];

export function PackagesPage({
  catalog,
  loadingCatalog,
  lang,
  darkMode,
  settings,
  onToggleDarkMode,
  onToggleLang,
  onNavigatePath,
  onNavigateAdmin,
}: PackagesPageProps) {
  const isAr = lang === 'ar';
  const t = COPY[lang];

  const [typeFilter, setTypeFilter] = useState<'all' | CatalogItemType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedService, setSelectedService] = useState<ServiceSlug>('holiday_package');
  const [preselectedDestination, setPreselectedDestination] = useState('');
  const [preselectedNotes, setPreselectedNotes] = useState('');

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((item) => {
      if (typeFilter !== 'all' && item.itemType !== typeFilter) return false;
      if (!q) return true;
      return (
        item.titleEn.toLowerCase().includes(q) ||
        item.titleAr.toLowerCase().includes(q) ||
        item.destination.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q)
      );
    });
  }, [catalog, typeFilter, searchQuery]);

  const scrollToInquiry = (svc: ServiceSlug, dest?: string, notes?: string) => {
    setSelectedService(svc);
    if (dest) setPreselectedDestination(dest);
    if (notes !== undefined) setPreselectedNotes(notes);
    document.getElementById('inquiry-builder')?.scrollIntoView({ behavior: 'smooth' });
  };

  const filterTabs = FILTER_TYPES.map((ft) => ({
    id: ft,
    label: ft === 'all' ? t.pages.allCategories : CATALOG_TYPE_LABELS[ft][lang],
  }));

  const hasActiveFilters = typeFilter !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="bg-[#F7F4ED] dark:bg-[#0B1726] text-[#252B31] dark:text-slate-100">
      <PageHero
        eyebrow={t.pages.packagesEyebrow}
        title={t.pages.packagesTitle}
        subtitle={t.pages.packagesSubtitle}
        imageSrc={GENERATED_IMAGES.istanbulBosphorus}
        imageAlt={t.pages.packagesTitle}
        breadcrumbs={[
          { label: t.nav.home, onClick: () => onNavigatePath('/') },
          { label: t.nav.packages },
        ]}
        lang={lang}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onToggleLang={onToggleLang}
        onNavigateAdmin={onNavigateAdmin}
      />

      {/* Filter & Catalog */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <Card padding="sm" className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <AnimatedTabs
              tabs={filterTabs}
              activeId={typeFilter}
              onChange={setTypeFilter}
              layoutGroupId="packages-filter-tabs"
              ariaLabel="Filter catalog categories"
            />
          </div>

          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={t.pages.searchPlaceholder}
            controlSize="md"
            className="lg:w-72 shrink-0"
          />
        </Card>

        {loadingCatalog ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : filteredCatalog.length === 0 ? (
          <MotionReveal>
            <EmptyState
              title={t.catalogSection.emptyTitle}
              body={t.catalogSection.emptyBody}
              action={
                <div className="flex flex-wrap items-center gap-3">
                  {hasActiveFilters && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setTypeFilter('all');
                        setSearchQuery('');
                      }}
                    >
                      {isAr ? 'إعادة تعيين الفلاتر' : 'Reset Filters'}
                    </Button>
                  )}
                  <Button onClick={() => scrollToInquiry('holiday_package')}>
                    {t.catalogSection.requestQuote}
                  </Button>
                </div>
              }
            />
          </MotionReveal>
        ) : (
          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCatalog.map((item) => (
              <StaggerItem key={item.id}>
                <CatalogCard
                  item={item}
                  lang={lang}
                  showTypeTag
                  onRequestQuote={(svc, dest) => scrollToInquiry(svc, dest)}
                />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <MotionReveal>
          <CurrencyConverterWidget
            lang={lang}
            onUseBudgetQuote={(prefill) => scrollToInquiry(prefill.service, '', prefill.notes)}
          />
        </MotionReveal>
      </section>

      <MotionReveal className="pb-16">
        <TravelInquiryBar
          lang={lang}
          settings={settings}
          selectedService={selectedService}
          preselectedDestination={preselectedDestination}
          preselectedNotes={preselectedNotes}
          sourcePage="/packages"
          overlapHero={false}
          onSelectService={setSelectedService}
        />
      </MotionReveal>
    </div>
  );
}
