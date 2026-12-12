export type LanguageCode = 'en' | 'ar';

export type ServiceCategorySlug =
  | 'flight'
  | 'hotel'
  | 'holiday_package'
  | 'visa'
  | 'car_rental'
  | 'cruise'
  | 'travel_insurance'
  | 'general';

export type InquiryStatus =
  | 'New'
  | 'Assigned'
  | 'Contacted'
  | 'InProgress'
  | 'WaitingForCustomer'
  | 'QuotationSent'
  | 'Confirmed'
  | 'Cancelled'
  | 'Closed';

export interface CreateInquiryRequest {
  serviceCategory: ServiceCategorySlug;
  customerName: string;
  email: string;
  countryCode: string;
  phone: string;
  destination?: string;
  origin?: string;
  travelDates?: string;
  travelersCount: number;
  budget?: string;
  message?: string;
  language: LanguageCode;
  sourcePage: string;
}

export interface InquiryCreatedResponse {
  id: string;
  referenceNumber: string;
  status: InquiryStatus;
  createdAtUtc: string;
}
