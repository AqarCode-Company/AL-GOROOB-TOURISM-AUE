import type { InquiryStatus, Language } from './types.ts';

export type VisaCategoryTrack = 'tourist' | 'residency';

export type VisaOptionId =
  | 'tourist_30_single'
  | 'tourist_30_multi'
  | 'tourist_60_single'
  | 'tourist_60_multi'
  | 'transit_96'
  | 'tourist_5yr'
  | 'residency_employment'
  | 'residency_family'
  | 'residency_remote'
  | 'residency_golden'
  | 'residency_green';

export type PassportRegionId =
  | 'gcc_national'
  | 'visa_on_arrival'
  | 'gcc_resident'
  | 'preapproved_visa';

export type ApplyingLocation = 'outside_uae' | 'inside_uae';

export interface VisaOptionMeta {
  id: VisaOptionId;
  track: VisaCategoryTrack;
  labelEn: string;
  labelAr: string;
  inquiryVisaTypeEn: string;
  stayValidityEn: string;
  stayValidityAr: string;
  processingOutsideEn: string;
  processingOutsideAr: string;
  processingInsideEn: string;
  processingInsideAr: string;
  docsEn: { text: string; required: boolean }[];
  docsAr: { text: string; required: boolean }[];
}

export const VISA_OPTIONS: VisaOptionMeta[] = [
  {
    id: 'tourist_30_single',
    track: 'tourist',
    labelEn: '30-Day Single Entry Tourist Visa',
    labelAr: 'تأشيرة سياحية 30 يوماً (دخول مفرد)',
    inquiryVisaTypeEn: '30-Day Single Entry UAE Tourist Visa',
    stayValidityEn: '30 days stay · Single entry',
    stayValidityAr: 'إقامة 30 يوماً · دخول مرة واحدة',
    processingOutsideEn: '24 – 72 Hours',
    processingOutsideAr: '24 – 72 ساعة',
    processingInsideEn: '2 – 4 Working Days',
    processingInsideAr: '2 – 4 أيام عمل',
    docsEn: [
      { text: 'Clear color passport copy (minimum 6 months validity)', required: true },
      { text: 'Recent white-background passport photograph', required: true },
      { text: 'Confirmed return flight & hotel reservation / host Emirates ID', required: true },
      { text: 'National ID or residence card (for select nationalities)', required: false },
    ],
    docsAr: [
      { text: 'صورة ملونة واضحة لجواز السفر (صلاحية لا تقل عن 6 أشهر)', required: true },
      { text: 'صورة شخصية حديثة بخلفية بيضاء', required: true },
      { text: 'حجز طيران ذهاب وعودة وحجز فندقي أو هوية المستضيف في الإمارات', required: true },
      { text: 'بطاقة الهوية الوطنية أو الإقامة (لبعض الجنسيات)', required: false },
    ],
  },
  {
    id: 'tourist_30_multi',
    track: 'tourist',
    labelEn: '30-Day Multiple Entry Tourist Visa',
    labelAr: 'تأشيرة سياحية 30 يوماً (دخول متعدد)',
    inquiryVisaTypeEn: '30-Day Multiple Entry UAE Tourist Visa',
    stayValidityEn: '30 days total · Multiple entries',
    stayValidityAr: 'إقامة 30 يوماً · دخول متعدد',
    processingOutsideEn: '24 – 72 Hours',
    processingOutsideAr: '24 – 72 ساعة',
    processingInsideEn: '2 – 4 Working Days',
    processingInsideAr: '2 – 4 أيام عمل',
    docsEn: [
      { text: 'Clear color passport copy (minimum 6 months validity)', required: true },
      { text: 'Recent white-background passport photograph', required: true },
      { text: 'Flight & regional cruise / multi-stop itinerary confirmation', required: true },
      { text: 'Previous UAE entry stamp copy (if applicable)', required: false },
    ],
    docsAr: [
      { text: 'صورة ملونة واضحة لجواز السفر (صلاحية لا تقل عن 6 أشهر)', required: true },
      { text: 'صورة شخصية حديثة بخلفية بيضاء', required: true },
      { text: 'تأكيد مسار الطيران أو الرحلة البحرية متعددة المحطات', required: true },
      { text: 'نسخة من أختام الدخول السابقة للإمارات (إن وجدت)', required: false },
    ],
  },
  {
    id: 'tourist_60_single',
    track: 'tourist',
    labelEn: '60-Day Single Entry Tourist Visa',
    labelAr: 'تأشيرة سياحية 60 يوماً (دخول مفرد)',
    inquiryVisaTypeEn: '60-Day Single Entry UAE Tourist Visa',
    stayValidityEn: '60 days stay · Single entry',
    stayValidityAr: 'إقامة 60 يوماً · دخول مرة واحدة',
    processingOutsideEn: '2 – 3 Working Days',
    processingOutsideAr: '2 – 3 أيام عمل',
    processingInsideEn: '3 – 5 Working Days',
    processingInsideAr: '3 – 5 أيام عمل',
    docsEn: [
      { text: 'Clear color passport copy (minimum 6 months validity)', required: true },
      { text: 'Recent white-background passport photograph', required: true },
      { text: 'Round-trip flight & accommodation details', required: true },
      { text: 'Current UAE visa cancellation / entry copy (if inside UAE)', required: false },
    ],
    docsAr: [
      { text: 'صورة ملونة واضحة لجواز السفر (صلاحية لا تقل عن 6 أشهر)', required: true },
      { text: 'صورة شخصية حديثة بخلفية بيضاء', required: true },
      { text: 'تفاصيل تذكرة الذهاب والعودة ومقر الإقامة', required: true },
      { text: 'نسخة التأشيرة الحالية أو الإلغاء (في حال التقديم من داخل الدولة)', required: false },
    ],
  },
  {
    id: 'tourist_60_multi',
    track: 'tourist',
    labelEn: '60-Day Multiple Entry Tourist Visa',
    labelAr: 'تأشيرة سياحية 60 يوماً (دخول متعدد)',
    inquiryVisaTypeEn: '60-Day Multiple Entry UAE Tourist Visa',
    stayValidityEn: '60 days stay · Multiple entries',
    stayValidityAr: 'إقامة 60 يوماً · دخول متعدد',
    processingOutsideEn: '2 – 4 Working Days',
    processingOutsideAr: '2 – 4 أيام عمل',
    processingInsideEn: '3 – 5 Working Days',
    processingInsideAr: '3 – 5 أيام عمل',
    docsEn: [
      { text: 'Clear color passport copy (minimum 6 months validity)', required: true },
      { text: 'Recent white-background passport photograph', required: true },
      { text: 'Flight & regional travel itinerary summary', required: true },
      { text: 'Health insurance coverage valid during UAE stay', required: true },
    ],
    docsAr: [
      { text: 'صورة ملونة واضحة لجواز السفر (صلاحية لا تقل عن 6 أشهر)', required: true },
      { text: 'صورة شخصية حديثة بخلفية بيضاء', required: true },
      { text: 'ملخص مسار الطيران والرحلات الإقليمية', required: true },
      { text: 'تغطية تأمين صحي سارية طوال فترة الإقامة', required: true },
    ],
  },
  {
    id: 'transit_96',
    track: 'tourist',
    labelEn: '48h / 96h UAE Transit Stopover Visa',
    labelAr: 'تأشيرة ترانزيت 48 / 96 ساعة',
    inquiryVisaTypeEn: 'UAE Transit Stopover Visa (48h / 96h)',
    stayValidityEn: '48 or 96 hours · Non-extendable',
    stayValidityAr: '48 أو 96 ساعة · غير قابلة للتمديد',
    processingOutsideEn: '24 – 48 Hours',
    processingOutsideAr: '24 – 48 ساعة',
    processingInsideEn: 'Pre-arrival only',
    processingInsideAr: 'قبل الوصول فقط',
    docsEn: [
      { text: 'Passport copy valid at least 6 months (3+ months for 48h)', required: true },
      { text: 'Confirmed onward flight ticket within 48h or 96h window', required: true },
      { text: 'White-background photograph & confirmed UAE hotel booking', required: true },
    ],
    docsAr: [
      { text: 'صورة جواز سفر ساري لمدة 6 أشهر على الأقل', required: true },
      { text: 'تذكرة سفر مؤكدة لوجهة ثالثة خلال 48 أو 96 ساعة', required: true },
      { text: 'صورة شخصية بخلفية بيضاء وحجز فندقي مؤكد في الإمارات', required: true },
    ],
  },
  {
    id: 'tourist_5yr',
    track: 'tourist',
    labelEn: '5-Year Multiple Entry UAE Tourist Visa',
    labelAr: 'تأشيرة سياحية متعددة الدخول لمدة 5 سنوات',
    inquiryVisaTypeEn: '5-Year Multiple Entry UAE Tourist Visa',
    stayValidityEn: 'Up to 90 days per visit · 5 years',
    stayValidityAr: 'حتى 90 يوماً لكل زيارة · صالحة 5 سنوات',
    processingOutsideEn: '5 – 7 Working Days',
    processingOutsideAr: '5 – 7 أيام عمل',
    processingInsideEn: '5 – 7 Working Days',
    processingInsideAr: '5 – 7 أيام عمل',
    docsEn: [
      { text: 'Passport copy (minimum 6 months validity) & photo', required: true },
      { text: '6-month bank statement showing minimum $4,000 USD balance (or equivalent)', required: true },
      { text: 'Valid UAE medical insurance policy & round-trip ticket', required: true },
      { text: 'Proof of UAE accommodation / tenancy / hotel booking', required: true },
    ],
    docsAr: [
      { text: 'صورة جواز السفر (صلاحية 6 أشهر فأكثر) وصورة شخصية', required: true },
      { text: 'كشف حساب بنكي لآخر 6 أشهر برصيد لا يقل عن 4,000 دولار أو ما يعادلها', required: true },
      { text: 'وثيقة تأمين صحي سارية في الإمارات وتذكرة عودة', required: true },
      { text: 'إثبات الإقامة أو الحجز الفندقي في الإمارات', required: true },
    ],
  },
  {
    id: 'residency_family',
    track: 'residency',
    labelEn: '2-Year Family / Dependent Residency Guidance',
    labelAr: 'إقامة العائلة والمعالين لمدة سنتين',
    inquiryVisaTypeEn: 'UAE Family / Dependent Residency Coordination',
    stayValidityEn: '2 Years · Renewable · Emirates ID',
    stayValidityAr: 'سنتان · قابلة للتجديد · هوية إماراتية',
    processingOutsideEn: '7 – 12 Working Days',
    processingOutsideAr: '7 – 12 يوم عمل',
    processingInsideEn: '7 – 14 Working Days',
    processingInsideAr: '7 – 14 يوم عمل',
    docsEn: [
      { text: 'Sponsor Emirates ID, passport, valid UAE residency & salary certificate', required: true },
      { text: 'Attested marriage certificate or birth certificate (MOFA UAE)', required: true },
      { text: 'Registered UAE tenancy contract (Ejari / Sharjah Municipality)', required: true },
      { text: 'Medical fitness test & Emirates ID biometrics (applicants aged 18+)', required: true },
    ],
    docsAr: [
      { text: 'هوية الكفيل الإماراتية وجوازه وإقامته السارية وشهادة الراتب', required: true },
      { text: 'عقد زواج أو شهادة ميلاد مصدقة من الخارجية الإماراتية', required: true },
      { text: 'عقد إيجار موثق في الإمارات (بلدية الشارقة / إيجاري)', required: true },
      { text: 'الفحص الطبي وبصمة الهوية الإماراتية (لمن هم فوق 18 عاماً)', required: true },
    ],
  },
  {
    id: 'residency_employment',
    track: 'residency',
    labelEn: '2-Year Standard Employment Residency',
    labelAr: 'إقامة عمل قياسية لمدة سنتين',
    inquiryVisaTypeEn: 'UAE Employment Residency Coordination',
    stayValidityEn: '2 Years · Employer Sponsored',
    stayValidityAr: 'سنتان · بكفالة جهة العمل',
    processingOutsideEn: '7 – 14 Working Days',
    processingOutsideAr: '7 – 14 يوم عمل',
    processingInsideEn: '5 – 10 Working Days',
    processingInsideAr: '5 – 10 أيام عمل',
    docsEn: [
      { text: 'Passport copy (6+ months validity) & passport photographs', required: true },
      { text: 'Attested academic degree (for skilled professional categories)', required: false },
      { text: 'UAE company trade license, establishment card & signed job offer', required: true },
      { text: 'Medical fitness screening & Emirates ID biometrics in UAE', required: true },
    ],
    docsAr: [
      { text: 'صورة جواز السفر (صلاحية 6 أشهر فأكثر) وصور شخصية', required: true },
      { text: 'شهادة علمية مصدقة (للفئات المهنية التخصصية)', required: false },
      { text: 'الرخصة التجارية للشركة وبطاقة المنشأة وعقد العمل الموقع', required: true },
      { text: 'الفحص الطبي وإجراءات الهوية الإماراتية داخل الدولة', required: true },
    ],
  },
  {
    id: 'residency_remote',
    track: 'residency',
    labelEn: '1-Year UAE Remote Work (Virtual Working) Visa',
    labelAr: 'إقامة العمل عن بُعد في الإمارات (سنة واحدة)',
    inquiryVisaTypeEn: '1-Year UAE Remote Work Residency',
    stayValidityEn: '1 Year · Self-Sponsored · Renewable',
    stayValidityAr: 'سنة واحدة · كفالة ذاتية · قابلة للتجديد',
    processingOutsideEn: '5 – 10 Working Days',
    processingOutsideAr: '5 – 10 أيام عمل',
    processingInsideEn: '7 – 10 Working Days',
    processingInsideAr: '7 – 10 أيام عمل',
    docsEn: [
      { text: 'Proof of employment outside UAE with 1-year contract or business ownership', required: true },
      { text: 'Salary slips & 3-month bank statements showing $3,500+ USD/month income', required: true },
      { text: 'Passport copy (6+ months validity) & UAE-valid medical insurance', required: true },
    ],
    docsAr: [
      { text: 'إثبات عمل مع شركة خارج الإمارات بعقد لمدة سنة أو ملكية شركة', required: true },
      { text: 'كشوف راتب وحساب بنكي لآخر 3 أشهر بدخل شهري لا يقل عن 3,500 دولار', required: true },
      { text: 'صورة جواز سفر ساري وتأمين صحي مقبول داخل الإمارات', required: true },
    ],
  },
  {
    id: 'residency_green',
    track: 'residency',
    labelEn: '5-Year UAE Green Residency (Skilled / Freelance)',
    labelAr: 'الإقامة الخضراء 5 سنوات (مهني / عمل حر)',
    inquiryVisaTypeEn: '5-Year UAE Green Residency',
    stayValidityEn: '5 Years · Self-Sponsored',
    stayValidityAr: '5 سنوات · كفالة ذاتية',
    processingOutsideEn: '10 – 15 Working Days',
    processingOutsideAr: '10 – 15 يوم عمل',
    processingInsideEn: '10 – 15 Working Days',
    processingInsideAr: '10 – 15 يوم عمل',
    docsEn: [
      { text: 'MOHRE freelance permit or valid UAE employment contract (Level 1–3)', required: true },
      { text: 'Attested bachelor degree / diploma & proof of annual income threshold', required: true },
      { text: 'Passport copy, health insurance & Emirates ID biometrics', required: true },
    ],
    docsAr: [
      { text: 'تصريح عمل حر أو عقد عمل ساري في الإمارات ضمن المستويات المهنية المعتمدة', required: true },
      { text: 'شهادة جامعية مصدقة وإثبات استيفاء حد الدخل السنوي المعتمد', required: true },
      { text: 'جواز سفر ساري وتأمين صحي وبصمة الهوية الإماراتية', required: true },
    ],
  },
  {
    id: 'residency_golden',
    track: 'residency',
    labelEn: '10-Year UAE Golden Visa (Investor / Property / Talent)',
    labelAr: 'الإقامة الذهبية لمدة 10 سنوات',
    inquiryVisaTypeEn: '10-Year UAE Golden Visa Guidance',
    stayValidityEn: '10 Years · Long-Term Self-Sponsored',
    stayValidityAr: '10 سنوات · إقامة طويلة الأمد',
    processingOutsideEn: '10 – 20 Working Days',
    processingOutsideAr: '10 – 20 يوم عمل',
    processingInsideEn: '10 – 20 Working Days',
    processingInsideAr: '10 – 20 يوم عمل',
    docsEn: [
      { text: 'UAE property title deed (AED 2M+ value) or accredited deposit / investment proof', required: true },
      { text: 'Or qualifying executive salary (AED 30,000+/month) / specialized talent endorsement', required: false },
      { text: 'Passport copy, comprehensive UAE health insurance & Emirates ID biometrics', required: true },
    ],
    docsAr: [
      { text: 'سند ملكية عقار في الإمارات (بقيمة 2 مليون درهم فأكثر) أو إثبات وديعة/استثمار', required: true },
      { text: 'أو عقد عمل تنفيذي براتب 30,000 درهم فأكثر / اعتماد الكفاءات التخصصية', required: false },
      { text: 'جواز سفر ساري وتأمين صحي شامل وبصمة الهوية الإماراتية', required: true },
    ],
  },
];

export const PASSPORT_REGIONS: {
  id: PassportRegionId;
  labelEn: string;
  labelAr: string;
}[] = [
  { id: 'preapproved_visa', labelEn: 'Pre-Approved E-Visa Nationality', labelAr: 'جنسيات تتطلب تأشيرة مسبقة' },
  { id: 'visa_on_arrival', labelEn: 'Visa-on-Arrival (EU / UK / US / JP / etc.)', labelAr: 'تأشيرة عند الوصول (أوروبا / بريطانيا / أمريكا...)' },
  { id: 'gcc_resident', labelEn: 'GCC Residence Permit Holder', labelAr: 'مقيم في دول مجلس التعاون الخليجي' },
  { id: 'gcc_national', labelEn: 'GCC Citizen (UAE / KSA / KW / BH / OM / QA)', labelAr: 'مواطن خليجي' },
];

export function evaluateVisaGuidance(
  option: VisaOptionMeta,
  region: PassportRegionId,
  location: ApplyingLocation,
  applicantsCount: number,
  lang: Language,
) {
  const isAr = lang === 'ar';

  let pathwayTitle: string;
  let pathwaySummary: string;
  let pathwayTone: 'info' | 'success' | 'warning' = 'info';

  if (region === 'gcc_national') {
    pathwayTitle = isAr ? 'دخول بدون تأشيرة لمواطني الخليج' : 'Visa-Free GCC Entry';
    pathwaySummary = isAr
      ? 'لا تتطلب زيارة الإمارات تأشيرة مسبقة لمواطني دول مجلس التعاون؛ يكفي جواز السفر أو الهوية الخليجية السارية.'
      : 'GCC citizens enjoy visa-free UAE entry with a valid passport or national ID card.';
    pathwayTone = 'success';
  } else if (option.track === 'tourist' && region === 'visa_on_arrival') {
    pathwayTitle = isAr ? 'مؤهل لتأشيرة عند الوصول / خيار التمديد' : 'Visa-on-Arrival Eligible (Pre-Arranged Options Available)';
    pathwaySummary = isAr
      ? 'معظم حاملي هذه الجوازات يحصلون على تأشيرة عند الوصول، بينما يفضّل البعض استخراج تأشيرة 60 يوماً أو متعددة الدخول مسبقاً لتجنب طوابير المطار أو لتمديد الإقامة.'
      : 'Typically granted on arrival at UAE ports, or pre-arranged via our Sharjah desk for 60-day / multi-entry flexibility.';
    pathwayTone = 'success';
  } else if (option.track === 'tourist' && region === 'gcc_resident') {
    pathwayTitle = isAr ? 'مسار تأشيرة مقيمي دول الخليج' : 'GCC Resident Pre-Entry E-Visa Pathway';
    pathwaySummary = isAr
      ? 'يمكن لمقيمي دول مجلس التعاون التقديم على تأشيرة إلكترونية مسبقة بشرط صلاحية الإقامة الخليجية وجواز السفر لمدة لا تقل عن 3–6 أشهر.'
      : 'GCC residents typically qualify for a 30-day GCC resident e-visa when their GCC residency and passport remain valid for 3–6+ months.';
    pathwayTone = 'info';
  } else if (location === 'inside_uae') {
    pathwayTitle = isAr ? 'تعديل وضع أو تمديد من داخل الإمارات' : 'Inside-UAE Status Change / Visa Issuance';
    pathwaySummary = isAr
      ? 'يتضمن تقديم الطلب من داخل الدولة رسماً إضافياً لتعديل الوضع دون مغادرة الإمارات، مع التحقق من عدم وجود غرامات تأخير.'
      : 'Inside-country applications include an in-UAE status change step without exiting the country; current overstay status is checked prior to filing.';
    pathwayTone = 'warning';
  } else {
    pathwayTitle =
      option.track === 'residency'
        ? isAr
          ? 'تصريح دخول إقامة + استكمال الإجراءات داخل الدولة'
          : 'Entry Permit + In-UAE Medical & Emirates ID Steps'
        : isAr
          ? 'تأشيرة إلكترونية مسبقة قبل السفر'
          : 'Pre-Approved E-Visa Required Before Boarding';
    pathwaySummary =
      option.track === 'residency'
        ? isAr
          ? 'تبدأ إجراءات الإقامة بإصدار تصريح الدخول ثم الفحص الطبي وبصمة الهوية الإماراتية وتثبيت الإقامة وفق أنظمة الهيئة الاتحادية للهوية.'
          : 'Residency begins with an entry permit followed by UAE medical screening, Emirates ID biometrics, and residence issuance under ICP / GDRFA rules.'
        : isAr
          ? 'يلزم استخراج التأشيرة الإلكترونية قبل صعود الطائرة؛ يتولى فريقنا في الشارقة تدقيق المستندات وتقديم الطلب وإرسال التأشيرة بصيغة PDF.'
          : 'An approved e-visa is required prior to departure. Our Sharjah desk verifies documents, submits the filing, and delivers your PDF visa.';
    pathwayTone = 'info';
  }

  const baseDocs = isAr ? option.docsAr : option.docsEn;
  const extraDocs: { text: string; required: boolean }[] = [];

  if (region === 'gcc_resident' && option.track === 'tourist') {
    extraDocs.push({
      text: isAr
        ? 'صورة الإقامة الخليجية السارية (صلاحية 3+ أشهر) وإثبات المهنة'
        : 'Valid GCC residence permit copy (3+ months validity) & profession page',
      required: true,
    });
  }
  if (location === 'inside_uae') {
    extraDocs.push({
      text: isAr
        ? 'نسخة التأشيرة الحالية أو ورقة الإلغاء لتجنب غرامات التأخير'
        : 'Current UAE visa / cancellation paper to confirm grace period & status change',
      required: true,
    });
  }
  if (applicantsCount > 1) {
    extraDocs.push({
      text: isAr
        ? `وثائق جميع المسافرين (${applicantsCount} أفراد) مع إثبات صلة القرابة للأطفال`
        : `Passport & photo sets for all ${applicantsCount} applicants (plus birth/marriage proof for accompanied minors)`,
      required: true,
    });
  }

  const processingTime =
    region === 'gcc_national'
      ? isAr
        ? 'فوري عند المنافذ'
        : 'Instant at Port of Entry'
      : location === 'inside_uae'
        ? isAr
          ? option.processingInsideAr
          : option.processingInsideEn
        : isAr
          ? option.processingOutsideAr
          : option.processingOutsideEn;

  return {
    pathwayTitle,
    pathwaySummary,
    pathwayTone,
    processingTime,
    stayValidity: isAr ? option.stayValidityAr : option.stayValidityEn,
    passportRule: isAr ? '6 أشهر كحد أدنى' : '6 Months Min. Validity',
    checklist: [...baseDocs, ...extraDocs],
  };
}

export interface TrackerStage {
  key: string;
  labelEn: string;
  labelAr: string;
}

export const TRACKER_STAGES: TrackerStage[] = [
  { key: 'received', labelEn: 'Received', labelAr: 'تم الاستلام' },
  { key: 'assigned', labelEn: 'Advisor Assigned', labelAr: 'تعيين المستشار' },
  { key: 'review', labelEn: 'Under Review', labelAr: 'قيد المراجعة' },
  { key: 'quoted', labelEn: 'Quotation Sent', labelAr: 'إرسال العرض' },
  { key: 'confirmed', labelEn: 'Confirmed', labelAr: 'مؤكد' },
];

export function mapStatusToStageIndex(status: InquiryStatus): {
  activeIndex: number;
  isCancelled: boolean;
  needsAction: boolean;
} {
  switch (status) {
    case 'new':
      return { activeIndex: 0, isCancelled: false, needsAction: false };
    case 'assigned':
    case 'contacted':
      return { activeIndex: 1, isCancelled: false, needsAction: false };
    case 'in_progress':
      return { activeIndex: 2, isCancelled: false, needsAction: false };
    case 'waiting_for_customer':
      return { activeIndex: 2, isCancelled: false, needsAction: true };
    case 'quotation_sent':
      return { activeIndex: 3, isCancelled: false, needsAction: false };
    case 'confirmed':
    case 'closed':
      return { activeIndex: 4, isCancelled: false, needsAction: false };
    case 'cancelled':
      return { activeIndex: 0, isCancelled: true, needsAction: false };
  }
}
