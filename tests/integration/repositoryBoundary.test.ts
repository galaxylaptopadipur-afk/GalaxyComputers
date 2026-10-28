import { describe, it, expect } from 'vitest';
import {
  productRepository,
  categoryRepository,
  enquiryRepository,
  reviewRepository,
  customerAccessRepository,
  adminRepository,
  businessSettingsRepository,
} from '@/lib/database/repositories';
import { storageService } from '@/lib/storage/storageService';
import { authService } from '@/lib/auth/authService';

describe('Hexagonal Architecture & Repository Boundaries', () => {
  it('exposes conforming IProductRepository interface methods', () => {
    expect(typeof productRepository.listPublished).toBe('function');
    expect(typeof productRepository.getBySlug).toBe('function');
    expect(typeof productRepository.getById).toBe('function');
    expect(typeof productRepository.listAdmin).toBe('function');
    expect(typeof productRepository.create).toBe('function');
    expect(typeof productRepository.update).toBe('function');
    expect(typeof productRepository.delete).toBe('function');
    expect(typeof productRepository.getBrands).toBe('function');
  });

  it('exposes conforming ICategoryRepository interface methods', () => {
    expect(typeof categoryRepository.listActive).toBe('function');
    expect(typeof categoryRepository.listAll).toBe('function');
    expect(typeof categoryRepository.getBySlug).toBe('function');
    expect(typeof categoryRepository.create).toBe('function');
    expect(typeof categoryRepository.update).toBe('function');
    expect(typeof categoryRepository.delete).toBe('function');
  });

  it('exposes conforming IEnquiryRepository interface methods', () => {
    expect(typeof enquiryRepository.create).toBe('function');
    expect(typeof enquiryRepository.list).toBe('function');
    expect(typeof enquiryRepository.getById).toBe('function');
    expect(typeof enquiryRepository.updateStatus).toBe('function');
    expect(typeof enquiryRepository.listByCustomer).toBe('function');
  });

  it('exposes conforming IReviewRepository interface methods', () => {
    expect(typeof reviewRepository.listApproved).toBe('function');
    expect(typeof reviewRepository.listAll).toBe('function');
    expect(typeof reviewRepository.submit).toBe('function');
    expect(typeof reviewRepository.moderate).toBe('function');
    expect(typeof reviewRepository.delete).toBe('function');
  });

  it('exposes conforming ICustomerAccessRepository interface methods', () => {
    expect(typeof customerAccessRepository.listAuthorizations).toBe('function');
    expect(typeof customerAccessRepository.checkStatus).toBe('function');
    expect(typeof customerAccessRepository.grantAccess).toBe('function');
    expect(typeof customerAccessRepository.revokeAccess).toBe('function');
  });

  it('exposes conforming IAdminRepository interface methods', () => {
    expect(typeof adminRepository.listAdmins).toBe('function');
    expect(typeof adminRepository.isAdmin).toBe('function');
    expect(typeof adminRepository.inviteAdmin).toBe('function');
    expect(typeof adminRepository.removeAdmin).toBe('function');
    expect(typeof adminRepository.listAuditLogs).toBe('function');
  });

  it('exposes conforming IBusinessSettingsRepository interface methods', () => {
    expect(typeof businessSettingsRepository.getContactInfo).toBe('function');
    expect(typeof businessSettingsRepository.getOperatingHours).toBe('function');
    expect(typeof businessSettingsRepository.getCctvCatalog).toBe('function');
    expect(typeof businessSettingsRepository.updateSettings).toBe('function');
  });

  it('exposes conforming IStorageService interface methods', () => {
    expect(typeof storageService.uploadImage).toBe('function');
    expect(typeof storageService.deleteImage).toBe('function');
    expect(typeof storageService.getPublicUrl).toBe('function');
  });

  it('exposes conforming IAuthService interface methods', () => {
    expect(typeof authService.getCurrentUser).toBe('function');
    expect(typeof authService.signIn).toBe('function');
    expect(typeof authService.signUp).toBe('function');
    expect(typeof authService.signOut).toBe('function');
    expect(typeof authService.onAuthStateChange).toBe('function');
  });
});
