import React, { useEffect, useState } from 'react';
import type { CustomerPriceAuthorization } from '@/types';
import { customerAccessRepository } from '@/lib/database/repositories';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { formatDate } from '@/lib/formatting/formatters';
import {
  UserCheck,
  UserX,
  ShieldCheck,
  ShieldAlert,
  Plus,
  Clock,
  Search,
} from 'lucide-react';

export const AdminCustomersPage: React.FC = () => {
  const [authorizations, setAuthorizations] = useState<CustomerPriceAuthorization[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Grant modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [targetEmail, setTargetEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchAuthorizations = async () => {
    setIsLoading(true);
    try {
      const list = await customerAccessRepository.listAuthorizations();
      setAuthorizations(list);
    } catch (err) {
      console.error('Failed to load authorizations', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthorizations();
  }, []);

  const handleGrantAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetEmail.trim() || !/^\S+@\S+\.\S+$/.test(targetEmail)) {
      setError('Please provide a valid client email address.');
      return;
    }

    setIsSaving(true);
    try {
      await customerAccessRepository.grantAccess(targetEmail.trim(), notes.trim());
      setIsModalOpen(false);
      setTargetEmail('');
      setNotes('');
      await fetchAuthorizations();
    } catch (err: any) {
      setError(err.message || 'Failed to grant access.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRevoke = async (id: string, email: string) => {
    if (!confirm(`Revoke restricted price access for client ${email}? Subsequent API queries from this client will immediately receive NULL for restricted prices.`)) {
      return;
    }
    try {
      await customerAccessRepository.revokeAccess(id);
      await fetchAuthorizations();
    } catch (err: any) {
      alert(err.message || 'Failed to revoke access.');
    }
  };

  const handleRestore = async (email: string) => {
    try {
      await customerAccessRepository.grantAccess(email, 'Restored price access by administrator');
      await fetchAuthorizations();
    } catch (err: any) {
      alert(err.message || 'Failed to restore access.');
    }
  };

  const filtered = authorizations.filter(
    (a) =>
      a.customerEmail.toLowerCase().includes(search.toLowerCase()) ||
      (a.notes && a.notes.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
            Customer Price Authorizations
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Grant or revoke confidential B2B product price visibility for verified customer accounts.
          </p>
        </div>

        <Button
          variant="accent"
          size="sm"
          onClick={() => {
            setError('');
            setIsModalOpen(true);
          }}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Authorize New Client
        </Button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs max-w-md">
        <Input
          placeholder="Search by client email or notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading customer authorizations..." />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <UserCheck className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No client authorizations found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Authorize regular clients or shipping companies to allow them to view restricted product prices.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Client Identity</th>
                  <th className="py-3.5 px-4">Price Visibility Status</th>
                  <th className="py-3.5 px-4">Authorization Notes</th>
                  <th className="py-3.5 px-4">Granted Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((auth) => (
                  <tr key={auth.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{auth.customerEmail}</div>
                      {auth.userId && (
                        <div className="text-[10px] text-slate-400 font-mono">UID: {auth.userId}</div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {auth.isAuthorized && !auth.revokedAt ? (
                        <span className="inline-flex items-center text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                          <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          Price Access Active
                        </span>
                      ) : auth.revokedAt ? (
                        <span className="inline-flex items-center text-[11px] font-bold text-rose-800 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200">
                          <ShieldAlert className="w-3.5 h-3.5 mr-1 text-rose-600" />
                          Access Revoked
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                          <Clock className="w-3.5 h-3.5 mr-1 text-amber-600" />
                          Pending Approval
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                      {auth.notes || '—'}
                    </td>

                    <td className="py-3.5 px-4 text-slate-500">
                      <div>{formatDate(auth.grantedAt || auth.createdAt)}</div>
                      {auth.revokedAt && (
                        <div className="text-[10px] text-rose-600">
                          Revoked: {formatDate(auth.revokedAt)}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {auth.isAuthorized && !auth.revokedAt ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRevoke(auth.id, auth.customerEmail)}
                          className="text-xs text-red-600 hover:bg-red-50"
                        >
                          Revoke Access
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRestore(auth.customerEmail)}
                          className="text-xs text-emerald-700 border-emerald-300 hover:bg-emerald-50"
                        >
                          {auth.revokedAt ? 'Restore Access' : 'Approve Access'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Grant Access Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Authorize Client Price Access"
        description="Allow a verified customer account to view confidential restricted prices."
        maxWidth="md"
      >
        <form onSubmit={handleGrantAccess} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <Input
            label="Client Email Address"
            type="email"
            placeholder="e.g. procurement@transportcompany.in"
            value={targetEmail}
            onChange={(e) => setTargetEmail(e.target.value)}
            hint="Customer must sign in using this email address to view restricted rates."
            required
          />

          <Textarea
            label="Internal Store Notes / Reason for Authorization"
            placeholder="e.g. Regular bulk buyer for Kandla port offices. Verified phone contact."
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
            <strong>Security Invariant:</strong> Revoking this client in the future will immediately deny access to restricted product prices across direct backend API queries.
          </div>

          <div className="flex items-center justify-end space-x-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={isSaving}>
              Grant Price Access
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
