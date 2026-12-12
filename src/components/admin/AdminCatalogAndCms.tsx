import React, { useState } from 'react';
import { Download, FileCode2, Plus, Trash2 } from 'lucide-react';
import {
  AlertBanner,
  Button,
  ConfirmDialog,
  CopyButton,
  DataTable,
  EmptyState,
  FormField,
  SelectField,
  StatusBadge,
  TextareaField,
  TextInput,
} from '../ui/index.ts';
import {
  deleteCatalogItem,
  deleteFaqItem,
  deleteMediaAsset,
  saveBusinessSettings,
  saveCatalogItem,
  saveFaqItem,
  saveMediaAsset,
  saveServiceCategory,
} from '../../lib/firestoreService.ts';
import { CATALOG_TYPE_LABELS, formatCurrencyAed } from '../../lib/i18n.ts';
import { downloadMonorepoZip, MONOREPO_FILES } from '../../lib/monorepoExport.ts';
import { sanitizeId } from '../../lib/validation.ts';
import type {
  AdminSection,
  BusinessSettings,
  CatalogItem,
  CatalogItemType,
  FaqItem,
  Language,
  MediaAsset,
  ServiceCategory,
} from '../../lib/types.ts';

interface AdminCatalogAndCmsProps {
  section: Extract<AdminSection, 'catalog' | 'services' | 'content' | 'media' | 'settings' | 'export'>;
  lang: Language;
  settings: BusinessSettings;
  services: ServiceCategory[];
  catalog: CatalogItem[];
  faqs: FaqItem[];
  media: MediaAsset[];
  onRefresh: () => Promise<void>;
}

const ITEM_TYPES: CatalogItemType[] = [
  'package',
  'hotel',
  'destination',
  'car',
  'cruise',
  'visa',
  'insurance',
  'offer',
];

type ConfirmTarget =
  | { kind: 'catalog'; id: string; label: string }
  | { kind: 'faq'; id: string; label: string }
  | { kind: 'media'; id: string; label: string };

export function AdminCatalogAndCms({
  section,
  lang,
  settings,
  services,
  catalog,
  faqs,
  media,
  onRefresh,
}: AdminCatalogAndCmsProps) {
  const isAr = lang === 'ar';
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Catalog form state
  const [catType, setCatType] = useState<CatalogItemType>('package');
  const [catTitleEn, setCatTitleEn] = useState('');
  const [catTitleAr, setCatTitleAr] = useState('');
  const [catDest, setCatDest] = useState('');
  const [catCountry, setCatCountry] = useState('');
  const [catDuration, setCatDuration] = useState('');
  const [catPrice, setCatPrice] = useState('');
  const [catImage, setCatImage] = useState(media[0]?.url || '');
  const [catSummaryEn, setCatSummaryEn] = useState('');
  const [catSummaryAr, setCatSummaryAr] = useState('');
  const [catPublished, setCatPublished] = useState(true);
  const [catFeatured, setCatFeatured] = useState(false);

  // Settings form state
  const [draftSettings, setDraftSettings] = useState<BusinessSettings>(settings);

  // FAQ form state
  const [faqCat, setFaqCat] = useState('booking');
  const [faqQEn, setFaqQEn] = useState('');
  const [faqQAr, setFaqQAr] = useState('');
  const [faqAEn, setFaqAEn] = useState('');
  const [faqAAr, setFaqAAr] = useState('');

  // Media form state
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaCategory, setMediaCategory] = useState('destinations');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaAltEn, setMediaAltEn] = useState('');
  const [mediaAltAr, setMediaAltAr] = useState('');

  // Monorepo export state
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [zipDownloading, setZipDownloading] = useState(false);

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      if (confirmTarget.kind === 'catalog') {
        await deleteCatalogItem(confirmTarget.id);
      } else if (confirmTarget.kind === 'faq') {
        await deleteFaqItem(confirmTarget.id);
      } else {
        await deleteMediaAsset(confirmTarget.id);
      }
      setConfirmTarget(null);
      await onRefresh();
    } finally {
      setDeleting(false);
    }
  };

  const renderSection = () => {
    if (section === 'catalog') {
      const handleCreateCatalog = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!catTitleEn.trim() || !catTitleAr.trim()) return;
        setBusy(true);
        setNotice('');
        try {
          const slug = sanitizeId(catTitleEn) || `item-${Date.now()}`;
          const priceVal = catPrice.trim() ? Number(catPrice) : undefined;
          await saveCatalogItem({
            itemType: catType,
            slug,
            titleEn: catTitleEn.trim(),
            titleAr: catTitleAr.trim(),
            summaryEn: catSummaryEn.trim(),
            summaryAr: catSummaryAr.trim(),
            destination: catDest.trim(),
            country: catCountry.trim(),
            duration: catDuration.trim(),
            categoryTag: catType,
            ...(priceVal !== undefined && !Number.isNaN(priceVal) ? { confirmedPrice: priceVal } : {}),
            currency: draftSettings.defaultCurrency || 'AED',
            imageUrl: catImage.trim(),
            featured: catFeatured,
            published: catPublished,
            detailsEn: catSummaryEn.trim(),
            detailsAr: catSummaryAr.trim(),
            seoTitleEn: catTitleEn.trim(),
            seoTitleAr: catTitleAr.trim(),
          });
          setCatTitleEn('');
          setCatTitleAr('');
          setCatDest('');
          setCatCountry('');
          setCatDuration('');
          setCatPrice('');
          setCatSummaryEn('');
          setCatSummaryAr('');
          await onRefresh();
          setNotice(isAr ? 'تم حفظ العنصر في الكتالوج.' : 'Catalog item saved.');
        } finally {
          setBusy(false);
        }
      };

      return (
        <div className="space-y-6">
          <AlertBanner tone="success" message={notice} onDismiss={() => setNotice('')} />

          <form
            onSubmit={handleCreateCatalog}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold">
              {isAr ? 'إضافة عنصر كتالوج جديد' : 'Add Confirmed Catalog Offering'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <SelectField
                value={catType}
                aria-label={isAr ? 'نوع العنصر' : 'Item type'}
                onChange={(e) => setCatType(e.target.value as CatalogItemType)}
              >
                {ITEM_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {CATALOG_TYPE_LABELS[t][lang]}
                  </option>
                ))}
              </SelectField>
              <TextInput
                type="text"
                required
                value={catTitleEn}
                onChange={(e) => setCatTitleEn(e.target.value)}
                placeholder="Title (English)"
              />
              <TextInput
                type="text"
                required
                value={catTitleAr}
                onChange={(e) => setCatTitleAr(e.target.value)}
                placeholder="العنوان (بالعربية)"
              />
              <TextInput
                type="number"
                min={0}
                mono
                value={catPrice}
                onChange={(e) => setCatPrice(e.target.value)}
                placeholder="Confirmed Price AED (optional)"
              />
              <TextInput
                type="text"
                value={catDest}
                onChange={(e) => setCatDest(e.target.value)}
                placeholder="Destination"
              />
              <TextInput
                type="text"
                value={catCountry}
                onChange={(e) => setCatCountry(e.target.value)}
                placeholder="Country"
              />
              <TextInput
                type="text"
                value={catDuration}
                onChange={(e) => setCatDuration(e.target.value)}
                placeholder="Duration (e.g. 5 Nights)"
              />
              <SelectField
                value={catImage}
                aria-label={isAr ? 'الصورة المختارة' : 'Selected image'}
                onChange={(e) => setCatImage(e.target.value)}
              >
                {media.length === 0 && (
                  <option value="">{isAr ? 'لا توجد وسائط متاحة' : 'No media assets available'}</option>
                )}
                {media.map((m) => (
                  <option key={m.id} value={m.url}>
                    {m.title}
                  </option>
                ))}
              </SelectField>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextInput
                type="text"
                value={catSummaryEn}
                onChange={(e) => setCatSummaryEn(e.target.value)}
                placeholder="Summary (English)"
              />
              <TextInput
                type="text"
                value={catSummaryAr}
                onChange={(e) => setCatSummaryAr(e.target.value)}
                placeholder="الملخص (بالعربية)"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-6 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={catPublished} onChange={(e) => setCatPublished(e.target.checked)} />
                  <span>{isAr ? 'منشور على الموقع' : 'Published on public site'}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={catFeatured} onChange={(e) => setCatFeatured(e.target.checked)} />
                  <span>{isAr ? 'عنصر مميز' : 'Featured'}</span>
                </label>
              </div>
              <Button type="submit" variant="primary" size="sm" disabled={busy}>
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'إضافة للكتالوج' : 'Save Catalog Item'}</span>
              </Button>
            </div>
          </form>

          <DataTable
            colSpan={6}
            isEmpty={catalog.length === 0}
            emptyMessage="No catalog offerings created yet. Add confirmed packages, hotels, vehicles, or offers above."
            headers={
              <tr>
                <th className="py-3 px-4 text-start font-medium">Type</th>
                <th className="py-3 px-4 text-start font-medium">Title</th>
                <th className="py-3 px-4 text-start font-medium">Destination</th>
                <th className="py-3 px-4 text-start font-medium">Price</th>
                <th className="py-3 px-4 text-start font-medium">State</th>
                <th className="py-3 px-4 text-end font-medium">Action</th>
              </tr>
            }
          >
            {catalog.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                <td className="py-3 px-4 text-xs">{CATALOG_TYPE_LABELS[item.itemType][lang]}</td>
                <td className="py-3 px-4 font-medium">{isAr ? item.titleAr : item.titleEn}</td>
                <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">{item.destination || '—'}</td>
                <td className="py-3 px-4 text-xs font-mono tabular-nums">
                  {typeof item.confirmedPrice === 'number'
                    ? formatCurrencyAed(item.confirmedPrice, lang, item.currency)
                    : 'On Request'}
                </td>
                <td className="py-3 px-4 text-xs">
                  <button
                    type="button"
                    onClick={async () => {
                      await saveCatalogItem({ ...item, published: !item.published }, item.id);
                      await onRefresh();
                    }}
                    className="hover:opacity-80"
                  >
                    <StatusBadge status={item.published ? 'published' : 'draft'} lang={lang} />
                  </button>
                </td>
                <td className="py-3 px-4 text-end">
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmTarget({
                        kind: 'catalog',
                        id: item.id,
                        label: isAr ? item.titleAr : item.titleEn,
                      })
                    }
                    aria-label="Delete item"
                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </DataTable>
        </div>
      );
    }

    if (section === 'services') {
      return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
          {services.map((svc) => (
            <div key={svc.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-slate-500">0{svc.displayOrder} · {svc.slug}</p>
                <h3 className="text-base font-semibold mt-0.5">
                  {svc.titleEn} / {svc.titleAr}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">{svc.summaryEn}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    await saveServiceCategory({ ...svc, confirmedByAdmin: !svc.confirmedByAdmin });
                    await onRefresh();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <StatusBadge status={svc.confirmedByAdmin ? 'confirmed_admin' : 'pending_admin'} lang={lang} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await saveServiceCategory({ ...svc, published: !svc.published });
                    await onRefresh();
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <StatusBadge status={svc.published ? 'published' : 'draft'} lang={lang} />
                </button>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (section === 'content') {
      const handleAddFaq = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!faqQEn.trim() || !faqQAr.trim()) return;
        setBusy(true);
        try {
          await saveFaqItem({
            category: faqCat,
            questionEn: faqQEn.trim(),
            questionAr: faqQAr.trim(),
            answerEn: faqAEn.trim(),
            answerAr: faqAAr.trim(),
            displayOrder: faqs.length + 1,
            published: true,
          });
          setFaqQEn('');
          setFaqQAr('');
          setFaqAEn('');
          setFaqAAr('');
          await onRefresh();
          setNotice(isAr ? 'تم حفظ السؤال الشائع.' : 'FAQ saved.');
        } finally {
          setBusy(false);
        }
      };

      return (
        <div className="space-y-6">
          <AlertBanner tone="success" message={notice} onDismiss={() => setNotice('')} />
          <form
            onSubmit={handleAddFaq}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold">Add Bilingual FAQ</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <TextInput
                type="text"
                value={faqCat}
                onChange={(e) => setFaqCat(e.target.value)}
                placeholder="Category (e.g. booking, visa)"
              />
              <TextInput
                type="text"
                required
                value={faqQEn}
                onChange={(e) => setFaqQEn(e.target.value)}
                placeholder="Question (English)"
              />
              <TextInput
                type="text"
                required
                value={faqQAr}
                onChange={(e) => setFaqQAr(e.target.value)}
                placeholder="السؤال (بالعربية)"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <TextareaField
                rows={2}
                required
                value={faqAEn}
                onChange={(e) => setFaqAEn(e.target.value)}
                placeholder="Answer (English)"
              />
              <TextareaField
                rows={2}
                required
                value={faqAAr}
                onChange={(e) => setFaqAAr(e.target.value)}
                placeholder="الإجابة (بالعربية)"
              />
            </div>
            <Button type="submit" variant="primary" size="sm" disabled={busy}>
              {isAr ? 'نشر السؤال' : 'Publish FAQ'}
            </Button>
          </form>

          {faqs.length === 0 ? (
            <EmptyState
              title={isAr ? 'لا توجد أسئلة شائعة بعد' : 'No FAQs published yet'}
              body={isAr ? 'أضف أول سؤال وإجابة ثنائية اللغة أعلاه.' : 'Publish your first bilingual FAQ entry using the form above.'}
            />
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
              {faqs.map((f) => (
                <div key={f.id} className="p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#527F83]">{f.category}</p>
                    <p className="text-sm font-semibold mt-0.5">{f.questionEn}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{f.answerEn}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmTarget({
                        kind: 'faq',
                        id: f.id,
                        label: f.questionEn,
                      })
                    }
                    aria-label="Delete FAQ"
                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (section === 'media') {
      const handleAddMedia = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!mediaTitle.trim() || !mediaUrl.trim()) return;
        setBusy(true);
        try {
          await saveMediaAsset({
            title: mediaTitle.trim(),
            category: mediaCategory,
            url: mediaUrl.trim(),
            altEn: mediaAltEn.trim() || mediaTitle.trim(),
            altAr: mediaAltAr.trim() || mediaTitle.trim(),
            mimeType: 'image/jpeg',
          });
          setMediaTitle('');
          setMediaUrl('');
          setMediaAltEn('');
          setMediaAltAr('');
          await onRefresh();
          setNotice(isAr ? 'تمت إضافة الوسائط بنجاح.' : 'Media asset saved.');
        } finally {
          setBusy(false);
        }
      };

      return (
        <div className="space-y-6">
          <AlertBanner tone="success" message={notice} onDismiss={() => setNotice('')} />
          <form
            onSubmit={handleAddMedia}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3"
          >
            <h2 className="text-base font-semibold">Register Media Asset</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <TextInput
                type="text"
                required
                value={mediaTitle}
                onChange={(e) => setMediaTitle(e.target.value)}
                placeholder="Asset title"
              />
              <TextInput
                type="text"
                value={mediaCategory}
                onChange={(e) => setMediaCategory(e.target.value)}
                placeholder="Category"
              />
              <TextInput
                type="text"
                required
                value={mediaUrl}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="/src/assets/images/... or https://..."
              />
              <TextInput
                type="text"
                value={mediaAltEn}
                onChange={(e) => setMediaAltEn(e.target.value)}
                placeholder="Alt text (English)"
              />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <TextInput
                type="text"
                containerClassName="flex-1"
                value={mediaAltAr}
                onChange={(e) => setMediaAltAr(e.target.value)}
                placeholder="النص البديل (بالعربية)"
              />
              <Button type="submit" variant="primary" size="sm" disabled={busy} className="h-11 shrink-0">
                {isAr ? 'حفظ الأصل' : 'Save Asset'}
              </Button>
            </div>
          </form>

          {media.length === 0 ? (
            <EmptyState
              title={isAr ? 'مكتبة الوسائط فارغة' : 'Media library is empty'}
              body={
                isAr
                  ? 'أضف مسار صورة أو رابط خارجي أعلاه لاستخدامه في الباقات.'
                  : 'Register an image asset above so it can be attached to catalog packages.'
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {media.map((asset) => (
                <div
                  key={asset.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
                >
                  <img src={asset.url} alt={asset.altEn} referrerPolicy="no-referrer" className="w-full h-40 object-cover" />
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{asset.title}</p>
                      <p className="text-xs text-slate-500 truncate">{asset.category}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmTarget({
                          kind: 'media',
                          id: asset.id,
                          label: asset.title,
                        })
                      }
                      aria-label="Delete asset"
                      className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (section === 'settings') {
      const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setNotice('');
        try {
          await saveBusinessSettings(draftSettings);
          await onRefresh();
          setNotice('Company profile & verification settings saved.');
        } finally {
          setBusy(false);
        }
      };

      return (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5"
        >
          <AlertBanner tone="success" message={notice} onDismiss={() => setNotice('')} />
          <h2 className="text-base font-semibold">Company Profile, Contacts & Verification Flags</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <FormField label="Company Name (English)" htmlFor="set-company-en">
              <TextInput
                id="set-company-en"
                type="text"
                value={draftSettings.companyNameEn}
                onChange={(e) => setDraftSettings({ ...draftSettings, companyNameEn: e.target.value })}
              />
            </FormField>
            <FormField label="Company Name (Arabic)" htmlFor="set-company-ar">
              <TextInput
                id="set-company-ar"
                type="text"
                value={draftSettings.companyNameAr}
                onChange={(e) => setDraftSettings({ ...draftSettings, companyNameAr: e.target.value })}
              />
            </FormField>
            <FormField label="Hero Headline (English)" htmlFor="set-hero-en">
              <TextInput
                id="set-hero-en"
                type="text"
                value={draftSettings.heroHeadlineEn}
                onChange={(e) => setDraftSettings({ ...draftSettings, heroHeadlineEn: e.target.value })}
              />
            </FormField>
            <FormField label="Hero Headline (Arabic)" htmlFor="set-hero-ar">
              <TextInput
                id="set-hero-ar"
                type="text"
                value={draftSettings.heroHeadlineAr}
                onChange={(e) => setDraftSettings({ ...draftSettings, heroHeadlineAr: e.target.value })}
              />
            </FormField>
            <FormField label="Primary Phone" htmlFor="set-phone">
              <TextInput
                id="set-phone"
                type="text"
                mono
                value={draftSettings.primaryPhone}
                onChange={(e) => setDraftSettings({ ...draftSettings, primaryPhone: e.target.value })}
              />
            </FormField>
            <FormField label="WhatsApp Business Number" htmlFor="set-wa">
              <TextInput
                id="set-wa"
                type="text"
                mono
                value={draftSettings.whatsappNumber}
                onChange={(e) => setDraftSettings({ ...draftSettings, whatsappNumber: e.target.value })}
              />
            </FormField>
            <FormField label="Email" htmlFor="set-email">
              <TextInput
                id="set-email"
                type="email"
                value={draftSettings.email}
                onChange={(e) => setDraftSettings({ ...draftSettings, email: e.target.value })}
              />
            </FormField>
            <FormField label="Sharjah Address (English)" htmlFor="set-address">
              <TextInput
                id="set-address"
                type="text"
                value={draftSettings.addressEn}
                onChange={(e) => setDraftSettings({ ...draftSettings, addressEn: e.target.value })}
              />
            </FormField>
          </div>

          <div className="flex flex-wrap gap-6 text-xs pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={draftSettings.phonesVerified}
                onChange={(e) => setDraftSettings({ ...draftSettings, phonesVerified: e.target.checked })}
              />
              <span>Phone numbers verified by Al Goroob management</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={draftSettings.arabicNameVerified}
                onChange={(e) => setDraftSettings({ ...draftSettings, arabicNameVerified: e.target.checked })}
              />
              <span>Arabic trade name confirmed</span>
            </label>
          </div>

          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? 'Saving...' : 'Save Company Settings'}
          </Button>
        </form>
      );
    }

    // Monorepo Export Section
    const activeFile = MONOREPO_FILES[selectedFileIndex] ?? MONOREPO_FILES[0];
    const handleDownloadZip = async () => {
      setZipDownloading(true);
      try {
        await downloadMonorepoZip();
      } finally {
        setZipDownloading(false);
      }
    };

    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Angular 22 + ASP.NET Core 10 + PostgreSQL Monorepo Export</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              Inspect and download the Nx monorepo source bundle (Angular SSR website, Angular admin dashboard, motion directives, ASP.NET Core 10 Clean Architecture API, EF Core PostgreSQL DbContext, Docker Compose, and CI).
            </p>
          </div>
          <Button variant="primary" onClick={handleDownloadZip} disabled={zipDownloading}>
            <Download className="w-4 h-4 text-[#C6A36A] dark:text-[#10243A]" />
            <span>{zipDownloading ? 'Packaging...' : 'Download Monorepo (.zip)'}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-[540px] overflow-y-auto scrollbar-thin divide-y divide-slate-100 dark:divide-slate-800">
            {MONOREPO_FILES.map((file, idx) => (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedFileIndex(idx)}
                className={`w-full text-start p-3 text-xs transition-colors flex items-start gap-2.5 ${
                  selectedFileIndex === idx
                    ? 'bg-[#10243A] text-white'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <FileCode2 className="w-4 h-4 shrink-0 mt-0.5 text-[#C6A36A]" />
                <div className="min-w-0">
                  <p className="font-mono truncate">{file.path}</p>
                  <p className={`text-[11px] mt-0.5 truncate ${selectedFileIndex === idx ? 'text-white/75' : 'text-slate-500'}`}>
                    {file.description}
                  </p>
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 bg-[#10243A] text-slate-100 rounded-xl border border-slate-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-3 text-xs font-mono">
              <span className="truncate">{activeFile.path}</span>
              <div className="flex items-center gap-3 shrink-0">
                <CopyButton value={activeFile.content} lang={lang} className="text-[#C6A36A]!" />
                <span className="text-[#C6A36A]">{activeFile.category}</span>
              </div>
            </div>
            <pre className="p-4 text-xs font-mono overflow-x-auto scrollbar-thin max-h-[490px] leading-relaxed">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {renderSection()}
      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={isAr ? 'تأكيد الحذف؟' : 'Confirm deletion?'}
        description={
          confirmTarget
            ? isAr
              ? `سيتم حذف "${confirmTarget.label}" بشكل دائم من قاعدة البيانات.`
              : `Permanently delete "${confirmTarget.label}" from the database. This action cannot be undone.`
            : ''
        }
        confirmLabel={isAr ? 'حذف' : 'Delete'}
        cancelLabel={isAr ? 'إلغاء' : 'Cancel'}
        busy={deleting}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
