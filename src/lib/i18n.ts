import type {
  BookingStatus,
  CatalogItemType,
  InquiryStatus,
  Language,
  ServiceSlug,
  StaffRole,
} from './types.ts';

export const STATUS_LABELS: Record<InquiryStatus, { en: string; ar: string }> = {
  new: { en: 'New', ar: 'جديد' },
  assigned: { en: 'Assigned', ar: 'تم التعيين' },
  contacted: { en: 'Contacted', ar: 'تم التواصل' },
  in_progress: { en: 'In Progress', ar: 'قيد التنفيذ' },
  waiting_for_customer: { en: 'Waiting for Customer', ar: 'بانتظار العميل' },
  quotation_sent: { en: 'Quotation Sent', ar: 'تم إرسال العرض' },
  confirmed: { en: 'Confirmed', ar: 'مؤكد' },
  cancelled: { en: 'Cancelled', ar: 'ملغي' },
  closed: { en: 'Closed', ar: 'مغلق' },
};

export const SERVICE_LABELS: Record<ServiceSlug, { en: string; ar: string }> = {
  flight: { en: 'Flight Tickets', ar: 'تذاكر الطيران' },
  hotel: { en: 'Hotel Booking', ar: 'حجوزات الفنادق' },
  holiday_package: { en: 'Holiday Packages', ar: 'الباقات السياحية' },
  visa: { en: 'Visa Services', ar: 'خدمات التأشيرات' },
  car_rental: { en: 'Car Rental', ar: 'تأجير السيارات' },
  cruise: { en: 'Cruises', ar: 'الرحلات البحرية' },
  travel_insurance: { en: 'Travel Insurance', ar: 'تأمين السفر' },
  general: { en: 'General Inquiry', ar: 'استفسار عام' },
};

export const CATALOG_TYPE_LABELS: Record<CatalogItemType, { en: string; ar: string }> = {
  package: { en: 'Holiday Package', ar: 'باقة سياحية' },
  hotel: { en: 'Hotel', ar: 'فندق' },
  destination: { en: 'Destination', ar: 'وجهة' },
  car: { en: 'Car Rental', ar: 'سيارة' },
  cruise: { en: 'Cruise', ar: 'رحلة بحرية' },
  visa: { en: 'Visa Service', ar: 'خدمة تأشيرة' },
  insurance: { en: 'Travel Insurance', ar: 'تأمين سفر' },
  offer: { en: 'Seasonal Offer', ar: 'عرض موسمي' },
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, { en: string; ar: string }> = {
  pending_confirmation: { en: 'Pending Confirmation', ar: 'بانتظار التأكيد' },
  confirmed: { en: 'Confirmed', ar: 'مؤكد' },
  cancelled: { en: 'Cancelled', ar: 'ملغي' },
};

export const ROLE_LABELS: Record<StaffRole, { en: string; ar: string }> = {
  super_admin: { en: 'Super Admin', ar: 'مدير أعلى' },
  administrator: { en: 'Administrator', ar: 'مدير النظام' },
  manager: { en: 'Manager', ar: 'مدير العمليات' },
  sales_agent: { en: 'Sales Agent', ar: 'مستشار مبيعات' },
  customer_support: { en: 'Customer Support', ar: 'دعم العملاء' },
  content_editor: { en: 'Content Editor', ar: 'محرر محتوى' },
};

export function formatCurrencyAed(amount: number, lang: Language, currency = 'AED'): string {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-AE' : 'en-AE', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTimestamp(value: unknown, lang: Language): string {
  if (!value) return '—';
  let date: Date | null = null;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const candidate = value as { toDate: () => Date };
    date = candidate.toDate();
  }
  if (!date || Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-AE' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export const COPY = {
  en: {
    nav: {
      home: 'Home',
      services: 'Services',
      packages: 'Packages',
      about: 'About',
      visas: 'Visa Services',
      process: 'How It Works',
      contact: 'Contact',
      requestTrip: 'Request a Trip',
      adminPortal: 'Admin Console',
      switchLang: 'العربية',
      darkMode: 'Dark Mode',
      lightMode: 'Light Mode',
    },
    hero: {
      locationTag: 'Sharjah, United Arab Emirates',
      exploreServices: 'Explore Services',
      requestTrip: 'Request a Trip',
      scrollCue: 'Scroll to explore',
    },
    inquiry: {
      heading: 'Submit a Travel Inquiry',
      subheading: 'Direct specialist coordination — receive a unique tracking reference immediately.',
      customerName: 'Full Name',
      email: 'Email Address',
      phone: 'Phone / WhatsApp',
      origin: 'Departure City',
      destination: 'Destination',
      travelDates: 'Preferred Travel Dates',
      travelers: 'Travelers',
      budget: 'Estimated Budget (Optional)',
      tripType: 'Trip Type',
      cabinClass: 'Cabin Class',
      visaType: 'Visa Category',
      visaDocument: 'Supporting Document (PDF/JPG/PNG, max 5MB metadata check)',
      message: 'Travel Preferences & Requirements',
      submit: 'Submit Travel Request',
      submitting: 'Submitting...',
      successTitle: 'Inquiry Received',
      successBody: 'Keep your reference number below to track progress or share it directly with our Sharjah desk on WhatsApp.',
      whatsappHandoff: 'Continue on WhatsApp',
      whatsappDisclaimer: 'Opens WhatsApp with a pre-filled summary; messages are delivered only after you tap Send in WhatsApp.',
      submitAnother: 'Submit Another Inquiry',
      validationFailed: 'Please check the highlighted fields and provide valid contact details.',
      duplicateBlocked: 'An identical inquiry was just submitted. Please use your reference number or wait a moment.',
    },
    servicesSection: {
      eyebrow: 'Core Travel Services',
      title: 'Eight dedicated channels built around human travel assistance',
      subtitle: 'Select any service below to review requirements, process steps, and submit a tailored request.',
      openService: 'Explore service',
      pendingBadge: 'Admin confirmation active',
    },
    storytelling: {
      eyebrow: 'Curated Experience',
      title: 'Thoughtful planning from Sharjah to global destinations',
      chapters: [
        {
          id: 'flights',
          title: 'Global Flight Coordination',
          body: 'One-way, round-trip, and multi-city itinerary requests checked manually across routing options before issuing quotations.',
        },
        {
          id: 'cruises',
          title: 'Ocean & Regional Cruises',
          body: 'Structured sailing inquiries covering departure ports, cabin categories, and family embarkation logistics.',
        },
        {
          id: 'packages',
          title: 'Inbound & Outbound Holidays',
          body: 'Tailored UAE welcomes and international family escapes designed around confirmed accommodation and transfers.',
        },
        {
          id: 'visa',
          title: 'Transparent Visa Guidance',
          body: 'Clear document checklists and milestone updates at every step without overstated approval promises.',
        },
      ],
    },
    gallery: {
      eyebrow: 'Destination Horizon',
      title: 'Selected landscapes and journeys we coordinate for travelers',
      subtitle: 'Scroll horizontally to inspect featured geographies.',
    },
    catalogSection: {
      eyebrow: 'Published Offerings',
      title: 'Admin-confirmed packages, stays, and seasonal offers',
      emptyTitle: 'New verified offerings are being curated',
      emptyBody: 'Al Goroob Tourism publishes holiday packages, hotels, vehicles, and offers here once confirmed by our administrators. Submit a custom inquiry above for immediate assistance.',
      requestQuote: 'Request Quotation',
      priceOnRequest: 'Quotation upon request',
    },
    processSection: {
      eyebrow: 'How Booking Works',
      title: 'Four clear stages from inquiry to confirmed itinerary',
      steps: [
        {
          step: '01',
          title: 'Submit Your Request',
          body: 'Choose a service category and share your preferred dates, travelers, and routing requirements.',
        },
        {
          step: '02',
          title: 'Specialist Review',
          body: 'An Al Goroob advisor in Sharjah is assigned to verify real availability and carrier or supplier terms.',
        },
        {
          step: '03',
          title: 'Written Quotation',
          body: 'Receive transparent AED pricing and itinerary options via email or WhatsApp before making any commitment.',
        },
        {
          step: '04',
          title: 'Confirmed Travel',
          body: 'Only after your approval does our desk convert the inquiry into a confirmed booking record.',
        },
      ],
    },
    lookup: {
      eyebrow: 'Track Reference',
      title: 'Check Your Inquiry Status',
      placeholder: 'Enter reference (e.g. AGT-20261212-AB12)',
      button: 'Check Status',
      notFound: 'No inquiry found with that reference number. Please verify the code and try again.',
      privacyNote: 'For your privacy, public tracking displays only service type and milestone status.',
    },
    faqSection: {
      eyebrow: 'Frequently Asked Questions',
      title: 'Clear answers before you travel',
    },
    footer: {
      ctaTitle: 'Ready to plan your next trip from Sharjah or abroad?',
      ctaSubtitle: 'Reach our travel specialists directly or submit your requirements online.',
      officeLabel: 'Sharjah Office',
      contactsLabel: 'Contact Channels',
      verificationNotice: 'Phone numbers marked for ongoing verification in agency settings.',
      servicesLabel: 'Services',
      socialLabel: 'Official Channels',
      copyright: 'Al Goroob Tourism LLC. Sharjah, United Arab Emirates.',
    },
    pages: {
      backHome: 'Back to Home',
      viewDetails: 'Service Page',
      quickPreview: 'Quick Preview',
      allServices: 'All Travel Services',
      serviceBenefitsTitle: 'What Our Sharjah Desk Coordinates',
      serviceChecklistTitle: 'Information Needed for Quotation',
      relatedServicesTitle: 'Explore Other Travel Channels',
      packagesEyebrow: 'Curated Travel Catalog',
      packagesTitle: 'Confirmed Holiday Packages, Hotels & Seasonal Offers',
      packagesSubtitle: 'Filter published offerings by category or request a custom itinerary built around your dates.',
      searchPlaceholder: 'Search destination, country, or title...',
      allCategories: 'All Offerings',
      aboutEyebrow: 'About Al Goroob Tourism',
      aboutTitle: 'Structured Travel Assistance Rooted in Sharjah',
      aboutStandardsTitle: 'Operating Principles',
      aboutStandards: [
        {
          title: 'Human Specialist Review',
          body: 'Every inquiry is handled by our Sharjah desk rather than automated guesswork or unverified price estimates.',
        },
        {
          title: 'Written AED Quotations',
          body: 'Confirmed rates, inclusions, and supplier conditions are shared clearly before any reservation is finalized.',
        },
        {
          title: 'Transparent Visa Guidance',
          body: 'We prepare checklists and track milestones honestly without making promises about embassy outcomes.',
        },
      ],
      contactEyebrow: 'Sharjah Office & Support',
      contactTitle: 'Connect With Al Goroob Tourism LLC',
      contactSubtitle: 'Visit our Sharjah office on University City Road or submit a direct inquiry below.',
      copyAction: 'Copy',
      copiedAction: 'Copied',
    },
  },
  ar: {
    nav: {
      home: 'الرئيسية',
      services: 'الخدمات',
      packages: 'الباقات السياحية',
      about: 'من نحن',
      visas: 'خدمات التأشيرات',
      process: 'آلية الحجز',
      contact: 'تواصل معنا',
      requestTrip: 'اطلب رحلتك',
      adminPortal: 'لوحة الإدارة',
      switchLang: 'English',
      darkMode: 'الوضع الداكن',
      lightMode: 'الوضع الفاتح',
    },
    hero: {
      locationTag: 'الشارقة، الإمارات العربية المتحدة',
      exploreServices: 'استكشف الخدمات',
      requestTrip: 'اطلب رحلتك',
      scrollCue: 'مرّر للاستكشاف',
    },
    inquiry: {
      heading: 'قدّم استفسار سفر',
      subheading: 'تنسيق مباشر مع مستشارينا — احصل فوراً على رقم مرجعي لمتابعة طلبك.',
      customerName: 'الاسم الكامل',
      email: 'البريد الإلكتروني',
      phone: 'رقم الهاتف / واتساب',
      origin: 'مدينة المغادرة',
      destination: 'الوجهة',
      travelDates: 'تواريخ السفر المفضلة',
      travelers: 'عدد المسافرين',
      budget: 'الميزانية التقديرية (اختياري)',
      tripType: 'نوع الرحلة',
      cabinClass: 'درجة السفر',
      visaType: 'نوع التأشيرة',
      visaDocument: 'مستند داعم (PDF/JPG/PNG بحد أقصى 5 ميجابايت)',
      message: 'تفضيلات السفر والمتطلبات الإضافية',
      submit: 'إرسال طلب السفر',
      submitting: 'جارٍ الإرسال...',
      successTitle: 'تم استلام الاستفسار',
      successBody: 'احتفظ بالرقم المرجعي أدناه لمتابعة حالة الطلب أو لمشاركته مباشرة مع فريقنا في الشارقة عبر واتساب.',
      whatsappHandoff: 'المتابعة عبر واتساب',
      whatsappDisclaimer: 'يفتح تطبيق واتساب مع ملخص جاهز؛ لا يتم إرسال الرسالة إلا بعد الضغط على إرسال داخل واتساب.',
      submitAnother: 'إرسال استفسار آخر',
      validationFailed: 'يرجى مراجعة الحقول المطلوبة وإدخال بيانات تواصل صحيحة.',
      duplicateBlocked: 'تم إرسال استفسار مطابق للتو. يرجى استخدام الرقم المرجعي أو الانتظار لحظة.',
    },
    servicesSection: {
      eyebrow: 'الخدمات الرئيسية',
      title: 'ثماني قنوات سفر متكاملة بدعم بشري متخصص',
      subtitle: 'اختر أي خدمة للاطلاع على المتطلبات وخطوات التنفيذ وتقديم طلب مخصص.',
      openService: 'استعراض الخدمة',
      pendingBadge: 'تأكيد الإدارة متاح',
    },
    storytelling: {
      eyebrow: 'تجربة سفر متقنة',
      title: 'تخطيط منظم من الشارقة إلى وجهات العالم',
      chapters: [
        {
          id: 'flights',
          title: 'تنسيق تذاكر الطيران العالمية',
          body: 'مراجعة يدوية لمسارات الذهاب والعودة والرحلات متعددة الوجهات قبل إصدار عروض الأسعار.',
        },
        {
          id: 'cruises',
          title: 'الرحلات البحرية الإقليمية والعالمية',
          body: 'استفسارات منظمة تشمل موانئ الإبحار وفئات المقصورات وترتيبات العائلات.',
        },
        {
          id: 'packages',
          title: 'الباقات السياحية الداخلية والخارجية',
          body: 'برامج ضيافة في الإمارات وعطلات دولية مصممة وفق الإقامة والتنقلات المؤكدة.',
        },
        {
          id: 'visa',
          title: 'إرشادات التأشيرات بشفافية',
          body: 'قوائم مستندات واضحة وتحديثات مراحل الطلب دون تقديم وعود غير حقيقية بالموافقة.',
        },
      ],
    },
    gallery: {
      eyebrow: 'آفاق الوجهات',
      title: 'وجهات مختارة ننسّق إليها رحلات المسافرين',
      subtitle: 'مرّر أفقياً لاستعراض الوجهات.',
    },
    catalogSection: {
      eyebrow: 'العروض المنشورة',
      title: 'الباقات والفنادق والعروض المعتمدة من الإدارة',
      emptyTitle: 'يتم تجهيز العروض المعتمدة حالياً',
      emptyBody: 'تنشر الغروب للسياحة الباقات والفنادق والسيارات والعروض هنا فور اعتمادها من قبل الإدارة. يمكنك تقديم استفسار مخصص أعلاه للمساعدة الفورية.',
      requestQuote: 'اطلب عرض سعر',
      priceOnRequest: 'السعر عند الطلب',
    },
    processSection: {
      eyebrow: 'آلية العمل',
      title: 'أربع خطوات واضحة من الاستفسار إلى الحجز المؤكد',
      steps: [
        {
          step: '01',
          title: 'إرسال الطلب',
          body: 'اختر الخدمة وشاركنا التواريخ وعدد المسافرين ومتطلبات رحلتك.',
        },
        {
          step: '02',
          title: 'مراجعة المستشار',
          body: 'يتولى مستشار سفر في الشارقة التحقق من التوفر الفعلي وشروط الموردين.',
        },
        {
          step: '03',
          title: 'عرض سعر مكتوب',
          body: 'تستلم تفاصيل الأسعار بالدرهم الإماراتي وخيارات البرنامج قبل أي التزام.',
        },
        {
          step: '04',
          title: 'تأكيد الحجز',
          body: 'بعد موافقتك فقط يتم تحويل الاستفسار إلى طلب حجز مؤكد.',
        },
      ],
    },
    lookup: {
      eyebrow: 'تتبع الطلب',
      title: 'تحقق من حالة استفسارك',
      placeholder: 'أدخل الرقم المرجعي (مثال: AGT-20261212-AB12)',
      button: 'فحص الحالة',
      notFound: 'لم يتم العثور على استفسار بهذا الرقم المرجعي. يرجى التأكد من الرمز والمحاولة مجدداً.',
      privacyNote: 'حمايةً لخصوصيتك، يعرض التتبع العام نوع الخدمة ومرحلة الطلب فقط.',
    },
    faqSection: {
      eyebrow: 'الأسئلة الشائعة',
      title: 'إجابات واضحة قبل سفرك',
    },
    footer: {
      ctaTitle: 'هل أنت مستعد لتخطيط رحلتك القادمة؟',
      ctaSubtitle: 'تواصل مباشرة مع فريقنا في الشارقة أو أرسل طلبك عبر الموقع.',
      officeLabel: 'مكتب الشارقة',
      contactsLabel: 'قنوات التواصل',
      verificationNotice: 'أرقام الهاتف قابلة للتحديث والتحقق من إعدادات الإدارة.',
      servicesLabel: 'الخدمات',
      socialLabel: 'القنوات الرسمية',
      copyright: 'الغروب للسياحة ذ.م.م. الشارقة، الإمارات العربية المتحدة.',
    },
    pages: {
      backHome: 'العودة للرئيسية',
      viewDetails: 'صفحة الخدمة',
      quickPreview: 'معاينة سريعة',
      allServices: 'جميع خدمات السفر',
      serviceBenefitsTitle: 'ما ينسّقه فريقنا في الشارقة',
      serviceChecklistTitle: 'المعلومات المطلوبة لإعداد عرض السعر',
      relatedServicesTitle: 'استكشف خدمات السفر الأخرى',
      packagesEyebrow: 'دليل العروض السياحية',
      packagesTitle: 'الباقات والفنادق والعروض الموسمية المعتمدة',
      packagesSubtitle: 'صفّ العروض المنشورة حسب الفئة أو اطلب برنامجاً مصمماً خصيصاً لتواريخ سفرك.',
      searchPlaceholder: 'ابحث باسم الوجهة أو الدولة أو العرض...',
      allCategories: 'جميع الفئات',
      aboutEyebrow: 'عن الغروب للسياحة',
      aboutTitle: 'تنظيم رحلات باحترافية وموثوقية من قلب الشارقة',
      aboutStandardsTitle: 'مبادئ العمل لدينا',
      aboutStandards: [
        {
          title: 'مراجعة من مستشارين مختصين',
          body: 'يتولى فريقنا في الشارقة مراجعة كل استفسار يدوياً والتحقق من الخيارات الفعلية دون أسعار تقديرية عشوائية.',
        },
        {
          title: 'عروض أسعار مكتوبة بالدرهم',
          body: 'تُعرض عليك الأسعار النهائية والمشمولات وشروط المورد بوضوح تام قبل تثبيت أي حجز.',
        },
        {
          title: 'شفافية تامة في التأشيرات',
          body: 'نجهز معك قائمة المستندات ونتابع مراحل الطلب بأمانة دون أي وعود غير حقيقية بنتائج السفارات.',
        },
      ],
      contactEyebrow: 'مكتب الشارقة والدعم المباشر',
      contactTitle: 'تواصل مع الغروب للسياحة ذ.م.م',
      contactSubtitle: 'تفضل بزيارة مكتبنا على طريق المدينة الجامعية في الشارقة أو أرسل استفسارك مباشرة أدناه.',
      copyAction: 'نسخ',
      copiedAction: 'تم النسخ',
    },
  },
} as const;
