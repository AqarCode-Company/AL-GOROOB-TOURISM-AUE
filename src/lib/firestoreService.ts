import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase.ts';
import {
  DEFAULT_BUSINESS_SETTINGS,
  DEFAULT_FAQS,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_SERVICE_CATEGORIES,
} from './seedData.ts';
import type {
  AuditLog,
  Booking,
  BusinessSettings,
  CatalogItem,
  Customer,
  FaqItem,
  Inquiry,
  InquiryNote,
  InquiryPublicStatus,
  InquiryStatus,
  MediaAsset,
  ServiceCategory,
  StaffUser,
} from './types.ts';
import { generateReferenceNumber, sanitizeId, type PublicInquiryInput } from './validation.ts';

const PUBLIC_CACHE_LIMIT = 50;
const ADMIN_QUERY_LIMIT = 150;

export async function getBusinessSettings(): Promise<BusinessSettings> {
  const path = 'business_settings/primary';
  try {
    const snap = await getDoc(doc(db, 'business_settings', 'primary'));
    if (snap.exists()) {
      return snap.data() as BusinessSettings;
    }
    return DEFAULT_BUSINESS_SETTINGS;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getPublishedServices(): Promise<ServiceCategory[]> {
  const path = 'service_categories';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(20),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_SERVICE_CATEGORIES;
    }
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceCategory, 'id'>) }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getPublishedCatalog(): Promise<CatalogItem[]> {
  const path = 'catalog_items';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(PUBLIC_CACHE_LIMIT),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<CatalogItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getPublishedFaqs(): Promise<FaqItem[]> {
  const path = 'faqs';
  try {
    const q = query(
      collection(db, path),
      where('published', '==', true),
      limit(30),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_FAQS;
    }
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function lookupPublicInquiryStatus(
  referenceNumber: string,
): Promise<InquiryPublicStatus | null> {
  const normalized = referenceNumber.trim().toUpperCase();
  const path = `inquiry_status_public/${normalized}`;
  try {
    const snap = await getDoc(doc(db, 'inquiry_status_public', normalized));
    if (!snap.exists()) return null;
    return snap.data() as InquiryPublicStatus;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function submitPublicInquiry(
  payload: PublicInquiryInput,
): Promise<{ id: string; referenceNumber: string }> {
  const referenceNumber = generateReferenceNumber();
  const inquiryId = referenceNumber;
  const path = `inquiries/${inquiryId}`;

  try {
    const batch = writeBatch(db);

    const inquiryDoc: Record<string, unknown> = {
      referenceNumber,
      serviceCategory: payload.serviceCategory,
      customerName: payload.customerName,
      email: payload.email,
      countryCode: payload.countryCode || '+971',
      phone: payload.phone,
      destination: payload.destination || '',
      origin: payload.origin || '',
      travelDates: payload.travelDates || '',
      travelersCount: payload.travelersCount || 1,
      budget: payload.budget || '',
      message: payload.message || '',
      sourcePage: payload.sourcePage || '/',
      language: payload.language,
      tripType: payload.tripType || '',
      cabinClass: payload.cabinClass || '',
      visaType: payload.visaType || '',
      documentAttachmentName: payload.documentAttachmentName || '',
      status: 'new',
      assignedToUid: '',
      assignedToName: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const statusDoc: Record<string, unknown> = {
      referenceNumber,
      serviceCategory: payload.serviceCategory,
      status: 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    batch.set(doc(db, 'inquiries', inquiryId), inquiryDoc);
    batch.set(doc(db, 'inquiry_status_public', referenceNumber), statusDoc);
    await batch.commit();

    return { id: inquiryId, referenceNumber };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getStaffProfile(uid: string): Promise<StaffUser | null> {
  const path = `staff_users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'staff_users', uid));
    if (!snap.exists()) return null;
    return snap.data() as StaffUser;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function initializeWorkspaceSeedData(): Promise<void> {
  const path = 'business_settings/primary';
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'business_settings', 'primary'), {
      ...DEFAULT_BUSINESS_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    for (const svc of DEFAULT_SERVICE_CATEGORIES) {
      const { id, ...rest } = svc;
      batch.set(doc(db, 'service_categories', id), {
        ...rest,
        updatedAt: serverTimestamp(),
      });
    }

    for (const faq of DEFAULT_FAQS) {
      const { id, ...rest } = faq;
      batch.set(doc(db, 'faqs', id), {
        ...rest,
        updatedAt: serverTimestamp(),
      });
    }

    for (const asset of DEFAULT_MEDIA_ASSETS) {
      const { id, ...rest } = asset;
      batch.set(doc(db, 'media_assets', id), {
        ...rest,
        createdAt: serverTimestamp(),
      });
    }

    await batch.commit();
    await logAudit('seed_workspace', 'system', 'primary', 'Initialized baseline company settings, 8 services, FAQs, and media assets.');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAdminDashboardBundle() {
  try {
    const [
      settingsSnap,
      servicesSnap,
      catalogSnap,
      faqsSnap,
      mediaSnap,
      inquiriesSnap,
      bookingsSnap,
      customersSnap,
      staffSnap,
      auditSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'business_settings', 'primary')),
      getDocs(query(collection(db, 'service_categories'), limit(25))),
      getDocs(query(collection(db, 'catalog_items'), orderBy('updatedAt', 'desc'), limit(ADMIN_QUERY_LIMIT))),
      getDocs(query(collection(db, 'faqs'), limit(50))),
      getDocs(query(collection(db, 'media_assets'), limit(80))),
      getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(ADMIN_QUERY_LIMIT))),
      getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(ADMIN_QUERY_LIMIT))),
      getDocs(query(collection(db, 'customers'), orderBy('updatedAt', 'desc'), limit(ADMIN_QUERY_LIMIT))),
      getDocs(query(collection(db, 'staff_users'), limit(50))),
      getDocs(query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(60))),
    ]);

    return {
      hasPersistedSettings: settingsSnap.exists(),
      settings: settingsSnap.exists() ? (settingsSnap.data() as BusinessSettings) : DEFAULT_BUSINESS_SETTINGS,
      services: servicesSnap.empty
        ? DEFAULT_SERVICE_CATEGORIES
        : servicesSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceCategory, 'id'>) }))
            .sort((a, b) => a.displayOrder - b.displayOrder),
      catalog: catalogSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CatalogItem, 'id'>) })),
      faqs: faqsSnap.empty
        ? DEFAULT_FAQS
        : faqsSnap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<FaqItem, 'id'>) }))
            .sort((a, b) => a.displayOrder - b.displayOrder),
      media: mediaSnap.empty
        ? DEFAULT_MEDIA_ASSETS
        : mediaSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaAsset, 'id'>) })),
      inquiries: inquiriesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Inquiry, 'id'>) })),
      bookings: bookingsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Booking, 'id'>) })),
      customers: customersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Customer, 'id'>) })),
      staff: staffSnap.docs.map((d) => d.data() as StaffUser),
      auditLogs: auditSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLog, 'id'>) })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_bundle');
  }
}

export async function fetchInquiryNotes(inquiryId: string): Promise<InquiryNote[]> {
  const path = `inquiries/${inquiryId}/notes`;
  try {
    const q = query(collection(db, 'inquiries', inquiryId, 'notes'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryNote, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addInquiryNote(
  inquiryId: string,
  noteType: InquiryNote['noteType'],
  channel: InquiryNote['channel'],
  content: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Authentication required');
  const noteId = `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `inquiries/${inquiryId}/notes/${noteId}`;
  try {
    await setDoc(doc(db, 'inquiries', inquiryId, 'notes', noteId), {
      authorUid: user.uid,
      authorName: user.displayName || user.email || 'Staff',
      noteType,
      channel,
      content: content.trim(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateInquiryWorkflow(
  inquiry: Inquiry,
  updates: Partial<{
    status: InquiryStatus;
    assignedToUid: string;
    assignedToName: string;
    nextFollowUpDate: string;
    quotationAmount: number;
    quotationCurrency: string;
    quotationNotes: string;
  }>,
  auditNote?: string,
): Promise<void> {
  const path = `inquiries/${inquiry.id}`;
  try {
    const batch = writeBatch(db);
    const nextStatus = updates.status ?? inquiry.status;

    batch.update(doc(db, 'inquiries', inquiry.id), {
      ...updates,
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'inquiry_status_public', inquiry.referenceNumber), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    if (auditNote) {
      await addInquiryNote(inquiry.id, 'status_change', 'internal', auditNote);
    }
    await logAudit('update_inquiry', 'inquiry', inquiry.referenceNumber, auditNote || `Updated status to ${nextStatus}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function convertInquiryToBooking(inquiry: Inquiry, supplierInfo: string): Promise<string> {
  const bookingId = `BK-${inquiry.referenceNumber}`;
  const path = `bookings/${bookingId}`;
  try {
    await setDoc(doc(db, 'bookings', bookingId), {
      referenceNumber: inquiry.referenceNumber,
      inquiryId: inquiry.id,
      customerName: inquiry.customerName,
      serviceCategory: inquiry.serviceCategory,
      requestedDates: inquiry.travelDates || '',
      quotationAmount: inquiry.quotationAmount ?? 0,
      currency: inquiry.quotationCurrency || 'AED',
      confirmationStatus: 'pending_confirmation',
      supplierInfo: supplierInfo.trim(),
      internalNotes: `Converted from inquiry ${inquiry.referenceNumber}`,
      cancellationReason: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await addInquiryNote(
      inquiry.id,
      'internal',
      'internal',
      `Created pending booking request ${bookingId}. Requires explicit supplier confirmation before marking confirmed.`,
    );
    await logAudit('create_booking_request', 'booking', bookingId, `Converted inquiry ${inquiry.referenceNumber} to pending booking`);
    return bookingId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateBookingRecord(
  bookingId: string,
  updates: Partial<Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>>,
): Promise<void> {
  const path = `bookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    await logAudit('update_booking', 'booking', bookingId, `Booking status: ${updates.confirmationStatus || 'updated'}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCustomerRecord(
  customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId || sanitizeId(`cust-${customer.email}-${Date.now()}`);
  const path = `customers/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'customers', id), {
        ...customer,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'customers', id), {
        ...customer,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await logAudit(existingId ? 'update_customer' : 'create_customer', 'customer', id, `Customer ${customer.fullName}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCatalogItem(
  item: Omit<CatalogItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId || sanitizeId(`${item.itemType}-${item.slug}`);
  const path = `catalog_items/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'catalog_items', id), {
        ...item,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'catalog_items', id), {
        ...item,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await logAudit(existingId ? 'update_catalog' : 'create_catalog', 'catalog_item', id, `${item.itemType}: ${item.titleEn}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCatalogItem(id: string): Promise<void> {
  const path = `catalog_items/${id}`;
  try {
    await deleteDoc(doc(db, 'catalog_items', id));
    await logAudit('delete_catalog', 'catalog_item', id, `Deleted catalog item ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveServiceCategory(category: ServiceCategory): Promise<void> {
  const { id, ...rest } = category;
  const path = `service_categories/${id}`;
  try {
    await setDoc(doc(db, 'service_categories', id), {
      ...rest,
      updatedAt: serverTimestamp(),
    });
    await logAudit('update_service', 'service_category', id, `Updated service ${category.titleEn}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveFaqItem(
  faq: Omit<FaqItem, 'id' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId || `faq-${Date.now()}`;
  const path = `faqs/${id}`;
  try {
    await setDoc(doc(db, 'faqs', id), {
      ...faq,
      updatedAt: serverTimestamp(),
    });
    await logAudit(existingId ? 'update_faq' : 'create_faq', 'faq', id, faq.questionEn);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteFaqItem(id: string): Promise<void> {
  const path = `faqs/${id}`;
  try {
    await deleteDoc(doc(db, 'faqs', id));
    await logAudit('delete_faq', 'faq', id, `Deleted FAQ ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveMediaAsset(
  asset: Omit<MediaAsset, 'id' | 'createdAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId || sanitizeId(`media-${asset.title}-${Date.now()}`);
  const path = `media_assets/${id}`;
  try {
    await setDoc(doc(db, 'media_assets', id), {
      ...asset,
      createdAt: serverTimestamp(),
    });
    await logAudit('save_media', 'media_asset', id, asset.title);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const path = `media_assets/${id}`;
  try {
    await deleteDoc(doc(db, 'media_assets', id));
    await logAudit('delete_media', 'media_asset', id, `Removed media ${id}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveBusinessSettings(settings: BusinessSettings): Promise<void> {
  const path = 'business_settings/primary';
  try {
    await setDoc(doc(db, 'business_settings', 'primary'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
    await logAudit('update_settings', 'business_settings', 'primary', 'Updated company profile and homepage CMS settings');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveStaffUser(staff: Omit<StaffUser, 'createdAt' | 'updatedAt'>, isNew: boolean): Promise<void> {
  const path = `staff_users/${staff.uid}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'staff_users', staff.uid), {
        ...staff,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'staff_users', staff.uid), {
        displayName: staff.displayName,
        email: staff.email,
        role: staff.role,
        active: staff.active,
        updatedAt: serverTimestamp(),
      });
    }
    await logAudit(isNew ? 'add_staff' : 'update_staff', 'staff_user', staff.uid, `${staff.email} (${staff.role})`);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteStaffUser(uid: string): Promise<void> {
  const path = `staff_users/${uid}`;
  try {
    await deleteDoc(doc(db, 'staff_users', uid));
    await logAudit('remove_staff', 'staff_user', uid, `Removed staff access for ${uid}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function logAudit(
  action: string,
  targetType: string,
  targetId: string,
  summary: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      actorUid: user.uid,
      actorEmail: user.email || 'unknown',
      action,
      targetType,
      targetId,
      summary: summary.slice(0, 490),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Audit log write skipped:', error);
  }
}
