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
  ProductAvailability,
  ProductPublication,
  EnquiryStatus,
  ReviewStatus,
} from '@/types';

export interface ProductFilter {
  categoryId?: string;
  brand?: string;
  availability?: ProductAvailability;
  publicationStatus?: ProductPublication;
  search?: string;
  isFeatured?: boolean;
  sortBy?: 'newest' | 'name_asc' | 'name_desc' | 'price_asc' | 'price_desc';
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface IProductRepository {
  listPublished(filter?: ProductFilter): Promise<PaginatedResult<Product>>;
  getBySlug(slug: string): Promise<Product | null>;
  getById(id: string): Promise<Product | null>;
  listAdmin(filter?: ProductFilter): Promise<PaginatedResult<Product>>;
  create(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product>;
  update(id: string, product: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Product>;
  delete(id: string): Promise<boolean>;
  getBrands(): Promise<string[]>;
}

export interface ICategoryRepository {
  listActive(): Promise<Category[]>;
  listAll(): Promise<Category[]>;
  getBySlug(slug: string): Promise<Category | null>;
  getById(id: string): Promise<Category | null>;
  create(category: Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'productCount'>): Promise<Category>;
  update(id: string, category: Partial<Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'productCount'>>): Promise<Category>;
  delete(id: string): Promise<boolean>;
}

export interface EnquiryFilter {
  status?: EnquiryStatus;
  type?: 'product' | 'cctv' | 'general';
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface IEnquiryRepository {
  create(enquiry: Omit<Enquiry, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'internalNotes'>): Promise<Enquiry>;
  list(filter?: EnquiryFilter): Promise<PaginatedResult<Enquiry>>;
  getById(id: string): Promise<Enquiry | null>;
  updateStatus(id: string, status: EnquiryStatus, internalNotes?: string): Promise<Enquiry>;
  listByCustomer(userId: string): Promise<Enquiry[]>;
}

export interface IReviewRepository {
  listApproved(): Promise<Review[]>;
  listAll(status?: ReviewStatus): Promise<Review[]>;
  submit(review: Omit<Review, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'ownerResponse' | 'ownerResponseBy' | 'ownerResponseAt'>): Promise<Review>;
  moderate(id: string, status: ReviewStatus, ownerResponse?: string, ownerResponseBy?: string): Promise<Review>;
  delete(id: string): Promise<boolean>;
}

export interface ICustomerAccessRepository {
  listAuthorizations(): Promise<CustomerPriceAuthorization[]>;
  checkStatus(email: string, userId?: string): Promise<boolean>;
  requestAccess(email: string, userId: string, notes?: string): Promise<void>;
  grantAccess(email: string, notes?: string, grantedBy?: string): Promise<CustomerPriceAuthorization>;
  revokeAccess(id: string): Promise<boolean>;
}

export interface IAdminRepository {
  listAdmins(): Promise<Administrator[]>;
  isAdmin(userId: string): Promise<boolean>;
  inviteAdmin(email: string, displayName: string): Promise<Administrator>;
  removeAdmin(adminId: string): Promise<boolean>;
  listAuditLogs(limit?: number): Promise<AdminAuditLog[]>;
  recordAuditLog(action: string, targetResource: string, resourceId?: string, details?: Record<string, unknown>): Promise<void>;
}

export interface IBusinessSettingsRepository {
  getContactInfo(): Promise<BusinessContactSettings>;
  getOperatingHours(): Promise<OperatingHoursSettings>;
  getCctvCatalog(): Promise<CctvServicesCatalogSettings>;
  updateSettings(key: string, value: Record<string, unknown>): Promise<void>;
}
