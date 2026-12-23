import { supabase, isSupabaseConfigured } from './SupabaseClient';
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

// Helper to map DB row to Product domain model
function mapProductRow(row: any, images: any[] = []): Product {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    brand: row.brand,
    model: row.model ?? undefined,
    categoryId: row.category_id,
    categoryName: row.categories?.name,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    availabilityStatus: row.availability_status,
    publicationStatus: row.publication_status,
    price: row.price !== null && row.price !== undefined ? Number(row.price) : null,
    priceVisibility: row.price_visibility,
    isPriceRestricted: Boolean(row.is_price_restricted),
    isPriceHidden: Boolean(row.is_price_hidden),
    isFeatured: Boolean(row.is_featured),
    specifications: Array.isArray(row.specifications) ? row.specifications : [],
    images: images.map((img) => ({
      id: img.id,
      productId: img.product_id,
      storagePath: img.storage_path,
      publicUrl: img.public_url,
      altText: img.alt_text ?? '',
      displayOrder: img.display_order ?? 0,
      isPrimary: Boolean(img.is_primary),
      fileSizeBytes: img.file_size_bytes,
      mimeType: img.mime_type,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SupabaseProductRepository implements IProductRepository {
  async listPublished(filter?: ProductFilter): Promise<PaginatedResult<Product>> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');

    let query = supabase
      .from('products_public_view')
      .select('*, categories(name), product_images(*)', { count: 'exact' });

    if (filter?.categoryId) {
      query = query.eq('category_id', filter.categoryId);
    }
    if (filter?.brand) {
      query = query.ilike('brand', filter.brand);
    }
    if (filter?.availability) {
      query = query.eq('availability_status', filter.availability);
    }
    if (filter?.isFeatured !== undefined) {
      query = query.eq('is_featured', filter.isFeatured);
    }
    if (filter?.search) {
      query = query.or(`name.ilike.%${filter.search}%,brand.ilike.%${filter.search}%,short_description.ilike.%${filter.search}%`);
    }

    if (filter?.sortBy) {
      switch (filter.sortBy) {
        case 'name_asc':
          query = query.order('name', { ascending: true });
          break;
        case 'name_desc':
          query = query.order('name', { ascending: false });
          break;
        case 'price_asc':
          query = query.order('price', { ascending: true, nullsFirst: false });
          break;
        case 'price_desc':
          query = query.order('price', { ascending: false, nullsFirst: false });
          break;
        case 'newest':
        default:
          query = query.order('created_at', { ascending: false });
          break;
      }
    } else {
      query = query.order('created_at', { ascending: false });
    }

    const page = filter?.page ?? 1;
    const pageSize = filter?.pageSize ?? 12;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await query.range(from, to);
    if (error) throw new Error(error.message);

    const items = (data || []).map((row: any) => mapProductRow(row, row.product_images || []));
    const total = count ?? items.length;

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async getBySlug(slug: string): Promise<Product | null> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');

    const { data, error } = await supabase
      .from('products_public_view')
      .select('*, categories(name), product_images(*)')
      .eq('slug', slug)
      .single();

    if (error || !data) return null;
    return mapProductRow(data, data.product_images || []);
  }

  async getById(id: string): Promise<Product | null> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');

    const { data, error } = await supabase
      .from('products')
      .select('*, categories(name), product_images(*)')
      .eq('id', id)
      .single();

    if (error || !data) return null;
    return mapProductRow(data, data.product_images || []);
  }

  async listAdmin(filter?: ProductFilter): Promise<PaginatedResult<Product>> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');

    let query = supabase
      .from('products')
      .select('*, categories(name), product_images(*)', { count: 'exact' });

    if (filter?.categoryId) {
      query = query.eq('category_id', filter.categoryId);
    }
    if (filter?.brand) {
      query = query.ilike('brand', filter.brand);
    }
    if (filter?.availability) {
      query = query.eq('availability_status', filter.availability);
    }
    if (filter?.publicationStatus) {
      query = query.eq('publication_status', filter.publicationStatus);
    }
    if (filter?.search) {
      query = query.or(`name.ilike.%${filter.search}%,brand.ilike.%${filter.search}%,slug.ilike.%${filter.search}%`);
    }

    query = query.order('created_at', { ascending: false });

    const page = filter?.page ?? 1;
    const pageSize = filter?.pageSize ?? 10;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await query.range(from, to);
    if (error) throw new Error(error.message);

    const items = (data || []).map((row: any) => mapProductRow(row, row.product_images || []));
    const total = count ?? items.length;

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async create(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');

    const insertPayload = {
      name: productData.name,
      slug: productData.slug,
      brand: productData.brand,
      model: productData.model,
      category_id: productData.categoryId,
      short_description: productData.shortDescription,
      full_description: productData.fullDescription,
      availability_status: productData.availabilityStatus,
      publication_status: productData.publicationStatus,
      price: productData.price,
      price_visibility: productData.priceVisibility,
      is_featured: productData.isFeatured,
      specifications: productData.specifications,
    };

    const { data, error } = await supabase.from('products').insert([insertPayload]).select().single();
    if (error) throw new Error(error.message);

    // Insert images if present
    if (productData.images && productData.images.length > 0) {
      const imagePayloads = productData.images.map((img, idx) => ({
        product_id: data.id,
        storage_path: img.storagePath,
        public_url: img.publicUrl,
        alt_text: img.altText || '',
        display_order: idx + 1,
        is_primary: idx === 0,
      }));
      await supabase.from('product_images').insert(imagePayloads);
    }

    return mapProductRow(data, productData.images);
  }

  async update(id: string, productData: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Product> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');

    const updatePayload: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };
    if (productData.name !== undefined) updatePayload.name = productData.name;
    if (productData.slug !== undefined) updatePayload.slug = productData.slug;
    if (productData.brand !== undefined) updatePayload.brand = productData.brand;
    if (productData.model !== undefined) updatePayload.model = productData.model;
    if (productData.categoryId !== undefined) updatePayload.category_id = productData.categoryId;
    if (productData.shortDescription !== undefined) updatePayload.short_description = productData.shortDescription;
    if (productData.fullDescription !== undefined) updatePayload.full_description = productData.fullDescription;
    if (productData.availabilityStatus !== undefined) updatePayload.availability_status = productData.availabilityStatus;
    if (productData.publicationStatus !== undefined) updatePayload.publication_status = productData.publicationStatus;
    if (productData.price !== undefined) updatePayload.price = productData.price;
    if (productData.priceVisibility !== undefined) updatePayload.price_visibility = productData.priceVisibility;
    if (productData.isFeatured !== undefined) updatePayload.is_featured = productData.isFeatured;
    if (productData.specifications !== undefined) updatePayload.specifications = productData.specifications;

    const { data, error } = await supabase.from('products').update(updatePayload).eq('id', id).select().single();
    if (error) throw new Error(error.message);

    return mapProductRow(data);
  }

  async delete(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return true;
  }

  async getBrands(): Promise<string[]> {
    if (!isSupabaseConfigured) return [];
    const { data } = await supabase.from('products').select('brand');
    if (!data) return [];
    const brands = new Set(data.map((r: any) => r.brand));
    return Array.from(brands).sort();
  }
}

export class SupabaseCategoryRepository implements ICategoryRepository {
  async listActive(): Promise<Category[]> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('is_archived', false)
      .order('display_order', { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []).map((row: any) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      displayOrder: row.display_order,
      isArchived: row.is_archived,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async listAll(): Promise<Category[]> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.from('categories').select('*').order('display_order', { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []).map((row: any) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      displayOrder: row.display_order,
      isArchived: row.is_archived,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async getBySlug(slug: string): Promise<Category | null> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.from('categories').select('*').eq('slug', slug).single();
    if (error || !data) return null;
    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      displayOrder: data.display_order,
      isArchived: data.is_archived,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async getById(id: string): Promise<Category | null> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.from('categories').select('*').eq('id', id).single();
    if (error || !data) return null;
    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      displayOrder: data.display_order,
      isArchived: data.is_archived,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async create(category: Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'productCount'>): Promise<Category> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase
      .from('categories')
      .insert([
        {
          name: category.name,
          slug: category.slug,
          description: category.description,
          display_order: category.displayOrder,
          is_archived: category.isArchived,
        },
      ])
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      displayOrder: data.display_order,
      isArchived: data.is_archived,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async update(id: string, category: Partial<Omit<Category, 'id' | 'createdAt' | 'updatedAt' | 'productCount'>>): Promise<Category> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase
      .from('categories')
      .update({
        ...(category.name && { name: category.name }),
        ...(category.slug && { slug: category.slug }),
        ...(category.description !== undefined && { description: category.description }),
        ...(category.displayOrder !== undefined && { display_order: category.displayOrder }),
        ...(category.isArchived !== undefined && { is_archived: category.isArchived }),
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      displayOrder: data.display_order,
      isArchived: data.is_archived,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async delete(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return true;
  }
}

export class SupabaseEnquiryRepository implements IEnquiryRepository {
  async create(enquiry: Omit<Enquiry, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'internalNotes'>): Promise<Enquiry> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');

    // Attach authenticated user ID automatically if logged in (so they can view their own enquiries)
    let customerUserId = enquiry.customerUserId || null;
    if (!customerUserId) {
      const { data: authData } = await supabase.auth.getUser();
      customerUserId = authData?.user?.id || null;
    }

    // Do NOT chain .select() here: PostgreSQL INSERT...RETURNING checks SELECT RLS,
    // which intentionally blocks anonymous visitors from reading enquiries.
    const { error } = await supabase
      .from('enquiries')
      .insert([
        {
          enquiry_type: enquiry.enquiryType,
          product_id: enquiry.productId || null,
          customer_name: enquiry.customerName,
          customer_phone: enquiry.customerPhone,
          customer_email: enquiry.customerEmail || null,
          area_location: enquiry.areaLocation || null,
          service_type: enquiry.serviceType || null,
          description: enquiry.description,
          preferred_contact_method: enquiry.preferredContactMethod,
          customer_user_id: customerUserId,
          status: 'new',
        },
      ]);
    if (error) throw new Error(error.message);

    const now = new Date().toISOString();
    return {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `enq-${Date.now()}`,
      enquiryType: enquiry.enquiryType,
      productId: enquiry.productId,
      customerName: enquiry.customerName,
      customerPhone: enquiry.customerPhone,
      customerEmail: enquiry.customerEmail,
      areaLocation: enquiry.areaLocation,
      serviceType: enquiry.serviceType,
      description: enquiry.description,
      preferredContactMethod: enquiry.preferredContactMethod,
      status: 'new',
      customerUserId: customerUserId || undefined,
      createdAt: now,
      updatedAt: now,
    };
  }

  async list(filter?: EnquiryFilter): Promise<PaginatedResult<Enquiry>> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');

    let query = supabase.from('enquiries').select('*, products(name)', { count: 'exact' });

    if (filter?.status) query = query.eq('status', filter.status);
    if (filter?.type) query = query.eq('enquiry_type', filter.type);
    if (filter?.search) {
      query = query.or(`customer_name.ilike.%${filter.search}%,customer_phone.ilike.%${filter.search}%,description.ilike.%${filter.search}%`);
    }

    query = query.order('created_at', { ascending: false });

    const page = filter?.page ?? 1;
    const pageSize = filter?.pageSize ?? 10;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await query.range(from, to);
    if (error) throw new Error(error.message);

    const items: Enquiry[] = (data || []).map((row: any) => ({
      id: row.id,
      enquiryType: row.enquiry_type,
      productId: row.product_id,
      productName: row.products?.name,
      customerName: row.customer_name,
      customerPhone: row.customer_phone,
      customerEmail: row.customer_email,
      areaLocation: row.area_location,
      serviceType: row.service_type,
      description: row.description,
      preferredContactMethod: row.preferred_contact_method,
      status: row.status,
      internalNotes: row.internal_notes,
      customerUserId: row.customer_user_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    const total = count ?? items.length;
    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize) || 1,
    };
  }

  async getById(id: string): Promise<Enquiry | null> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase.from('enquiries').select('*, products(name)').eq('id', id).single();
    if (error || !data) return null;
    return {
      id: data.id,
      enquiryType: data.enquiry_type,
      productId: data.product_id,
      productName: data.products?.name,
      customerName: data.customer_name,
      customerPhone: data.customer_phone,
      customerEmail: data.customer_email,
      areaLocation: data.area_location,
      serviceType: data.service_type,
      description: data.description,
      preferredContactMethod: data.preferred_contact_method,
      status: data.status,
      internalNotes: data.internal_notes,
      customerUserId: data.customer_user_id,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async updateStatus(id: string, status: EnquiryStatus, internalNotes?: string): Promise<Enquiry> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const updatePayload: Record<string, any> = {
      status,
      updated_at: new Date().toISOString(),
    };
    if (internalNotes !== undefined) updatePayload.internal_notes = internalNotes;

    const { data, error } = await supabase.from('enquiries').update(updatePayload).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      enquiryType: data.enquiry_type,
      productId: data.product_id,
      customerName: data.customer_name,
      customerPhone: data.customer_phone,
      customerEmail: data.customer_email,
      areaLocation: data.area_location,
      serviceType: data.service_type,
      description: data.description,
      preferredContactMethod: data.preferred_contact_method,
      status: data.status,
      internalNotes: data.internal_notes,
      customerUserId: data.customer_user_id,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async listByCustomer(userId: string): Promise<Enquiry[]> {
    if (!isSupabaseConfigured) return [];
    const { data } = await supabase
      .from('enquiries')
      .select('*, products(name)')
      .eq('customer_user_id', userId)
      .order('created_at', { ascending: false });
    return (data || []).map((row: any) => ({
      id: row.id,
      enquiryType: row.enquiry_type,
      productId: row.product_id,
      productName: row.products?.name,
      customerName: row.customer_name,
      customerPhone: row.customer_phone,
      customerEmail: row.customer_email,
      areaLocation: row.area_location,
      serviceType: row.service_type,
      description: row.description,
      preferredContactMethod: row.preferred_contact_method,
      status: row.status,
      internalNotes: row.internal_notes,
      customerUserId: row.customer_user_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }
}

export class SupabaseReviewRepository implements IReviewRepository {
  async listApproved(): Promise<Review[]> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((row: any) => ({
      id: row.id,
      customerName: row.customer_name,
      rating: row.rating,
      reviewText: row.review_text,
      customerEmail: row.customer_email,
      status: row.status,
      ownerResponse: row.owner_response,
      ownerResponseBy: row.owner_response_by,
      ownerResponseAt: row.owner_response_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async listAll(status?: ReviewStatus): Promise<Review[]> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    let query = supabase.from('reviews').select('*').order('created_at', { ascending: false });
    if (status) query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []).map((row: any) => ({
      id: row.id,
      customerName: row.customer_name,
      rating: row.rating,
      reviewText: row.review_text,
      customerEmail: row.customer_email,
      status: row.status,
      ownerResponse: row.owner_response,
      ownerResponseBy: row.owner_response_by,
      ownerResponseAt: row.owner_response_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async submit(review: Omit<Review, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'ownerResponse' | 'ownerResponseBy' | 'ownerResponseAt'>): Promise<Review> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    // Do NOT chain .select() here: pending reviews are intentionally hidden from public SELECT RLS.
    const { error } = await supabase
      .from('reviews')
      .insert([
        {
          customer_name: review.customerName,
          rating: review.rating,
          review_text: review.reviewText,
          customer_email: review.customerEmail || null,
          status: 'pending',
        },
      ]);
    if (error) throw new Error(error.message);

    const now = new Date().toISOString();
    return {
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `rev-${Date.now()}`,
      customerName: review.customerName,
      rating: review.rating,
      reviewText: review.reviewText,
      customerEmail: review.customerEmail,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
  }

  async moderate(id: string, status: ReviewStatus, ownerResponse?: string, ownerResponseBy?: string): Promise<Review> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const payload: Record<string, any> = {
      status,
      updated_at: new Date().toISOString(),
    };
    if (ownerResponse !== undefined) {
      payload.owner_response = ownerResponse;
      payload.owner_response_by = ownerResponseBy || null;
      payload.owner_response_at = ownerResponse ? new Date().toISOString() : null;
    }

    const { data, error } = await supabase.from('reviews').update(payload).eq('id', id).select().single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      customerName: data.customer_name,
      rating: data.rating,
      reviewText: data.review_text,
      customerEmail: data.customer_email,
      status: data.status,
      ownerResponse: data.owner_response,
      ownerResponseBy: data.owner_response_by,
      ownerResponseAt: data.owner_response_at,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async delete(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return true;
  }
}

export class SupabaseCustomerAccessRepository implements ICustomerAccessRepository {
  async listAuthorizations(): Promise<CustomerPriceAuthorization[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase.from('customer_price_authorizations').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((row: any) => ({
      id: row.id,
      customerEmail: row.customer_email,
      userId: row.user_id,
      isAuthorized: row.is_authorized,
      notes: row.notes,
      grantedBy: row.granted_by,
      grantedAt: row.granted_at,
      revokedAt: row.revoked_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async checkStatus(email: string, userId?: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    let query = supabase
      .from('customer_price_authorizations')
      .select('is_authorized, revoked_at')
      .eq('is_authorized', true)
      .is('revoked_at', null);

    if (userId) {
      query = query.or(`user_id.eq.${userId},customer_email.ilike.${email}`);
    } else {
      query = query.ilike('customer_email', email);
    }

    const { data } = await query;
    return Boolean(data && data.length > 0);
  }

  async requestAccess(email: string, userId: string, notes?: string): Promise<void> {
    if (!isSupabaseConfigured) return;
    const normalizedEmail = email.toLowerCase().trim();
    // Do not overwrite an existing authorization or revocation; only create a pending request if none exists.
    const { data: existing } = await supabase
      .from('customer_price_authorizations')
      .select('id')
      .ilike('customer_email', normalizedEmail)
      .limit(1);

    if (existing && existing.length > 0) return;

    await supabase.from('customer_price_authorizations').insert([
      {
        customer_email: normalizedEmail,
        user_id: userId,
        is_authorized: false,
        notes: notes || 'Requested access via Client Portal',
      },
    ]);
  }

  async grantAccess(email: string, notes?: string, grantedBy?: string): Promise<CustomerPriceAuthorization> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from('customer_price_authorizations')
      .upsert(
        {
          customer_email: email.toLowerCase().trim(),
          is_authorized: true,
          notes,
          granted_by: grantedBy,
          granted_at: now,
          revoked_at: null,
          updated_at: now,
        },
        { onConflict: 'customer_email' }
      )
      .select()
      .single();

    if (error) throw new Error(error.message);
    return {
      id: data.id,
      customerEmail: data.customer_email,
      userId: data.user_id,
      isAuthorized: data.is_authorized,
      notes: data.notes,
      grantedBy: data.granted_by,
      grantedAt: data.granted_at,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async revokeAccess(id: string): Promise<boolean> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const now = new Date().toISOString();
    const { error } = await supabase
      .from('customer_price_authorizations')
      .update({ is_authorized: false, revoked_at: now, updated_at: now })
      .eq('id', id);
    if (error) throw new Error(error.message);
    return true;
  }
}

export class SupabaseAdminRepository implements IAdminRepository {
  async listAdmins(): Promise<Administrator[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase.from('administrators').select('*').order('created_at', { ascending: true });
    if (error) throw new Error(error.message);
    return (data || []).map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      email: row.email,
      displayName: row.display_name,
      isActive: row.is_active,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async isAdmin(userId: string): Promise<boolean> {
    if (!isSupabaseConfigured) return false;
    const { data } = await supabase
      .from('administrators')
      .select('id')
      .eq('user_id', userId)
      .eq('is_active', true);
    return Boolean(data && data.length > 0);
  }

  async inviteAdmin(email: string, displayName: string): Promise<Administrator> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    // In real flow, an invitation or auth user is created.
    // For schema insertion:
    const { data, error } = await supabase
      .from('administrators')
      .insert([
        {
          user_id: '00000000-0000-0000-0000-000000000000', // To be bound upon registration
          email,
          display_name: displayName,
          is_active: true,
        },
      ])
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      userId: data.user_id,
      email: data.email,
      displayName: data.display_name,
      isActive: data.is_active,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  /**
   * Protected by PostgreSQL Trigger 'trg_prevent_last_admin_removal'.
   * If this would leave zero active admins, Postgres raises exception.
   */
  async removeAdmin(adminId: string): Promise<boolean> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { error } = await supabase.from('administrators').delete().eq('id', adminId);
    if (error) throw new Error(error.message);
    return true;
  }

  async listAuditLogs(limit = 50): Promise<AdminAuditLog[]> {
    if (!isSupabaseConfigured) return [];
    const { data, error } = await supabase
      .from('admin_audit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return (data || []).map((row: any) => ({
      id: row.id,
      adminUserId: row.admin_user_id,
      action: row.action,
      targetResource: row.target_resource,
      resourceId: row.resource_id,
      details: row.details,
      ipAddress: row.ip_address,
      createdAt: row.created_at,
    }));
  }

  async recordAuditLog(action: string, targetResource: string, resourceId?: string, details?: Record<string, unknown>): Promise<void> {
    if (!isSupabaseConfigured) return;
    const user = (await supabase.auth.getUser()).data.user;
    await supabase.from('admin_audit_logs').insert([
      {
        admin_user_id: user?.id || '00000000-0000-0000-0000-000000000000',
        action,
        target_resource: targetResource,
        resource_id: resourceId,
        details: details || {},
      },
    ]);
  }
}

export class SupabaseBusinessSettingsRepository implements IBusinessSettingsRepository {
  async getContactInfo(): Promise<BusinessContactSettings> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data } = await supabase.from('business_settings').select('value').eq('key', 'contact_info').single();
    return data?.value || {};
  }

  async getOperatingHours(): Promise<OperatingHoursSettings> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data } = await supabase.from('business_settings').select('value').eq('key', 'operating_hours').single();
    return data?.value || {};
  }

  async getCctvCatalog(): Promise<CctvServicesCatalogSettings> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { data } = await supabase.from('business_settings').select('value').eq('key', 'cctv_services_catalog').single();
    return data?.value || {};
  }

  async updateSettings(key: string, value: Record<string, unknown>): Promise<void> {
    if (!isSupabaseConfigured) throw new Error('Supabase is not configured.');
    const { error } = await supabase
      .from('business_settings')
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);
  }
}
