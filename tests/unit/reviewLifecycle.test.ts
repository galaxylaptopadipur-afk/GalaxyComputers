import { describe, it, expect, beforeEach } from 'vitest';
import { MockReviewRepository } from '@/lib/database/mock/MockRepositories';

describe('Review Lifecycle & Moderation Rules', () => {
  let reviewRepo: MockReviewRepository;

  beforeEach(() => {
    reviewRepo = new MockReviewRepository();
  });

  it('guarantees that newly submitted reviews start in pending state', async () => {
    const newRev = await reviewRepo.submit({
      customerName: 'Kishore Jethwa',
      rating: 5,
      reviewText: 'Great CCTV installation in Adipur.',
      customerEmail: 'kishore@example.com',
    });

    expect(newRev.status).toBe('pending');
    expect(newRev.id).toBeDefined();

    // Verify it does NOT appear in public approved reviews
    const approvedList = await reviewRepo.listApproved();
    const found = approvedList.find((r) => r.id === newRev.id);
    expect(found).toBeUndefined();
  });

  it('allows administrator to approve reviews and publish official owner response', async () => {
    const newRev = await reviewRepo.submit({
      customerName: 'Mehul Mehta',
      rating: 5,
      reviewText: 'Bought original Dell charger. Fast service.',
    });

    // Admin moderates
    const approved = await reviewRepo.moderate(
      newRev.id,
      'approved',
      'Thank you Mehul Bhai! Happy to serve you in Gandhidham.',
      'admin-1'
    );

    expect(approved.status).toBe('approved');
    expect(approved.ownerResponse).toContain('Thank you Mehul Bhai');

    // Now it appears in public approved list
    const publicList = await reviewRepo.listApproved();
    const found = publicList.find((r) => r.id === newRev.id);
    expect(found).toBeDefined();
    expect(found?.ownerResponse).toBeDefined();
  });
});
