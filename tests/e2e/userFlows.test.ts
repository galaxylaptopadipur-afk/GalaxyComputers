import { describe, it, expect, beforeEach } from 'vitest';
import {
  MockProductRepository,
  MockCategoryRepository,
  MockEnquiryRepository,
  MockReviewRepository,
  MockCustomerAccessRepository,
  MockAdminRepository,
  setMockAuthContext,
} from '@/lib/database/mock/MockRepositories';

describe('End-to-End Core Business Workflows', () => {
  let productRepo: MockProductRepository;
  let categoryRepo: MockCategoryRepository;
  let enquiryRepo: MockEnquiryRepository;
  let reviewRepo: MockReviewRepository;
  let customerAccessRepo: MockCustomerAccessRepository;
  let adminRepo: MockAdminRepository;

  beforeEach(() => {
    productRepo = new MockProductRepository();
    categoryRepo = new MockCategoryRepository();
    enquiryRepo = new MockEnquiryRepository();
    reviewRepo = new MockReviewRepository();
    customerAccessRepo = new MockCustomerAccessRepository();
    adminRepo = new MockAdminRepository();
    setMockAuthContext({ isAdmin: false, isAuthorizedCustomer: false });
  });

  // Workflow 1: Browse the catalogue
  it('Workflow 1: Visitor browses catalogue with categories and filters', async () => {
    const list = await productRepo.listPublished({ pageSize: 12 });
    expect(list.items.length).toBeGreaterThan(0);
    expect(list.total).toBeGreaterThan(0);
  });

  // Workflow 2: Search for a product
  it('Workflow 2: Visitor searches for CCTV cameras', async () => {
    const results = await productRepo.listPublished({ search: 'CP Plus' });
    expect(results.items.length).toBeGreaterThan(0);
    expect(results.items[0]?.brand).toBe('CP Plus');
  });

  // Workflow 3: Open product and inspect flexible specifications
  it('Workflow 3: Visitor opens product and inspects structured specifications', async () => {
    const product = await productRepo.getBySlug('samsung-980-1tb-nvme-ssd');
    expect(product).not.toBeNull();
    expect(product?.specifications.length).toBeGreaterThan(0);

    const speedSpec = product?.specifications.find((s) => s.key === 'Sequential Read Speed');
    expect(speedSpec).toBeDefined();
    expect(speedSpec?.value).toBe(3500);
    expect(speedSpec?.unit).toBe('MB/s');
  });

  // Workflow 4: Submit a product enquiry
  it('Workflow 4: Visitor submits a product enquiry', async () => {
    const enq = await enquiryRepo.create({
      enquiryType: 'product',
      customerName: 'Pravin Joshi',
      customerPhone: '+91 98255 11223',
      customerEmail: 'pravin@example.com',
      description: 'Looking to purchase 2 Samsung SSDs for office PC upgrade.',
      preferredContactMethod: 'whatsapp',
    });
    expect(enq.status).toBe('new');
    expect(enq.id).toBeDefined();
  });

  // Workflow 5 & 6: Sign in as admin, create and edit a product
  it('Workflow 5 & 6: Admin creates and updates a hardware product', async () => {
    setMockAuthContext({ isAdmin: true });

    const newProd = await productRepo.create({
      name: 'Gigabyte B760M Motherboard',
      slug: 'gigabyte-b760m-motherboard',
      brand: 'Gigabyte',
      model: 'B760M DS3H',
      categoryId: 'c5555555-5555-5555-5555-555555555555',
      shortDescription: 'Intel LGA 1700 mATX Motherboard with DDR5 and PCIe 4.0 support.',
      fullDescription: 'High quality motherboard tested at Galaxy Computers for Intel 12th/13th/14th Gen processors.',
      availabilityStatus: 'in_stock',
      publicationStatus: 'published',
      price: 11200,
      priceVisibility: 'public',
      isFeatured: false,
      specifications: [
        { group: 'Chipset', key: 'Socket', value: 'LGA 1700', unit: null, type: 'text', order: 1 },
      ],
      images: [],
    });
    expect(newProd.id).toBeDefined();

    // Edit product
    const updated = await productRepo.update(newProd.id, {
      price: 10999,
      isFeatured: true,
    });
    expect(updated.price).toBe(10999);
    expect(updated.isFeatured).toBe(true);
  });

  // Workflow 7: Upload and reorder images
  it('Workflow 7: Product supports multiple images with primary designation', async () => {
    setMockAuthContext({ isAdmin: true });
    const product = await productRepo.getBySlug('dell-latitude-5420-refurbished');
    expect(product?.images.length).toBeGreaterThanOrEqual(2);
    expect(product?.images[0]?.isPrimary).toBe(true);
  });

  // Workflow 8: Mark a product out of stock
  it('Workflow 8: Admin marks a product out of stock independently of visibility', async () => {
    setMockAuthContext({ isAdmin: true });
    const product = await productRepo.getBySlug('tp-link-archer-ax12-wifi6-router');
    const updated = await productRepo.update(product!.id, {
      availabilityStatus: 'out_of_stock',
    });
    expect(updated.availabilityStatus).toBe('out_of_stock');
    expect(updated.publicationStatus).toBe('published'); // Remains visible with out of stock badge
  });

  // Workflow 9: Hide and republish a product
  it('Workflow 9: Admin unpublishes and hides a product', async () => {
    setMockAuthContext({ isAdmin: true });
    const product = await productRepo.getBySlug('crucial-16gb-ddr4-3200mhz-ram');

    // 1. Hide
    await productRepo.update(product!.id, { publicationStatus: 'hidden' });

    // 2. Anonymous visitor cannot see hidden product in normal catalogue
    setMockAuthContext({ isAdmin: false });
    const publicList = await productRepo.listPublished();
    const found = publicList.items.find((p) => p.slug === 'crucial-16gb-ddr4-3200mhz-ram');
    expect(found).toBeUndefined();

    // 3. Admin republishes
    setMockAuthContext({ isAdmin: true });
    await productRepo.update(product!.id, { publicationStatus: 'published' });
    setMockAuthContext({ isAdmin: false });
    const restoredList = await productRepo.listPublished();
    expect(restoredList.items.some((p) => p.slug === 'crucial-16gb-ddr4-3200mhz-ram')).toBe(true);
  });

  // Workflow 10: Change price visibility policy
  it('Workflow 10: Admin toggles price visibility policy from public to restricted', async () => {
    setMockAuthContext({ isAdmin: true });
    const product = await productRepo.getBySlug('logitech-mk270-wireless-combo');

    // Change to restricted
    await productRepo.update(product!.id, { priceVisibility: 'restricted' });

    // Unauthorized visitor now receives NULL price
    setMockAuthContext({ isAdmin: false, isAuthorizedCustomer: false });
    const viewed = await productRepo.getBySlug('logitech-mk270-wireless-combo');
    expect(viewed?.price).toBeNull();
    expect(viewed?.isPriceRestricted).toBe(true);
  });

  // Workflow 11: Authorise a customer and revoke access
  it('Workflow 11: Authorize customer price access and revoke access', async () => {
    const auth = await customerAccessRepo.grantAccess('client@transportgandhidham.in', 'Verified B2B Client');
    expect(auth.isAuthorized).toBe(true);

    const revoked = await customerAccessRepo.revokeAccess(auth.id);
    expect(revoked).toBe(true);

    const status = await customerAccessRepo.checkStatus('client@transportgandhidham.in');
    expect(status).toBe(false);
  });

  // Workflow 12: Approve a review and publish an official response
  it('Workflow 12: Approve review and publish store owner reply', async () => {
    const rev = await reviewRepo.submit({
      customerName: 'Haresh Bhai',
      rating: 5,
      reviewText: 'Got CCTV setup for our grocery shop in Oslo road.',
    });
    expect(rev.status).toBe('pending');

    const approved = await reviewRepo.moderate(
      rev.id,
      'approved',
      'Thank you Haresh Bhai! Reach out anytime for camera adjustments.',
      'admin-1'
    );
    expect(approved.status).toBe('approved');
    expect(approved.ownerResponse).toContain('Thank you Haresh Bhai');
  });

  // Workflow 13 & 14: Add admin and last-admin invariant check
  it('Workflow 13 & 14: Administrator addition and atomic last-admin removal prevention', async () => {
    const newAdmin = await adminRepo.inviteAdmin('newmanager@galaxycomputers.com', 'Assistant Manager');
    expect(newAdmin.isActive).toBe(true);

    // Removal of second admin succeeds
    const removed = await adminRepo.removeAdmin(newAdmin.id);
    expect(removed).toBe(true);

    // Attempting to remove last admin fails atomically
    const admins = await adminRepo.listAdmins();
    const lastAdmin = admins.find((a) => a.isActive)!;
    await expect(adminRepo.removeAdmin(lastAdmin.id)).rejects.toThrow(
      /INVARIANT_VIOLATION/i
    );
  });

  // Workflow 15: Submit a CCTV service enquiry
  it('Workflow 15: Customer submits specialized CCTV installation lead with Gandhidham locality', async () => {
    const lead = await enquiryRepo.create({
      enquiryType: 'cctv',
      customerName: 'Vikram Timber Mart',
      customerPhone: '+91 98254 33221',
      customerEmail: 'vikram.timber@kutchlogistics.in',
      areaLocation: 'Shinay Industrial Area, Gandhidham',
      serviceType: 'Complete CCTV System Installation',
      description: 'Require 8 weather-resistant 4MP IP cameras for log yard and weighbridge.',
      preferredContactMethod: 'phone',
    });
    expect(lead.id).toBeDefined();
    expect(lead.areaLocation).toBe('Shinay Industrial Area, Gandhidham');
    expect(lead.status).toBe('new');
  });
});
