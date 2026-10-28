import type {
  IProductRepository,
  ICategoryRepository,
  IEnquiryRepository,
  IReviewRepository,
  ICustomerAccessRepository,
  IAdminRepository,
  IBusinessSettingsRepository,
} from './interfaces';
import {
  MockProductRepository,
  MockCategoryRepository,
  MockEnquiryRepository,
  MockReviewRepository,
  MockCustomerAccessRepository,
  MockAdminRepository,
  MockBusinessSettingsRepository,
} from './mock/MockRepositories';
import {
  SupabaseProductRepository,
  SupabaseCategoryRepository,
  SupabaseEnquiryRepository,
  SupabaseReviewRepository,
  SupabaseCustomerAccessRepository,
  SupabaseAdminRepository,
  SupabaseBusinessSettingsRepository,
} from './supabase/SupabaseRepositories';
import { isSupabaseConfigured } from './supabase/SupabaseClient';

const forceMock = import.meta.env.VITE_ENABLE_MOCK_DATA === 'true' || !isSupabaseConfigured;

// Instantiated singletons
export const productRepository: IProductRepository = forceMock
  ? new MockProductRepository()
  : new SupabaseProductRepository();

export const categoryRepository: ICategoryRepository = forceMock
  ? new MockCategoryRepository()
  : new SupabaseCategoryRepository();

export const enquiryRepository: IEnquiryRepository = forceMock
  ? new MockEnquiryRepository()
  : new SupabaseEnquiryRepository();

export const reviewRepository: IReviewRepository = forceMock
  ? new MockReviewRepository()
  : new SupabaseReviewRepository();

export const customerAccessRepository: ICustomerAccessRepository = forceMock
  ? new MockCustomerAccessRepository()
  : new SupabaseCustomerAccessRepository();

export const adminRepository: IAdminRepository = forceMock
  ? new MockAdminRepository()
  : new SupabaseAdminRepository();

export const businessSettingsRepository: IBusinessSettingsRepository = forceMock
  ? new MockBusinessSettingsRepository()
  : new SupabaseBusinessSettingsRepository();

export const isUsingMockData = forceMock;
