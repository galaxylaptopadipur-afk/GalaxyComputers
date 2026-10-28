// ==============================================================================
// GALAXY COMPUTERS — CORE DOMAIN TYPES
// ==============================================================================

export type ProductAvailability = 'in_stock' | 'out_of_stock' | 'on_request' | 'discontinued';
export type ProductPublication = 'draft' | 'published' | 'hidden' | 'archived';
export type PriceVisibility = 'public' | 'restricted' | 'hidden';

export interface ProductSpecification {
  group?: string;
  key: string;
  value: string | number | boolean;
  unit?: string | null;
  type: 'text' | 'number' | 'boolean';
  order: number;
}

export interface ProductImage {
  id: string;
  productId: string;
  storagePath: string;
  publicUrl: string;
  altText: string;
  displayOrder: number;
  isPrimary: boolean;
  fileSizeBytes?: number;
  mimeType?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  model?: string;
  categoryId: string;
  categoryName?: string;
  shortDescription: string;
  fullDescription: string;
  availabilityStatus: ProductAvailability;
  publicationStatus: ProductPublication;
  price: number | null;
  priceVisibility: PriceVisibility;
  isPriceRestricted?: boolean;
  isPriceHidden?: boolean;
  isFeatured: boolean;
  specifications: ProductSpecification[];
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  displayOrder: number;
  isArchived: boolean;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export type EnquiryType = 'product' | 'cctv' | 'general';
export type EnquiryStatus = 'new' | 'contacted' | 'negotiating' | 'converted' | 'closed' | 'spam';
export type PreferredContactMethod = 'phone' | 'whatsapp' | 'email';

export interface Enquiry {
  id: string;
  enquiryType: EnquiryType;
  productId?: string;
  productName?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  areaLocation?: string; // e.g. "Sector 1, Gandhidham", "Adipur", "DC-5"
  serviceType?: string;  // e.g. "Complete CCTV Installation", "DVR Hard Disk Upgrade"
  description: string;
  preferredContactMethod: PreferredContactMethod;
  status: EnquiryStatus;
  internalNotes?: string;
  customerUserId?: string;
  createdAt: string;
  updatedAt: string;
}

export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'hidden';

export interface Review {
  id: string;
  customerName: string;
  rating: number; // 1 to 5
  reviewText: string;
  customerEmail?: string;
  status: ReviewStatus;
  ownerResponse?: string;
  ownerResponseBy?: string;
  ownerResponseAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerPriceAuthorization {
  id: string;
  customerEmail: string;
  userId?: string;
  isAuthorized: boolean;
  notes?: string;
  grantedBy?: string;
  grantedAt?: string;
  revokedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Administrator {
  id: string;
  userId: string;
  email: string;
  displayName: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAuditLog {
  id: string;
  adminUserId: string;
  action: string;
  targetResource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: string;
}

export interface BusinessContactSettings {
  business_name: string;
  tagline: string;
  owner_display_name: string;
  phone: string;
  whatsapp: string;
  email: string;
  address_line1: string;
  address_line2: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  country: string;
  google_maps_url: string;
}

export interface OperatingHoursSettings {
  monday_saturday: string;
  sunday: string;
  lunch_break?: string;
}

export interface CctvServiceItem {
  title: string;
  description: string;
  icon: string;
}

export interface CctvServicesCatalogSettings {
  hero_headline: string;
  hero_subheading: string;
  services: CctvServiceItem[];
}

export interface UserSession {
  user: {
    id: string;
    email: string;
    displayName?: string;
  } | null;
  isAdmin: boolean;
  isAuthorizedCustomer: boolean;
  isLoading: boolean;
}
