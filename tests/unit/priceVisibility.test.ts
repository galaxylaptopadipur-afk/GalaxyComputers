import { describe, it, expect, beforeEach } from 'vitest';
import { MockProductRepository, setMockAuthContext } from '@/lib/database/mock/MockRepositories';

describe('Price Visibility & Authorization Protection', () => {
  let productRepo: MockProductRepository;

  beforeEach(() => {
    productRepo = new MockProductRepository();
    setMockAuthContext({ isAdmin: false, isAuthorizedCustomer: false });
  });

  it('reveals public prices to anonymous visitors', async () => {
    // CP Plus camera has price_visibility = 'public' and price = 1850
    const product = await productRepo.getBySlug('cp-plus-4mp-outdoor-bullet-camera');
    expect(product).not.toBeNull();
    expect(product?.priceVisibility).toBe('public');
    expect(product?.price).toBe(1850);
    expect(product?.isPriceRestricted).toBe(false);
  });

  it('strictly omits restricted prices for anonymous visitors (zero CSS hiding)', async () => {
    // Dell Latitude laptop has price_visibility = 'restricted'
    const product = await productRepo.getBySlug('dell-latitude-5420-refurbished');
    expect(product).not.toBeNull();
    expect(product?.priceVisibility).toBe('restricted');
    // Security check: Must NOT return the numeric value 28500
    expect(product?.price).toBeNull();
    expect(product?.isPriceRestricted).toBe(true);
  });

  it('strictly omits restricted prices when listed in public catalogue for unauthorized visitors', async () => {
    const list = await productRepo.listPublished({ search: 'Dell Latitude' });
    const item = list.items.find((p) => p.slug === 'dell-latitude-5420-refurbished');
    expect(item).toBeDefined();
    expect(item?.price).toBeNull();
    expect(item?.isPriceRestricted).toBe(true);
  });

  it('returns restricted numeric price to verified authorized customers', async () => {
    // Simulate authorized customer session
    setMockAuthContext({
      isAdmin: false,
      isAuthorizedCustomer: true,
      userEmail: 'anil.shah@shippingcompany.in',
    });

    const product = await productRepo.getBySlug('dell-latitude-5420-refurbished');
    expect(product).not.toBeNull();
    expect(product?.priceVisibility).toBe('restricted');
    expect(product?.price).toBe(28500);
    expect(product?.isPriceRestricted).toBe(false);
  });

  it('immediately prevents price access upon authorization revocation', async () => {
    // 1. Authorized
    setMockAuthContext({ isAuthorizedCustomer: true });
    let product = await productRepo.getBySlug('dell-latitude-5420-refurbished');
    expect(product?.price).toBe(28500);

    // 2. Revoked
    setMockAuthContext({ isAuthorizedCustomer: false });
    product = await productRepo.getBySlug('dell-latitude-5420-refurbished');
    expect(product?.price).toBeNull();
    expect(product?.isPriceRestricted).toBe(true);
  });

  it('never returns hidden price to ordinary users', async () => {
    // Custom workstation has price_visibility = 'hidden'
    const product = await productRepo.getBySlug('galaxy-custom-workstation-pc');
    expect(product).not.toBeNull();
    expect(product?.priceVisibility).toBe('hidden');
    expect(product?.price).toBeNull();
    expect(product?.isPriceHidden).toBe(true);
  });

  it('allows store administrator to view all pricing', async () => {
    setMockAuthContext({ isAdmin: true });
    const product = await productRepo.getBySlug('dell-latitude-5420-refurbished');
    expect(product?.price).toBe(28500);
  });
});
