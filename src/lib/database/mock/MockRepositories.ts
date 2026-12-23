import type {
  Product,
  Category,
  Enquiry,
  Review,
  CustomerPriceAuthorization,
  Administrator,
  AdminAuditLog,
  BusinessContactSettings,
  OperatingHoursSettings,
  CctvServicesCatalogSettings,
  EnquiryStatus,
  ReviewStatus,
} from '@/types';
import type {
  IProductRepository,
  ICategoryRepository,
  IEnquiryRepository,
  IReviewRepository,
  ICustomerAccessRepository,
  IAdminRepository,
  IBusinessSettingsRepository,
  ProductFilter,
  PaginatedResult,
  EnquiryFilter,
} from '../interfaces';
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_CONTACT_SETTINGS,
  INITIAL_OPERATING_HOURS,
  INITIAL_CCTV_CATALOG,
  INITIAL_ADMINS,
  INITIAL_ENQUIRIES,
  INITIAL_AUTHORIZATIONS,
} from './mockData';

// In-Memory mutable stores
let categoriesStore: Category[] = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));
let productsStore: Product[] = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
let reviewsStore: Review[] = JSON.parse(JSON.stringify(INITIAL_REVIEWS));
let enquiriesStore: Enquiry[] = JSON.parse(JSON.stringify(INITIAL_ENQUIRIES));
let authorizationsStore: CustomerPriceAuthorization[] = JSON.parse(JSON.stringify(INITIAL_AUTHORIZATIONS));
let adminsStore: Administrator[] = JSON.parse(JSON.stringify(INITIAL_ADMINS));
let auditLogsStore: AdminAuditLog[] = [];
let contactSettingsStore: BusinessContactSettings = JSON.parse(JSON.stringify(INITIAL_CONTACT_SETTINGS));
let operatingHoursStore: OperatingHoursSettings = JSON.parse(JSON.stringify(INITIAL_OPERATING_HOURS));
let cctvCatalogStore: CctvServicesCatalogSettings = JSON.parse(JSON.stringify(INITIAL_CCTV_CATALOG));

// Session simulation state for permission checks
let currentAuthContext = {
  isAdmin: false,
  isAuthorizedCustomer: false,
  userId: undefined as string | undefined,
  userEmail: undefined as string | undefined,
};

export function setMockAuthContext(context: {
  isAdmin?: boolean;
  isAuthorizedCustomer?: boolean;
  userId?: string;
  userEmail?: string;
}) {
  currentAuthContext = {
    isAdmin: context.isAdmin ?? false,
    isAuthorizedCustomer: context.isAuthorizedCustomer ?? false,
    userId: context.userId,
    userEmail: context.userEmail,
  };
}

/**
 * Apply Price Isolation at repository boundary
 * Enforces that unauthorized visitors NEVER receive the restricted or hidden price value.
 */
function applyPriceIsolation(product: Product): Product {
  const isAuthorized = currentAuthContext.isAdmin || currentAuthContext.isAuthorizedCustomer;

  if (product.priceVisibility === 'public') {
    return {
      ...product,
      isPriceRestricted: false,
      isPriceHidden: false,
    };
  }

  if (product.priceVisibility === 'restricted') {
    if (isAuthorized) {
      return {
        ...product,
        isPriceRestricted: false,
        isPriceHidden: false,
      };
    } else {
      return {
        ...product,
        price: null, // ZERO leak of restricted price
        isPriceRestricted: true,
        isPriceHidden: false,
      };
    }
  }

  // Hidden price
  if (currentAuthContext.isAdmin) {
    return {
      ...product,
      isPriceRestricted: false,
      isPriceHidden: true,
    };
  } else {
    return {
      ...product,
      price: null,
      isPriceRestricted: false,
      isPriceHidden: true,
    };
  }
}

// ------------------------------------------------------------------------------
// MockProductRepository
// ------------------------------------------------------------------------------
export class MockProductRepository implements IProductRepository {
  async listPublished(filter?: ProductFilter): Promise<PaginatedResult<Product>> {
    let items = productsStore.filter((p) => p.publicationStatus === 'published');

    if (filter?.categoryId) {
      items = items.filter((p) => p.categoryId === filter.categoryId);
    }
    if (filter?.brand) {
      items = items.filter((p) => p.brand.toLowerCase() === filter.brand?.toLowerCase());
    }
    if (filter?.availability) {
      items = items.filter((p) => p.availabilityStatus === filter.availability);
    }
    if (filter?.isFeatured !== undefined) {
      items = items.filter((p) => p.isFeatured === filter.isFeatured);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
      );
    }

    if (filter?.sortBy) {
      switch (filter.sortBy) {
        case 'name_asc':
          items.sort((a, b) => a.name.localeCompare(b.name));
          break;
        case 'name_desc':
          items.sort((a, b) => b.name.localeCompare(a.name));
          break;
        case 'price_asc':
          items.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
          break;
        case 'price_desc':
          items.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
          break;
        case 'newest':
        default:
          items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          break;
      }
    }

    const total = items.length;
    const page = filter?.page ?? 1;
    const pageSize = filter?.pageSize ?? 12;
    const startIndex = (page - 1) * pageSize;
    const paginatedItems = items.slice(startIndex, startIndex + pageSize);

    // Apply security price isolation to returned items
    const securedItems = paginatedItems.map(applyPriceIsolation);

    return {
      items: securedItems,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async getBySlug(slug: string): Promise<Product | null> {
    const item = productsStore.find(
      (p) => p.slug === slug && (p.publicationStatus === 'published' || currentAuthContext.isAdmin)
    );
    if (!item) return null;
    return applyPriceIsolation(item);
  }

  async getById(id: string): Promise<Product | null> {
    const item = productsStore.find(
      (p) => p.id === id && (p.publicationStatus === 'published' || currentAuthContext.isAdmin)
    );
    if (!item) return null;
    return applyPriceIsolation(item);
  }

  async listAdmin(filter?: ProductFilter): Promise<PaginatedResult<Product>> {
    let items = [...productsStore];

    if (filter?.categoryId) {
      items = items.filter((p) => p.categoryId === filter.categoryId);
    }
    if (filter?.brand) {
      items = items.filter((p) => p.brand.toLowerCase() === filter.brand?.toLowerCase());
    }
    if (filter?.availability) {
      items = items.filter((p) => p.availabilityStatus === filter.availability);
    }
    if (filter?.publicationStatus) {
      items = items.filter((p) => p.publicationStatus === filter.publicationStatus);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
      );
    }

    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const total = items.length;
    const page = filter?.page ?? 1;
    const pageSize = filter?.pageSize ?? 10;
    const startIndex = (page - 1) * pageSize;

    return {
      items: items.slice(startIndex, startIndex + pageSize),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async create(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      id: `p-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    productsStore.unshift(newProduct);
    return newProduct;
  }

  async update(id: string, productData: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Product> {
    const index = productsStore.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Product not found');
    const updated: Product = {
      ...productsStore[index]!,
      ...productData,
      updatedAt: new Date().toISOString(),
    };
    productsStore[index] = updated;
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const index = productsStore.findIndex((p) => p.id === id);
    if (index === -1) return false;
    productsStore.splice(index, 1);
    return true;
  }

  async getBrands(): Promise<string[]> {
    const brands = new Set(productsStore.map((p) => p.brand));
    return Array.from(brands).sort();
  }
}

// ------------------------------------------------------------------------------
// MockCategoryRepository
// ------------------------------------------------------------------------------
export class MockCategoryRepository implements ICategoryRepository {
  async listActive(): Promise<Category[]> {
    return categoriesStore
      .filter((c) => !c.isArchived)
      .map((c) => ({
        ...c,
        productCount: productsStore.filter((p) => p.categoryId === c.id && p.publicationStatus === 'published').length,
      }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async listAll(): Promise<Category[]> {
    return categoriesStore
      .map((c) => ({
        ...c,
        productCount: productsStore.filter((p) => p.categoryId === c.id).length,
      }))
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async getBySlug(slug: string): Promise<Category | null> {
    const item = categoriesStore.find((c) => c.slug === slug);
    return item ? { ...item } : null;
  }

  async getById(id: string): Promise<Category | null> {
    const item = categoriesStore.find((c) => c.id === id);
    return item ? { ...item } : null;
  }

  async create(data: Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'productCount'>): Promise<Category> {
    const now = new Date().toISOString();
    const newCat: Category = {
      ...data,
      id: `c-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    categoriesStore.push(newCat);
    return newCat;
  }

  async update(id: string, data: Partial<Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'productCount'>>): Promise<Category> {
    const index = categoriesStore.findIndex((c) => c.id === id);
    if (index === -1) throw new Error('Category not found');
    const updated: Category = {
      ...categoriesStore[index]!,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    categoriesStore[index] = updated;
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    // Check if products exist in category
    const hasProducts = productsStore.some((p) => p.categoryId === id);
    if (hasProducts) {
      throw new Error('Cannot delete category: products are assigned to it. Archive it instead.');
    }
    const index = categoriesStore.findIndex((c) => c.id === id);
    if (index === -1) return false;
    categoriesStore.splice(index, 1);
    return true;
  }
}

// ------------------------------------------------------------------------------
// MockEnquiryRepository
// ------------------------------------------------------------------------------
export class MockEnquiryRepository implements IEnquiryRepository {
  async create(enquiryData: Omit<Enquiry, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'internalNotes'>): Promise<Enquiry> {
    const now = new Date().toISOString();
    const newEnquiry: Enquiry = {
      ...enquiryData,
      id: `enq-${Date.now()}`,
      status: 'new',
      createdAt: now,
      updatedAt: now,
    };
    enquiriesStore.unshift(newEnquiry);
    return newEnquiry;
  }

  async list(filter?: EnquiryFilter): Promise<PaginatedResult<Enquiry>> {
    let items = [...enquiriesStore];

    if (filter?.status) {
      items = items.filter((e) => e.status === filter.status);
    }
    if (filter?.type) {
      items = items.filter((e) => e.enquiryType === filter.type);
    }
    if (filter?.search) {
      const q = filter.search.toLowerCase();
      items = items.filter(
        (e) =>
          e.customerName.toLowerCase().includes(q) ||
          e.customerPhone.includes(q) ||
          (e.customerEmail && e.customerEmail.toLowerCase().includes(q)) ||
          e.description.toLowerCase().includes(q)
      );
    }

    const total = items.length;
    const page = filter?.page ?? 1;
    const pageSize = filter?.pageSize ?? 10;
    const startIndex = (page - 1) * pageSize;

    return {
      items: items.slice(startIndex, startIndex + pageSize),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async getById(id: string): Promise<Enquiry | null> {
    const item = enquiriesStore.find((e) => e.id === id);
    return item ? { ...item } : null;
  }

  async updateStatus(id: string, status: EnquiryStatus, internalNotes?: string): Promise<Enquiry> {
    const index = enquiriesStore.findIndex((e) => e.id === id);
    if (index === -1) throw new Error('Enquiry not found');
    const updated: Enquiry = {
      ...enquiriesStore[index]!,
      status,
      internalNotes: internalNotes !== undefined ? internalNotes : enquiriesStore[index]!.internalNotes,
      updatedAt: new Date().toISOString(),
    };
    enquiriesStore[index] = updated;
    return updated;
  }

  async listByCustomer(userId: string): Promise<Enquiry[]> {
    return enquiriesStore.filter((e) => e.customerUserId === userId);
  }
}

// ------------------------------------------------------------------------------
// MockReviewRepository
// ------------------------------------------------------------------------------
export class MockReviewRepository implements IReviewRepository {
  async listApproved(): Promise<Review[]> {
    return reviewsStore.filter((r) => r.status === 'approved');
  }

  async listAll(status?: ReviewStatus): Promise<Review[]> {
    if (status) {
      return reviewsStore.filter((r) => r.status === status);
    }
    return [...reviewsStore];
  }

  async submit(reviewData: Omit<Review, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'ownerResponse' | 'ownerResponseBy' | 'ownerResponseAt'>): Promise<Review> {
    const now = new Date().toISOString();
    const newReview: Review = {
      ...reviewData,
      id: `rev-${Date.now()}`,
      status: 'pending', // Guaranteed pending state until admin approves
      createdAt: now,
      updatedAt: now,
    };
    reviewsStore.unshift(newReview);
    return newReview;
  }

  async moderate(id: string, status: ReviewStatus, ownerResponse?: string, ownerResponseBy?: string): Promise<Review> {
    const index = reviewsStore.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('Review not found');
    const updated: Review = {
      ...reviewsStore[index]!,
      status,
      ownerResponse: ownerResponse !== undefined ? ownerResponse : reviewsStore[index]!.ownerResponse,
      ownerResponseBy: ownerResponseBy !== undefined ? ownerResponseBy : reviewsStore[index]!.ownerResponseBy,
      ownerResponseAt: ownerResponse ? new Date().toISOString() : reviewsStore[index]!.ownerResponseAt,
      updatedAt: new Date().toISOString(),
    };
    reviewsStore[index] = updated;
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    const index = reviewsStore.findIndex((r) => r.id === id);
    if (index === -1) return false;
    reviewsStore.splice(index, 1);
    return true;
  }
}

// ------------------------------------------------------------------------------
// MockCustomerAccessRepository
// ------------------------------------------------------------------------------
export class MockCustomerAccessRepository implements ICustomerAccessRepository {
  async listAuthorizations(): Promise<CustomerPriceAuthorization[]> {
    return [...authorizationsStore];
  }

  async checkStatus(email: string, userId?: string): Promise<boolean> {
    const item = authorizationsStore.find(
      (a) => (a.customerEmail.toLowerCase() === email.toLowerCase() || (userId && a.userId === userId)) && a.isAuthorized
    );
    return Boolean(item && !item.revokedAt);
  }

  async requestAccess(email: string, userId: string, notes?: string): Promise<void> {
    const normalized = email.toLowerCase().trim();
    const existing = authorizationsStore.find((a) => a.customerEmail.toLowerCase() === normalized);
    if (existing) return;

    const now = new Date().toISOString();
    authorizationsStore.unshift({
      id: `auth-${Date.now()}`,
      customerEmail: normalized,
      userId,
      isAuthorized: false,
      notes: notes || 'Requested access via Client Portal',
      createdAt: now,
      updatedAt: now,
    });
  }

  async grantAccess(email: string, notes?: string, grantedBy?: string): Promise<CustomerPriceAuthorization> {
    const existing = authorizationsStore.find((a) => a.customerEmail.toLowerCase() === email.toLowerCase());
    const now = new Date().toISOString();

    if (existing) {
      existing.isAuthorized = true;
      existing.notes = notes || existing.notes;
      existing.grantedBy = grantedBy || existing.grantedBy;
      existing.grantedAt = now;
      existing.revokedAt = undefined;
      existing.updatedAt = now;
      return { ...existing };
    }

    const newAuth: CustomerPriceAuthorization = {
      id: `auth-${Date.now()}`,
      customerEmail: email,
      isAuthorized: true,
      notes,
      grantedBy,
      grantedAt: now,
      createdAt: now,
      updatedAt: now,
    };
    authorizationsStore.push(newAuth);
    return newAuth;
  }

  async revokeAccess(id: string): Promise<boolean> {
    const item = authorizationsStore.find((a) => a.id === id);
    if (!item) return false;
    item.isAuthorized = false;
    item.revokedAt = new Date().toISOString();
    item.updatedAt = new Date().toISOString();
    return true;
  }
}

// ------------------------------------------------------------------------------
// MockAdminRepository
// ------------------------------------------------------------------------------
export class MockAdminRepository implements IAdminRepository {
  async listAdmins(): Promise<Administrator[]> {
    return [...adminsStore];
  }

  async isAdmin(userId: string): Promise<boolean> {
    return adminsStore.some((a) => a.userId === userId && a.isActive);
  }

  async inviteAdmin(email: string, displayName: string): Promise<Administrator> {
    const now = new Date().toISOString();
    const newAdmin: Administrator = {
      id: `adm-${Date.now()}`,
      userId: `u-adm-${Date.now()}`,
      email,
      displayName,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    adminsStore.push(newAdmin);
    await this.recordAuditLog('INVITE_ADMIN', 'administrators', newAdmin.id, { email, displayName });
    return newAdmin;
  }

  /**
   * Enforces Mandatory Invariant: Atomic Last-Admin Check
   */
  async removeAdmin(adminId: string): Promise<boolean> {
    const activeAdmins = adminsStore.filter((a) => a.isActive);
    if (activeAdmins.length <= 1) {
      throw new Error('INVARIANT_VIOLATION: Cannot remove or deactivate the last active administrator.');
    }

    const index = adminsStore.findIndex((a) => a.id === adminId);
    if (index === -1) return false;

    // Check if the one being removed is active
    if (adminsStore[index]!.isActive && activeAdmins.length <= 1) {
      throw new Error('INVARIANT_VIOLATION: Cannot remove or deactivate the last active administrator.');
    }

    const removed = adminsStore.splice(index, 1)[0]!;
    await this.recordAuditLog('REMOVE_ADMIN', 'administrators', adminId, { email: removed.email });
    return true;
  }

  async listAuditLogs(limit = 50): Promise<AdminAuditLog[]> {
    return auditLogsStore.slice(0, limit);
  }

  async recordAuditLog(action: string, targetResource: string, resourceId?: string, details?: Record<string, unknown>): Promise<void> {
    auditLogsStore.unshift({
      id: `log-${Date.now()}`,
      adminUserId: currentAuthContext.userId || 'system',
      action,
      targetResource,
      resourceId,
      details,
      createdAt: new Date().toISOString(),
    });
  }
}

// ------------------------------------------------------------------------------
// MockBusinessSettingsRepository
// ------------------------------------------------------------------------------
export class MockBusinessSettingsRepository implements IBusinessSettingsRepository {
  async getContactInfo(): Promise<BusinessContactSettings> {
    return { ...contactSettingsStore };
  }

  async getOperatingHours(): Promise<OperatingHoursSettings> {
    return { ...operatingHoursStore };
  }

  async getCctvCatalog(): Promise<CctvServicesCatalogSettings> {
    return { ...cctvCatalogStore };
  }

  async updateSettings(key: string, value: Record<string, unknown>): Promise<void> {
    if (key === 'contact_info') {
      contactSettingsStore = { ...contactSettingsStore, ...(value as unknown as BusinessContactSettings) };
    } else if (key === 'operating_hours') {
      operatingHoursStore = { ...operatingHoursStore, ...(value as unknown as OperatingHoursSettings) };
    } else if (key === 'cctv_services_catalog') {
      cctvCatalogStore = { ...cctvCatalogStore, ...(value as unknown as CctvServicesCatalogSettings) };
    }
  }
}
