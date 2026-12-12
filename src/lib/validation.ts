import { z } from 'zod';

export const REF_PATTERN = /^AGT-[0-9]{8}-[A-Z0-9]{4,8}$/;
export const SLUG_PATTERN = /^[a-z0-9-]+$/;

export const publicInquirySchema = z.object({
  serviceCategory: z.enum([
    'flight',
    'hotel',
    'holiday_package',
    'visa',
    'car_rental',
    'cruise',
    'travel_insurance',
    'general',
  ]),
  customerName: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(160),
  countryCode: z.string().trim().max(12).optional().default('+971'),
  phone: z.string().trim().min(5).max(32),
  destination: z.string().trim().max(160).optional().default(''),
  origin: z.string().trim().max(160).optional().default(''),
  travelDates: z.string().trim().max(120).optional().default(''),
  travelersCount: z.number().int().min(1).max(99).optional().default(1),
  budget: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().max(2500).optional().default(''),
  sourcePage: z.string().trim().max(120).optional().default('/'),
  language: z.enum(['en', 'ar']).default('en'),
  tripType: z.string().trim().max(40).optional().default(''),
  cabinClass: z.string().trim().max(40).optional().default(''),
  visaType: z.string().trim().max(80).optional().default(''),
  documentAttachmentName: z.string().trim().max(200).optional().default(''),
});

export type PublicInquiryInput = z.infer<typeof publicInquirySchema>;

export const catalogItemSchema = z.object({
  itemType: z.enum(['package', 'hotel', 'destination', 'car', 'cruise', 'visa', 'insurance', 'offer']),
  slug: z.string().trim().min(2).max(120).regex(SLUG_PATTERN),
  titleEn: z.string().trim().min(2).max(180),
  titleAr: z.string().trim().min(2).max(180),
  summaryEn: z.string().trim().max(1000).default(''),
  summaryAr: z.string().trim().max(1000).default(''),
  destination: z.string().trim().max(120).default(''),
  country: z.string().trim().max(100).default(''),
  duration: z.string().trim().max(80).default(''),
  categoryTag: z.string().trim().max(80).default(''),
  confirmedPrice: z.number().nonnegative().optional(),
  currency: z.string().trim().min(3).max(10).default('AED'),
  imageUrl: z.string().trim().max(400).default(''),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
  detailsEn: z.string().trim().max(4000).default(''),
  detailsAr: z.string().trim().max(4000).default(''),
  seoTitleEn: z.string().trim().max(160).default(''),
  seoTitleAr: z.string().trim().max(160).default(''),
});

export function generateReferenceNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = new Uint8Array(4);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 4; i++) {
      suffix += chars[bytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 4; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }
  return `AGT-${y}${m}${d}-${suffix}`;
}

export function sanitizeId(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100);
}

export function buildSafeWhatsappUrl(rawNumber: string, text: string): string {
  const digits = rawNumber.replace(/[^\d]/g, '');
  if (!digits) return 'https://wa.me/';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
