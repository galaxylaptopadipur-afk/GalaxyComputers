import React, { useEffect, useState } from 'react';
import type { Administrator } from '@/types';
import { adminRepository } from '@/lib/database/repositories';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { formatDate } from '@/lib/formatting/formatters';
import {
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Trash2,
  AlertOctagon,
  Users,
} from 'lucide-react';

export const AdminAdminsPage: React.FC = () => {
  const [admins, setAdmins] = useState<Administrator[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Invite modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Invariant error display
  const [invariantError, setInvariantError] = useState('');

  const fetchAdmins = async () => {
    setIsLoading(true);
    try {
      const list = await adminRepository.listAdmins();
      setAdmins(list);
    } catch (err) {
      console.error('Failed to load administrators', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please provide a valid administrator email address.');
      return;
    }
    if (!displayName.trim()) {
      setError('Please provide an administrator name.');
      return;
    }

    setIsSubmitting(true);
    try {
      await adminRepository.inviteAdmin(email.trim(), displayName.trim());
      setIsModalOpen(false);
      setEmail('');
      setDisplayName('');
      await fetchAdmins();
    } catch (err: any) {
      setError(err.message || 'Failed to add administrator.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Enforces Mandatory Invariant: Atomic Last-Admin Check
   */
  const handleRemove = async (admin: Administrator) => {
    setInvariantError('');
    if (!confirm(`Are you sure you want to remove administrator ${admin.displayName} (${admin.email})?`)) {
      return;
    }

    try {
      await adminRepository.removeAdmin(admin.id);
      await fetchAdmins();
    } catch (err: any) {
      // Invariant protection triggered
      setInvariantError(
        err.message || 'INVARIANT_VIOLATION: Cannot remove the last active administrator.'
      );
    }
  };

  const activeAdminsCount = admins.filter((a) => a.isActive).length;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
            Administrator Accounts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage store administrators with atomic last-admin invariant safety.
          </p>
        </div>

        <Button
          variant="accent"
          size="sm"
          onClick={() => {
            setError('');
            setIsModalOpen(true);
          }}
          leftIcon={<UserPlus className="w-4 h-4" />}
        >
          Add Administrator
        </Button>
      </div>

      {/* Invariant Error Banner */}
      {invariantError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-start space-x-3">
          <AlertOctagon className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm">
            <span className="font-bold block">Safety Invariant Enforced:</span>
            <span>{invariantError}</span>
            <p className="mt-1 text-xs text-red-700">
              The application requires at least one active administrator at all times to prevent store lockout.
            </p>
          </div>
        </div>
      )}

      {/* Active Admins Count Notice */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center space-x-2">
          <Users className="w-4 h-4 text-brand-600" />
          <span>
            Current Active Administrators: <strong className="text-slate-900">{activeAdminsCount}</strong>
          </span>
        </div>
        {activeAdminsCount <= 1 && (
          <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            Last-Admin Protection Engaged (Deletion Locked)
          </span>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading administrators..." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Administrator Details</th>
                  <th className="py-3.5 px-4">Email Address</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Registered Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((adm) => (
                  <tr key={adm.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{adm.displayName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">UID: {adm.userId}</div>
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {adm.email}
                    </td>

                    <td className="py-3.5 px-4">
                      {adm.isActive ? (
                        <span className="inline-flex items-center text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                          <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          Active Administrator
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[10px] font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200">
                          Inactive
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(adm.createdAt)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemove(adm)}
                        disabled={activeAdminsCount <= 1}
                        className="text-xs text-red-600 hover:bg-red-50 disabled:opacity-40"
                        title={
                          activeAdminsCount <= 1
                            ? 'Cannot remove the last active administrator'
                            : 'Remove administrator'
                        }
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Admin Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Administrator Account"
        description="Grant full application management permissions to a store partner or manager."
        maxWidth="md"
      >
        <form onSubmit={handleInvite} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <Input
            label="Administrator Name"
            placeholder="e.g. Store Manager"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="partner@galaxycomputers.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 space-y-1">
            <strong>Security Invariant:</strong> All active administrators share operational permissions. Administrator removal is protected by PostgreSQL database triggers preventing removal of the last administrator.
          </div>

          <div className="flex items-center justify-end space-x-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Add Administrator
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
