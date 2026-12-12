import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  BarChart3,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Download,
  FileCode2,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Settings as SettingsIcon,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertBanner,
  Breadcrumb,
  Button,
  ConfirmDialog,
  DataTable,
  EmptyState,
  KpiCard,
  LanguageSwitch,
  PageTransition,
  SearchInput,
  SelectField,
  SkeletonBlock,
  SPRING_SNAPPY,
  StatusBadge,
  TextInput,
  ThemeSwitch,
} from '../ui/index.ts';
import {
  isBootstrapAdminUser,
  logOut,
  signInWithGoogle,
} from '../../lib/firebase.ts';
import {
  deleteStaffUser,
  fetchAdminDashboardBundle,
  getStaffProfile,
  initializeWorkspaceSeedData,
  saveCustomerRecord,
  saveStaffUser,
  updateBookingRecord,
  updateInquiryWorkflow,
} from '../../lib/firestoreService.ts';
import {
  BOOKING_STATUS_LABELS,
  formatCurrencyAed,
  formatTimestamp,
  ROLE_LABELS,
  SERVICE_LABELS,
  STATUS_LABELS,
} from '../../lib/i18n.ts';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_FAQS,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_SERVICE_CATEGORIES,
} from '../../lib/seedData.ts';
import { InquiryDetailDrawer } from './InquiryDetailDrawer.tsx';
import { AdminCatalogAndCms } from './AdminCatalogAndCms.tsx';
import type {
  AdminSection,
  AuditLog,
  Booking,
  BookingStatus,
  BusinessSettings,
  CatalogItem,
  Customer,
  FaqItem,
  Inquiry,
  InquiryStatus,
  Language,
  MediaAsset,
  ServiceCategory,
  ServiceSlug,
  StaffRole,
  StaffUser,
} from '../../lib/types.ts';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  lang: Language;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onToggleLang: () => void;
  onNavigatePublic: () => void;
}

function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function AdminDashboard({
  user,
  authReady,
  lang,
  darkMode,
  onToggleDarkMode,
  onToggleLang,
  onNavigatePublic,
}: AdminDashboardProps) {
  const isAr = lang === 'ar';

  const [checkingAccess, setCheckingAccess] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [staffProfile, setStaffProfile] = useState<StaffUser | null>(null);
  const [authError, setAuthError] = useState('');

  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [hasPersistedSettings, setHasPersistedSettings] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_BUSINESS_SETTINGS);
  const [services, setServices] = useState<ServiceCategory[]>(DEFAULT_SERVICE_CATEGORIES);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [media, setMedia] = useState<MediaAsset[]>(DEFAULT_MEDIA_ASSETS);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Inquiries filter state
  const [inqSearch, setInqSearch] = useState('');
  const [inqStatusFilter, setInqStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [inqServiceFilter, setInqServiceFilter] = useState<'all' | ServiceSlug>('all');
  const [selectedInquiryIds, setSelectedInquiryIds] = useState<string[]>([]);
  const [bulkStatus, setBulkStatus] = useState<InquiryStatus>('in_progress');
  const [activeInquiry, setActiveInquiry] = useState<Inquiry | null>(null);

  // Customer creation state
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custSearch, setCustSearch] = useState('');

  // Staff creation & removal confirmation state
  const [newStaffUid, setNewStaffUid] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<StaffRole>('sales_agent');
  const [staffToRemove, setStaffToRemove] = useState<StaffUser | null>(null);
  const [removingStaff, setRemovingStaff] = useState(false);

  const loadData = useCallback(async () => {
    setLoadingData(true);
    setLoadError('');
    try {
      const bundle = await fetchAdminDashboardBundle();
      setHasPersistedSettings(bundle.hasPersistedSettings);
      setSettings(bundle.settings);
      setServices(bundle.services);
      setCatalog(bundle.catalog);
      setFaqs(bundle.faqs);
      setMedia(bundle.media);
      setInquiries(bundle.inquiries);
      setBookings(bundle.bookings);
      setCustomers(bundle.customers);
      setStaff(bundle.staff);
      setAuditLogs(bundle.auditLogs);
    } catch {
      setLoadError(
        isAr
          ? 'تعذر تحميل بيانات لوحة الإدارة. تحقق من صلاحيات الحساب.'
          : 'Unable to load admin workspace data. Verify your account permissions.',
      );
    } finally {
      setLoadingData(false);
    }
  }, [isAr]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setHasAccess(false);
      setCheckingAccess(false);
      return;
    }

    let cancelled = false;
    async function verifyRole() {
      setCheckingAccess(true);
      try {
        if (isBootstrapAdminUser(user)) {
          if (!cancelled) {
            setHasAccess(true);
            setStaffProfile({
              uid: user!.uid,
              email: user!.email || '',
              displayName: user!.displayName || 'Super Admin',
              role: 'super_admin',
              active: true,
            });
          }
          return;
        }
        const profile = await getStaffProfile(user!.uid);
        if (!cancelled) {
          setStaffProfile(profile);
          setHasAccess(Boolean(profile && profile.active && user?.emailVerified));
        }
      } catch {
        if (!cancelled) setHasAccess(false);
      } finally {
        if (!cancelled) setCheckingAccess(false);
      }
    }
    verifyRole();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  useEffect(() => {
    if (hasAccess) {
      loadData();
    }
  }, [hasAccess, loadData]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Sign-in was cancelled or blocked. Please allow popups and try again.');
    }
  };

  const handleSeedWorkspace = async () => {
    setSeeding(true);
    try {
      await initializeWorkspaceSeedData();
      await loadData();
    } finally {
      setSeeding(false);
    }
  };

  const filteredInquiries = useMemo(() => {
    const q = inqSearch.trim().toLowerCase();
    return inquiries.filter((item) => {
      if (inqStatusFilter !== 'all' && item.status !== inqStatusFilter) return false;
      if (inqServiceFilter !== 'all' && item.serviceCategory !== inqServiceFilter) return false;
      if (!q) return true;
      return (
        item.referenceNumber.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.destination || '').toLowerCase().includes(q)
      );
    });
  }, [inquiries, inqSearch, inqStatusFilter, inqServiceFilter]);

  const kpis = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      totalInquiries: inquiries.length,
      newCount: inquiries.filter((i) => i.status === 'new').length,
      inProgressCount: inquiries.filter((i) =>
        ['assigned', 'contacted', 'in_progress', 'waiting_for_customer'].includes(i.status),
      ).length,
      quotationsSent: inquiries.filter((i) => i.status === 'quotation_sent').length,
      confirmedBookings: bookings.filter((b) => b.confirmationStatus === 'confirmed').length,
      activeCustomers: customers.length,
      followUpsDue: inquiries.filter((i) => i.nextFollowUpDate && i.nextFollowUpDate <= today).length,
    };
  }, [inquiries, bookings, customers]);

  const serviceBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const i of inquiries) {
      counts[i.serviceCategory] = (counts[i.serviceCategory] || 0) + 1;
    }
    return Object.entries(SERVICE_LABELS).map(([slug, label]) => ({
      slug: slug as ServiceSlug,
      label: label[lang],
      count: counts[slug] || 0,
    }));
  }, [inquiries, lang]);

  const handleBulkUpdate = async () => {
    if (selectedInquiryIds.length === 0) return;
    for (const id of selectedInquiryIds) {
      const target = inquiries.find((i) => i.id === id);
      if (target) {
        await updateInquiryWorkflow(target, { status: bulkStatus }, `Bulk update to ${bulkStatus}`);
      }
    }
    setSelectedInquiryIds([]);
    await loadData();
  };

  if (!authReady || checkingAccess) {
    return (
      <div className="min-h-screen bg-[#F7F4ED] dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="w-80 space-y-3">
          <SkeletonBlock className="h-6 w-2/3" />
          <SkeletonBlock className="h-32 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!user || !hasAccess) {
    return (
      <div className="min-h-screen bg-[#10243A] text-white flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white text-[#252B31] rounded-xl border border-slate-200 p-8 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#527F83]">Al Goroob Tourism LLC</p>
            <h1 className="text-2xl font-semibold text-[#10243A] mt-1">
              {isAr ? 'بوابة إدارة العمليات' : 'Admin Operations Console'}
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              {user
                ? `Signed in as ${user.email}, which is not yet provisioned in staff_users. Sign in with an authorized administrator account to manage inquiries and catalog.`
                : 'Sign in with your authorized Google account to access travel inquiries, quotations, bookings, catalog, and reports.'}
            </p>
          </div>

          <AlertBanner tone="error" message={authError} onDismiss={() => setAuthError('')} />

          <div className="flex flex-col gap-3">
            {!user ? (
              <Button variant="primary" className="w-full" onClick={handleSignIn}>
                Sign in with Google
              </Button>
            ) : (
              <Button variant="primary" className="w-full" onClick={() => logOut()}>
                Switch Account (Sign Out)
              </Button>
            )}
            <Button variant="outline" className="w-full text-[#10243A]!" onClick={onNavigatePublic}>
              Return to Public Website
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const navLinks: { id: AdminSection; labelEn: string; labelAr: string; icon: React.ReactNode }[] = [
    { id: 'overview', labelEn: 'Overview', labelAr: 'نظرة عامة', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'inquiries', labelEn: 'Inquiries', labelAr: 'الاستفسارات', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'bookings', labelEn: 'Bookings', labelAr: 'الحجوزات', icon: <CheckCircle2 className="w-4 h-4" /> },
    { id: 'customers', labelEn: 'Customers', labelAr: 'العملاء', icon: <Users className="w-4 h-4" /> },
    { id: 'catalog', labelEn: 'Catalog & Offers', labelAr: 'الكتالوج والعروض', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'services', labelEn: 'Services', labelAr: 'الخدمات', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'content', labelEn: 'Content & FAQs', labelAr: 'المحتوى والأسئلة', icon: <Globe className="w-4 h-4" /> },
    { id: 'media', labelEn: 'Media Library', labelAr: 'مكتبة الوسائط', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'reports', labelEn: 'Reports', labelAr: 'التقارير', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'team', labelEn: 'Users & Audit', labelAr: 'الفريق والسجل', icon: <Shield className="w-4 h-4" /> },
    { id: 'settings', labelEn: 'Settings', labelAr: 'الإعدادات', icon: <SettingsIcon className="w-4 h-4" /> },
    { id: 'export', labelEn: 'Angular & .NET Export', labelAr: 'تصدير الكود', icon: <FileCode2 className="w-4 h-4" /> },
  ];

  const activeNav = navLinks.find((n) => n.id === section);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800">
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
            <span className="font-semibold text-sm text-[#10243A] dark:text-white truncate">
              Al Goroob Admin
            </span>
          </div>
          <nav className="p-3 space-y-1">
            {navLinks.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? 'text-white dark:text-[#10243A]'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-active"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-[#10243A] dark:bg-[#C6A36A]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 shrink-0">{item.icon}</span>
                  <span className="relative z-10 truncate">{isAr ? item.labelAr : item.labelEn}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
          <div className="truncate font-medium">{staffProfile?.displayName}</div>
          <div className="truncate text-slate-500">
            {staffProfile ? ROLE_LABELS[staffProfile.role][lang] : ''}
          </div>
          <button
            type="button"
            onClick={onNavigatePublic}
            className="w-full flex items-center gap-2 py-2 text-[#527F83] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{isAr ? 'العودة للموقع العام' : 'Public Website'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="admin-mobile-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs lg:hidden flex"
            onClick={() => setSidebarOpen(false)}
          >
            <motion.aside
              key="admin-mobile-aside"
              initial={{ x: isAr ? 260 : -260 }}
              animate={{ x: 0 }}
              exit={{ x: isAr ? 260 : -260 }}
              transition={SPRING_SNAPPY}
              className="w-64 bg-white dark:bg-slate-900 h-full p-4 space-y-2 overflow-y-auto scrollbar-thin"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-sm">Al Goroob Admin</span>
                <button type="button" onClick={() => setSidebarOpen(false)} className="p-1.5" aria-label="Close admin menu">
                  <X className="w-5 h-5" />
                </button>
              </div>
              {navLinks.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                    section === item.id ? 'bg-[#10243A] dark:bg-[#C6A36A] text-white dark:text-[#10243A]' : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {item.icon}
                  <span>{isAr ? item.labelAr : item.labelEn}</span>
                </button>
              ))}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Breadcrumb
              className="text-slate-500 dark:text-slate-400"
              items={[
                { label: isAr ? 'الإدارة' : 'Admin', onClick: () => setSection('overview') },
                { label: activeNav ? (isAr ? activeNav.labelAr : activeNav.labelEn) : 'Overview' },
              ]}
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={loadData}
              aria-label="Refresh data"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            </button>
            <ThemeSwitch
              darkMode={darkMode}
              lang={lang}
              onToggle={onToggleDarkMode}
              showLabel
            />
            <LanguageSwitch lang={lang} onToggle={onToggleLang} compact />
            <button
              type="button"
              onClick={() => logOut()}
              className="inline-flex items-center gap-1.5 px-3 h-9 text-xs font-medium rounded-lg bg-[#10243A] dark:bg-[#C6A36A] text-white dark:text-[#10243A] hover:bg-[#163B55] dark:hover:bg-[#d5b57e] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? 'خروج' : 'Sign Out'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          <AlertBanner tone="error" message={loadError} onDismiss={() => setLoadError('')} />

          {!hasPersistedSettings && (
            <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-[#C6A36A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold">Initialize Agency Baseline Settings</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  Persist Al Goroob Tourism LLC default profile, 8 core service categories, process FAQs, and media library assets into Firestore. No fake packages, customers, or bookings are created.
                </p>
              </div>
              <Button variant="primary" size="sm" disabled={seeding} onClick={handleSeedWorkspace}>
                {seeding ? 'Initializing...' : 'Initialize Baseline Data'}
              </Button>
            </div>
          )}

          <PageTransition routeKey={section}>
          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {[
                  { label: isAr ? 'إجمالي الاستفسارات' : 'Total Inquiries', val: kpis.totalInquiries, target: 'inquiries' as AdminSection },
                  { label: isAr ? 'استفسارات جديدة' : 'New Inquiries', val: kpis.newCount, target: 'inquiries' as AdminSection },
                  { label: isAr ? 'قيد المعالجة' : 'In Progress', val: kpis.inProgressCount, target: 'inquiries' as AdminSection },
                  { label: isAr ? 'عروض أسعار مرسلة' : 'Quotations Sent', val: kpis.quotationsSent, target: 'inquiries' as AdminSection },
                  { label: isAr ? 'حجوزات مؤكدة' : 'Confirmed Bookings', val: kpis.confirmedBookings, target: 'bookings' as AdminSection },
                  { label: isAr ? 'متابعات مستحقة' : 'Follow-ups Due', val: kpis.followUpsDue, target: 'inquiries' as AdminSection },
                ].map((kpi) => (
                  <KpiCard
                    key={kpi.label}
                    label={kpi.label}
                    value={kpi.val}
                    onClick={() => setSection(kpi.target)}
                  />
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                  <h2 className="text-sm font-semibold">Service Category Distribution</h2>
                  <div className="space-y-3">
                    {serviceBreakdown.map((row) => {
                      const pct = kpis.totalInquiries > 0 ? Math.round((row.count / kpis.totalInquiries) * 100) : 0;
                      return (
                        <div key={row.slug} className="space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span>{row.label}</span>
                            <span className="font-mono tabular-nums text-slate-500">
                              {row.count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: pct / 100 }}
                              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                              style={{ transformOrigin: isAr ? 'right' : 'left' }}
                              className="h-full w-full bg-[#10243A] dark:bg-[#C6A36A]"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold">Recent Travel Inquiries</h2>
                    <button
                      type="button"
                      onClick={() => setSection('inquiries')}
                      className="text-xs text-[#527F83] hover:underline"
                    >
                      View all
                    </button>
                  </div>
                  {inquiries.length === 0 ? (
                    <EmptyState
                      title={isAr ? 'لا توجد استفسارات بعد' : 'No inquiries submitted yet'}
                      body={
                        isAr
                          ? 'ستظهر طلبات السفر المرسلة من الموقع العام هنا فوراً لمتابعتها وتخصيصها.'
                          : 'Travel requests submitted from the public website appear here immediately for assignment and quotation.'
                      }
                    />
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-slate-800">
                      {inquiries.slice(0, 6).map((inq) => (
                        <button
                          key={inq.id}
                          type="button"
                          onClick={() => setActiveInquiry(inq)}
                          className="w-full py-3 flex items-center justify-between gap-4 text-start hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-mono text-[#527F83] tabular-nums">{inq.referenceNumber}</div>
                            <div className="text-sm font-medium truncate">{inq.customerName}</div>
                          </div>
                          <div className="text-end text-xs flex flex-col items-end gap-1 shrink-0">
                            <StatusBadge status={inq.status} lang={lang} />
                            <div className="text-slate-500">{SERVICE_LABELS[inq.serviceCategory]?.[lang]}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* INQUIRIES CRM */}
          {section === 'inquiries' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
                  <SearchInput
                    value={inqSearch}
                    onChange={setInqSearch}
                    placeholder={
                      isAr
                        ? 'ابحث بالمرجع، العميل، البريد، الوجهة...'
                        : 'Search reference, customer, email, destination...'
                    }
                    className="w-full sm:flex-1 sm:min-w-[220px]"
                  />
                  <SelectField
                    controlSize="sm"
                    containerClassName="w-full sm:w-44"
                    aria-label={isAr ? 'تصفية حسب الحالة' : 'Filter by status'}
                    value={inqStatusFilter}
                    onChange={(e) => setInqStatusFilter(e.target.value as 'all' | InquiryStatus)}
                  >
                    <option value="all">{isAr ? 'جميع الحالات' : 'All Statuses'}</option>
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v[lang]}
                      </option>
                    ))}
                  </SelectField>
                  <SelectField
                    controlSize="sm"
                    containerClassName="w-full sm:w-48"
                    aria-label={isAr ? 'تصفية حسب الخدمة' : 'Filter by service'}
                    value={inqServiceFilter}
                    onChange={(e) => setInqServiceFilter(e.target.value as 'all' | ServiceSlug)}
                  >
                    <option value="all">{isAr ? 'جميع الخدمات' : 'All Services'}</option>
                    {Object.entries(SERVICE_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v[lang]}
                      </option>
                    ))}
                  </SelectField>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {selectedInquiryIds.length > 0 && (
                    <>
                      <SelectField
                        controlSize="sm"
                        containerClassName="w-40"
                        aria-label={isAr ? 'تحديث جماعي للحالة' : 'Bulk status update'}
                        value={bulkStatus}
                        onChange={(e) => setBulkStatus(e.target.value as InquiryStatus)}
                      >
                        {Object.entries(STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v[lang]}
                          </option>
                        ))}
                      </SelectField>
                      <Button variant="gold" size="sm" onClick={handleBulkUpdate}>
                        {isAr ? `تطبيق (${selectedInquiryIds.length})` : `Apply (${selectedInquiryIds.length})`}
                      </Button>
                    </>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      downloadCsv(
                        'algoroob-inquiries.csv',
                        ['Reference', 'Customer', 'Email', 'Phone', 'Service', 'Destination', 'Status', 'Assignee'],
                        filteredInquiries.map((i) => [
                          i.referenceNumber,
                          i.customerName,
                          i.email,
                          `${i.countryCode || ''}${i.phone}`,
                          i.serviceCategory,
                          i.destination || '',
                          i.status,
                          i.assignedToName || '',
                        ]),
                      )
                    }
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
                  </Button>
                </div>
              </div>

              <DataTable
                colSpan={8}
                loading={loadingData}
                isEmpty={filteredInquiries.length === 0}
                emptyMessage={isAr ? 'لا توجد استفسارات مطابقة.' : 'No matching inquiries found.'}
                headers={
                  <tr>
                    <th className="py-3 px-3 w-8"></th>
                    <th className="py-3 px-3 text-start font-medium">Reference</th>
                    <th className="py-3 px-3 text-start font-medium">Customer</th>
                    <th className="py-3 px-3 text-start font-medium">Service</th>
                    <th className="py-3 px-3 text-start font-medium">Destination</th>
                    <th className="py-3 px-3 text-start font-medium">Status</th>
                    <th className="py-3 px-3 text-start font-medium">Assignee</th>
                    <th className="py-3 px-3 text-end font-medium">Created</th>
                  </tr>
                }
              >
                {filteredInquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    className="h-11 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                    onClick={() => setActiveInquiry(inq)}
                  >
                    <td className="px-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedInquiryIds.includes(inq.id)}
                        onChange={(e) =>
                          setSelectedInquiryIds((prev) =>
                            e.target.checked ? [...prev, inq.id] : prev.filter((x) => x !== inq.id),
                          )
                        }
                      />
                    </td>
                    <td className="px-3 font-mono font-semibold text-[#10243A] dark:text-[#C6A36A] tabular-nums">
                      {inq.referenceNumber}
                    </td>
                    <td className="px-3 font-medium">{inq.customerName}</td>
                    <td className="px-3">{SERVICE_LABELS[inq.serviceCategory]?.[lang]}</td>
                    <td className="px-3 text-slate-600 dark:text-slate-300">{inq.destination || '—'}</td>
                    <td className="px-3">
                      <StatusBadge status={inq.status} lang={lang} />
                    </td>
                    <td className="px-3 text-slate-500">{inq.assignedToName || 'Unassigned'}</td>
                    <td className="px-3 text-end font-mono tabular-nums text-slate-500">
                      {formatTimestamp(inq.createdAt, lang)}
                    </td>
                  </tr>
                ))}
              </DataTable>
            </div>
          )}

          {/* BOOKINGS */}
          {section === 'bookings' && (
            <DataTable
              colSpan={6}
              loading={loadingData}
              isEmpty={bookings.length === 0}
              emptyMessage="No booking requests created yet. Open any inquiry and convert it after quotation approval."
              headers={
                <tr>
                  <th className="py-3 px-4 text-start font-medium">Booking ID</th>
                  <th className="py-3 px-4 text-start font-medium">Inquiry Ref</th>
                  <th className="py-3 px-4 text-start font-medium">Customer</th>
                  <th className="py-3 px-4 text-start font-medium">Supplier</th>
                  <th className="py-3 px-4 text-start font-medium">Amount</th>
                  <th className="py-3 px-4 text-start font-medium">Confirmation Status</th>
                </tr>
              }
            >
              {bookings.map((bk) => (
                <tr key={bk.id} className="h-12 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-4 font-mono font-semibold tabular-nums">{bk.id}</td>
                  <td className="px-4 font-mono tabular-nums">{bk.referenceNumber}</td>
                  <td className="px-4 font-medium">{bk.customerName}</td>
                  <td className="px-4 text-slate-600 dark:text-slate-300">{bk.supplierInfo || '—'}</td>
                  <td className="px-4 font-mono tabular-nums">
                    {bk.quotationAmount ? formatCurrencyAed(bk.quotationAmount, lang, bk.currency || 'AED') : '—'}
                  </td>
                  <td className="px-4">
                    <div className="flex items-center gap-3">
                      <StatusBadge status={bk.confirmationStatus} lang={lang} />
                      <SelectField
                        controlSize="sm"
                        containerClassName="w-40 shrink-0"
                        value={bk.confirmationStatus}
                        aria-label={`Confirmation status for ${bk.referenceNumber}`}
                        onChange={async (e) => {
                          await updateBookingRecord(bk.id, {
                            confirmationStatus: e.target.value as BookingStatus,
                          });
                          await loadData();
                        }}
                      >
                        {Object.entries(BOOKING_STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v[lang]}
                          </option>
                        ))}
                      </SelectField>
                    </div>
                  </td>
                </tr>
              ))}
            </DataTable>
          )}

          {/* CUSTOMERS */}
          {section === 'customers' && (
            <div className="space-y-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!custName.trim() || !custEmail.trim() || !custPhone.trim()) return;
                  await saveCustomerRecord({
                    fullName: custName.trim(),
                    email: custEmail.trim(),
                    phone: custPhone.trim(),
                    countryCode: '+971',
                    preferredLanguage: lang,
                    notes: '',
                  });
                  setCustName('');
                  setCustEmail('');
                  setCustPhone('');
                  await loadData();
                }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center"
              >
                <TextInput
                  controlSize="sm"
                  type="text"
                  required
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder={isAr ? 'الاسم الكامل للعميل' : 'Customer full name'}
                />
                <TextInput
                  controlSize="sm"
                  type="email"
                  required
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  placeholder={isAr ? 'البريد الإلكتروني' : 'Email address'}
                />
                <TextInput
                  controlSize="sm"
                  type="tel"
                  mono
                  required
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  placeholder={isAr ? 'رقم الهاتف' : 'Phone number'}
                />
                <Button type="submit" variant="primary" size="sm" className="w-full">
                  {isAr ? 'إضافة عميل' : 'Add Customer'}
                </Button>
              </form>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SearchInput
                    value={custSearch}
                    onChange={setCustSearch}
                    placeholder={isAr ? 'تصفية العملاء...' : 'Filter customers...'}
                    className="w-full sm:w-64"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      downloadCsv(
                        'algoroob-customers.csv',
                        ['Name', 'Email', 'Phone', 'Language'],
                        customers.map((c) => [c.fullName, c.email, c.phone, c.preferredLanguage]),
                      )
                    }
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
                  </Button>
                </div>

                <DataTable
                  colSpan={4}
                  loading={loadingData}
                  isEmpty={customers.length === 0}
                  emptyMessage="No customer profiles saved yet."
                  className="border-0 rounded-none"
                  headers={
                    <tr>
                      <th className="py-2.5 px-3 text-start font-medium">Name</th>
                      <th className="py-2.5 px-3 text-start font-medium">Email</th>
                      <th className="py-2.5 px-3 text-start font-medium">Phone</th>
                      <th className="py-2.5 px-3 text-start font-medium">Language</th>
                    </tr>
                  }
                >
                  {customers
                    .filter((c) =>
                      !custSearch.trim()
                        ? true
                        : c.fullName.toLowerCase().includes(custSearch.toLowerCase()) ||
                          c.email.toLowerCase().includes(custSearch.toLowerCase()),
                    )
                    .map((c) => (
                      <tr key={c.id} className="h-10">
                        <td className="px-3 font-medium">{c.fullName}</td>
                        <td className="px-3">{c.email}</td>
                        <td className="px-3 font-mono tabular-nums">{c.phone}</td>
                        <td className="px-3 uppercase">{c.preferredLanguage}</td>
                      </tr>
                    ))}
                </DataTable>
              </div>
            </div>
          )}

          {/* REPORTS */}
          {section === 'reports' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold">Operational Metrics & Documented Calculations</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Computed strictly from persisted inquiries and bookings. Conversion Rate = Confirmed Bookings / Total Inquiries.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    downloadCsv(
                      'algoroob-service-report.csv',
                      ['Service', 'InquiryCount'],
                      serviceBreakdown.map((s) => [s.label, s.count]),
                    )
                  }
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Report CSV</span>
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <KpiCard
                  label="Quotation Rate (quotationsSent / totalInquiries)"
                  value={kpis.totalInquiries > 0 ? Math.round((kpis.quotationsSent / kpis.totalInquiries) * 100) : 0}
                  suffix="%"
                />
                <KpiCard
                  label="Booking Conversion (confirmedBookings / totalInquiries)"
                  value={kpis.totalInquiries > 0 ? Math.round((kpis.confirmedBookings / kpis.totalInquiries) * 100) : 0}
                  suffix="%"
                />
                <KpiCard
                  label="Assigned Coverage (inquiries with assignee)"
                  value={
                    kpis.totalInquiries > 0
                      ? Math.round(
                          (inquiries.filter((i) => Boolean(i.assignedToUid)).length / kpis.totalInquiries) * 100,
                        )
                      : 0
                  }
                  suffix="%"
                />
              </div>
            </div>
          )}

          {/* TEAM & AUDIT */}
          {section === 'team' && (
            <div className="space-y-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newStaffUid.trim() || !newStaffEmail.trim() || !newStaffName.trim()) return;
                  await saveStaffUser(
                    {
                      uid: newStaffUid.trim(),
                      email: newStaffEmail.trim(),
                      displayName: newStaffName.trim(),
                      role: newStaffRole,
                      active: true,
                    },
                    true,
                  );
                  setNewStaffUid('');
                  setNewStaffEmail('');
                  setNewStaffName('');
                  await loadData();
                }}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center"
              >
                <TextInput
                  controlSize="sm"
                  type="text"
                  mono
                  required
                  value={newStaffUid}
                  onChange={(e) => setNewStaffUid(e.target.value)}
                  placeholder="Firebase Auth UID"
                />
                <TextInput
                  controlSize="sm"
                  type="text"
                  required
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder={isAr ? 'اسم الموظف' : 'Staff Name'}
                />
                <TextInput
                  controlSize="sm"
                  type="email"
                  required
                  value={newStaffEmail}
                  onChange={(e) => setNewStaffEmail(e.target.value)}
                  placeholder={isAr ? 'البريد الموثق' : 'Verified Email'}
                />
                <SelectField
                  controlSize="sm"
                  value={newStaffRole}
                  onChange={(e) => setNewStaffRole(e.target.value as StaffRole)}
                >
                  {Object.entries(ROLE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v[lang]}
                    </option>
                  ))}
                </SelectField>
                <Button type="submit" variant="primary" size="sm" className="w-full">
                  {isAr ? 'تعيين الموظف' : 'Provision Staff'}
                </Button>
              </form>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                  <h3 className="text-sm font-semibold">{isAr ? 'دليل الفريق' : 'Staff Directory'}</h3>
                  {staff.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      {isAr ? 'المشرف العام الأساسي نشط فقط.' : 'Only bootstrap Super Admin active.'}
                    </p>
                  ) : (
                    <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                      {staff.map((m) => (
                        <li key={m.uid} className="py-2.5 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-medium truncate">{m.displayName}</p>
                            <p className="text-slate-500 truncate">
                              {m.email} · {ROLE_LABELS[m.role][lang]}
                            </p>
                          </div>
                          {m.uid !== user.uid && (
                            <button
                              type="button"
                              onClick={() => setStaffToRemove(m)}
                              className="text-red-600 hover:underline font-medium shrink-0"
                            >
                              {isAr ? 'إزالة' : 'Remove'}
                            </button>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
                  <h3 className="text-sm font-semibold">Immutable Audit Trail</h3>
                  <ul className="divide-y divide-slate-200 dark:divide-slate-800 text-xs max-h-72 overflow-y-auto scrollbar-thin">
                    {auditLogs.map((log) => (
                      <li key={log.id} className="py-2">
                        <div className="flex justify-between text-slate-500 font-mono tabular-nums">
                          <span>{log.action}</span>
                          <span>{formatTimestamp(log.createdAt, lang)}</span>
                        </div>
                        <p className="mt-0.5">{log.summary}</p>
                      </li>
                    ))}
                    {auditLogs.length === 0 && <li className="py-4 text-slate-500">No audit events recorded yet.</li>}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* CATALOG / SERVICES / CONTENT / MEDIA / SETTINGS / EXPORT */}
          {(section === 'catalog' ||
            section === 'services' ||
            section === 'content' ||
            section === 'media' ||
            section === 'settings' ||
            section === 'export') && (
            <AdminCatalogAndCms
              section={section}
              lang={lang}
              settings={settings}
              services={services}
              catalog={catalog}
              faqs={faqs}
              media={media}
              onRefresh={loadData}
            />
          )}
          </PageTransition>
        </main>
      </div>

      <InquiryDetailDrawer
        inquiry={activeInquiry}
        lang={lang}
        staff={staff}
        whatsappNumber={settings.whatsappNumber}
        onClose={() => setActiveInquiry(null)}
        onUpdated={loadData}
      />

      <ConfirmDialog
        open={Boolean(staffToRemove)}
        title={isAr ? 'إزالة عضو الفريق؟' : 'Remove staff account?'}
        description={
          staffToRemove
            ? isAr
              ? `سيتم سحب صلاحيات لوحة الإدارة من ${staffToRemove.displayName} (${staffToRemove.email}).`
              : `Revoke admin console access for ${staffToRemove.displayName} (${staffToRemove.email}).`
            : ''
        }
        confirmLabel={isAr ? 'نعم، إزالة' : 'Remove Access'}
        cancelLabel={isAr ? 'إلغاء' : 'Cancel'}
        busy={removingStaff}
        onCancel={() => setStaffToRemove(null)}
        onConfirm={async () => {
          if (!staffToRemove) return;
          setRemovingStaff(true);
          try {
            await deleteStaffUser(staffToRemove.uid);
            setStaffToRemove(null);
            await loadData();
          } finally {
            setRemovingStaff(false);
          }
        }}
      />
    </div>
  );
}
