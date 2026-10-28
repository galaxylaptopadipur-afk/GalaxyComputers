import { describe, it, expect, beforeEach } from 'vitest';
import { MockAdminRepository } from '@/lib/database/mock/MockRepositories';

describe('Administrator Invariant Safety: Last Active Admin Protection', () => {
  let adminRepo: MockAdminRepository;

  beforeEach(() => {
    adminRepo = new MockAdminRepository();
  });

  it('verifies that at least one active administrator is seeded', async () => {
    const admins = await adminRepo.listAdmins();
    const activeAdmins = admins.filter((a) => a.isActive);
    expect(activeAdmins.length).toBeGreaterThanOrEqual(1);
  });

  it('fails atomically when attempting to remove the last active administrator', async () => {
    const admins = await adminRepo.listAdmins();
    const activeAdmins = admins.filter((a) => a.isActive);

    // If only 1 admin exists:
    if (activeAdmins.length === 1) {
      const soleAdmin = activeAdmins[0]!;
      await expect(adminRepo.removeAdmin(soleAdmin.id)).rejects.toThrow(
        /INVARIANT_VIOLATION.*last active administrator/i
      );
    }
  });

  it('allows removing an administrator only when more than one active administrator exists', async () => {
    // 1. Add a second admin
    const secondAdmin = await adminRepo.inviteAdmin('partner@galaxycomputers.com', 'Store Partner');
    let admins = await adminRepo.listAdmins();
    expect(admins.filter((a) => a.isActive)).toHaveLength(2);

    // 2. Removal of one is permitted
    const removed = await adminRepo.removeAdmin(secondAdmin.id);
    expect(removed).toBe(true);

    // 3. Attempting to remove the remaining sole admin MUST now fail
    admins = await adminRepo.listAdmins();
    expect(admins.filter((a) => a.isActive)).toHaveLength(1);
    const soleRemaining = admins.find((a) => a.isActive)!;

    await expect(adminRepo.removeAdmin(soleRemaining.id)).rejects.toThrow(
      /INVARIANT_VIOLATION/i
    );
  });
});
