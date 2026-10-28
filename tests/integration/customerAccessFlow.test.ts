import { describe, it, expect } from 'vitest';
import {
  MockCustomerAccessRepository,
  MockProductRepository,
  MockEnquiryRepository,
  setMockAuthContext,
} from '@/lib/database/mock/MockRepositories';

describe('Customer Price Access End-to-End Integration Flow', () => {
  it('executes full enquiry -> authorization -> price view -> revocation lifecycle', async () => {
    const accessRepo = new MockCustomerAccessRepository();
    const productRepo = new MockProductRepository();
    const enquiryRepo = new MockEnquiryRepository();

    const clientEmail = 'procurement@kandlaport.com';

    // 1. Initial State: Client is anonymous
    setMockAuthContext({ isAdmin: false, isAuthorizedCustomer: false, userEmail: clientEmail });
    let product = await productRepo.getBySlug('dell-latitude-5420-refurbished');
    expect(product?.price).toBeNull();
    expect(product?.isPriceRestricted).toBe(true);

    // 2. Client submits product enquiry
    const enq = await enquiryRepo.create({
      enquiryType: 'product',
      productId: product!.id,
      productName: product!.name,
      customerName: 'Kandla Procurement Manager',
      customerPhone: '+91 98251 99887',
      customerEmail: clientEmail,
      description: 'Requesting wholesale price for 5 units of Dell Latitude 5420 for port office.',
      preferredContactMethod: 'email',
    });
    expect(enq.id).toBeDefined();

    // 3. Admin checks enquiry and grants price viewing access
    const auth = await accessRepo.grantAccess(
      clientEmail,
      `Authorized for Enquiry #${enq.id}`,
      'admin-1'
    );
    expect(auth.isAuthorized).toBe(true);

    // 4. Verify access status check
    const isGranted = await accessRepo.checkStatus(clientEmail);
    expect(isGranted).toBe(true);

    // 5. Client signs in: Now authorized
    setMockAuthContext({
      isAdmin: false,
      isAuthorizedCustomer: true,
      userEmail: clientEmail,
    });
    product = await productRepo.getBySlug('dell-latitude-5420-refurbished');
    expect(product?.price).toBe(28500); // Restricted price unlocked!
    expect(product?.isPriceRestricted).toBe(false);

    // 6. Admin revokes price viewing access
    const revoked = await accessRepo.revokeAccess(auth.id);
    expect(revoked).toBe(true);

    // 7. Client is immediately denied subsequent price requests
    setMockAuthContext({
      isAdmin: false,
      isAuthorizedCustomer: false,
      userEmail: clientEmail,
    });
    product = await productRepo.getBySlug('dell-latitude-5420-refurbished');
    expect(product?.price).toBeNull(); // Restricted price locked again!
    expect(product?.isPriceRestricted).toBe(true);
  });
});
