import type { Timestamp } from 'firebase/firestore';

export type Language = 'en' | 'ar';

export type ServiceSlug =
  | 'flight'
  | 'hotel'
  | 'holiday_package'
  | 'visa'
  | 'car_rental'
  | 'cruise'
  | 'travel_insurance'
  | 'general';

export type CatalogItemType =
  | 'package'
  | 'hotel'
  | 'destination'
  | 'car'
  | 'cruise'
  | 'visa'
  | 'insurance'
  | 'offer';

export type InquiryStatus =
  | 'new'
  | 'assigned'
  | 'contacted'
  | 'in_progress'
  | 'waiting_for_customer'
  | 'quotation_sent'
  | 'confirmed'
  | 'cancelled'
  | 'closed';

export type StaffRole =
  | 'super_admin'
  | 'administrator'
  | 'manager'
  | 'sales_agent'
  | 'customer_support'
  | 'content_editor';

export type BookingStatus = 'pending_confirmation' | 'confirmed' | 'cancelled';

export interface BusinessSettings {
  companyNameEn: string;
  companyNameAr: string;
  taglineEn: string;
  taglineAr: string;
  heroHeadlineEn: string;
  heroHeadlineAr: string;
  heroSupportEn: string;
  heroSupportAr: string;
  addressEn: string;
  addressAr: string;
  email: string;
  primaryPhone: string;
  secondaryPhone: string;
  whatsappNumber: string;
  phonesVerified: boolean;
  arabicNameVerified: boolean;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  defaultLanguage: Language;
  defaultCurrency: string;
  aboutSummaryEn: string;
  aboutSummaryAr: string;
  updatedAt?: Timestamp | Date | null;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  descriptionEn: string;
  descriptionAr: string;
  requiredInfoEn: string;
  requiredInfoAr: string;
  displayOrder: number;
  published: boolean;
  confirmedByAdmin: boolean;
  heroImage: string;
  updatedAt?: Timestamp | Date | null;
}

export interface CatalogItem {
  id: string;
  itemType: CatalogItemType;
  slug: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  destination: string;
  country: string;
  duration: string;
  categoryTag: string;
  confirmedPrice?: number;
  currency: string;
  imageUrl: string;
  featured: boolean;
  published: boolean;
  detailsEn: string;
  detailsAr: string;
  seoTitleEn: string;
  seoTitleAr: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface FaqItem {
  id: string;
  category: string;
  questionEn: string;
  questionAr: string;
  answerEn: string;
  answerAr: string;
  displayOrder: number;
  published: boolean;
  updatedAt?: Timestamp | Date | null;
}

export interface MediaAsset {
  id: string;
  title: string;
  category: string;
  url: string;
  altEn: string;
  altAr: string;
  mimeType: string;
  sizeBytes?: number;
  createdAt?: Timestamp | Date | null;
}

export interface Inquiry {
  id: string;
  referenceNumber: string;
  serviceCategory: ServiceSlug;
  customerName: string;
  email: string;
  countryCode?: string;
  phone: string;
  destination?: string;
  origin?: string;
  travelDates?: string;
  travelersCount?: number;
  budget?: string;
  message?: string;
  sourcePage?: string;
  language: Language;
  tripType?: string;
  cabinClass?: string;
  visaType?: string;
  documentAttachmentName?: string;
  status: InquiryStatus;
  assignedToUid?: string;
  assignedToName?: string;
  nextFollowUpDate?: string;
  quotationAmount?: number;
  quotationCurrency?: string;
  quotationNotes?: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface InquiryPublicStatus {
  referenceNumber: string;
  serviceCategory: ServiceSlug;
  status: InquiryStatus;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface InquiryNote {
  id: string;
  authorUid: string;
  authorName: string;
  noteType: 'internal' | 'communication' | 'status_change';
  channel: 'internal' | 'phone' | 'whatsapp' | 'email' | 'in_person';
  content: string;
  createdAt?: Timestamp | Date | null;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  countryCode?: string;
  phone: string;
  preferredLanguage: Language;
  notes?: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface Booking {
  id: string;
  referenceNumber: string;
  inquiryId: string;
  customerName: string;
  serviceCategory: string;
  requestedDates?: string;
  quotationAmount?: number;
  currency?: string;
  confirmationStatus: BookingStatus;
  supplierInfo?: string;
  internalNotes?: string;
  cancellationReason?: string;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface StaffUser {
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  active: boolean;
  createdAt?: Timestamp | Date | null;
  updatedAt?: Timestamp | Date | null;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  createdAt?: Timestamp | Date | null;
}

export type AdminSection =
  | 'overview'
  | 'inquiries'
  | 'bookings'
  | 'customers'
  | 'catalog'
  | 'services'
  | 'content'
  | 'media'
  | 'reports'
  | 'team'
  | 'settings'
  | 'export';

export type PublicPageRoute =
  | { page: 'home' }
  | { page: 'service'; slug: string }
  | { page: 'packages' }
  | { page: 'about' }
  | { page: 'contact' };

