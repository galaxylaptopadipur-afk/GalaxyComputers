import React, { useEffect, useState, useCallback } from 'react';
import type { Enquiry, EnquiryStatus } from '@/types';
import { enquiryRepository, customerAccessRepository } from '@/lib/database/repositories';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { EnquiryStatusBadge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { formatDate, createWhatsAppLink } from '@/lib/formatting/formatters';
import {
  Inbox,
  Phone,
  MessageSquare,
  Mail,
  MapPin,
  Clock,
  Eye,
  UserCheck,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';

export const AdminEnquiriesPage: React.FC = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<EnquiryStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<'product' | 'cctv' | 'general' | ''>('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Detail & Action Modal state
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [statusDraft, setStatusDraft] = useState<EnquiryStatus>('new');
  const [notesDraft, setNotesDraft] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [accessGrantedMessage, setAccessGrantedMessage] = useState('');

  const fetchEnquiries = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await enquiryRepository.list({
        status: statusFilter || undefined,
        type: typeFilter || undefined,
        search: search || undefined,
        page: currentPage,
        pageSize: 10,
      });
      setEnquiries(res.items);
      setTotalCount(res.total);
      setTotalPages(res.totalPages);
    } catch (err) {
      console.error('Failed to load enquiries', err);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, statusFilter, typeFilter, search]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const handleOpenDetail = (enq: Enquiry) => {
    setSelectedEnquiry(enq);
    setStatusDraft(enq.status);
    setNotesDraft(enq.internalNotes || '');
    setAccessGrantedMessage('');
  };

  const handleUpdateStatusAndNotes = async () => {
    if (!selectedEnquiry) return;
    setIsUpdating(true);
    try {
      const updated = await enquiryRepository.updateStatus(
        selectedEnquiry.id,
        statusDraft,
        notesDraft
      );
      setSelectedEnquiry(updated);
      await fetchEnquiries();
    } catch (err: any) {
      alert(err.message || 'Failed to update enquiry status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleGrantCustomerPriceAccess = async () => {
    if (!selectedEnquiry || !selectedEnquiry.customerEmail) return;
    try {
      await customerAccessRepository.grantAccess(
        selectedEnquiry.customerEmail,
        `Authorized via Enquiry #${selectedEnquiry.id.slice(-6)} (${selectedEnquiry.customerName})`
      );
      setAccessGrantedMessage(`Price viewing access successfully granted to ${selectedEnquiry.customerEmail}!`);
    } catch (err: any) {
      alert(err.message || 'Failed to grant price access.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
            Customer Enquiries & CCTV Leads
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track incoming hardware questions, B2B deal negotiations, and CCTV quotes.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          placeholder="Search customer name, phone, message..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          leftIcon={<Search className="w-4 h-4" />}
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as any);
            setCurrentPage(1);
          }}
          className="w-full py-2.5 px-3 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Statuses</option>
          <option value="new">New Leads</option>
          <option value="contacted">Contacted</option>
          <option value="negotiating">Negotiating</option>
          <option value="converted">Converted</option>
          <option value="closed">Closed</option>
          <option value="spam">Spam</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value as any);
            setCurrentPage(1);
          }}
          className="w-full py-2.5 px-3 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          <option value="">All Enquiry Types</option>
          <option value="product">Product Specific</option>
          <option value="cctv">CCTV Service</option>
          <option value="general">General Contact</option>
        </select>
      </div>

      {/* Enquiries Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading customer enquiries..." />
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <Inbox className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No enquiries found</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Any contact submissions from product pages or the CCTV lead form will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Customer Details</th>
                  <th className="py-3.5 px-4">Type & Subject</th>
                  <th className="py-3.5 px-4">Contact Preference</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Received</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {enquiries.map((enq) => (
                  <tr key={enq.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{enq.customerName}</div>
                      <div className="text-[11px] text-slate-500">{enq.customerPhone}</div>
                      {enq.customerEmail && (
                        <div className="text-[10px] text-slate-400">{enq.customerEmail}</div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-brand-700 uppercase text-[10px] tracking-wide">
                        {enq.enquiryType}
                      </div>
                      <div className="font-medium text-slate-800 truncate max-w-xs">
                        {enq.productName || enq.serviceType || 'General Store Query'}
                      </div>
                      {enq.areaLocation && (
                        <div className="text-[10px] text-slate-400 flex items-center mt-0.5">
                          <MapPin className="w-3 h-3 mr-0.5 text-slate-400" />
                          {enq.areaLocation}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        {enq.preferredContactMethod.toUpperCase()}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <EnquiryStatusBadge status={enq.status} />
                    </td>

                    <td className="py-3.5 px-4 text-slate-500">
                      {formatDate(enq.createdAt)}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleOpenDetail(enq)}
                        leftIcon={<Eye className="w-3.5 h-3.5" />}
                        className="text-xs"
                      >
                        Inspect & Reply
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              Page {currentPage} of {totalPages} ({totalCount} total leads)
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                rightIcon={<ChevronRight className="w-4 h-4" />}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Enquiry Detail & Action Modal */}
      {selectedEnquiry && (
        <Modal
          isOpen={Boolean(selectedEnquiry)}
          onClose={() => setSelectedEnquiry(null)}
          title={`Enquiry: ${selectedEnquiry.customerName}`}
          description={`Received on ${formatDate(selectedEnquiry.createdAt)}`}
          maxWidth="lg"
        >
          <div className="space-y-6">
            {accessGrantedMessage && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{accessGrantedMessage}</span>
              </div>
            )}

            {/* Customer Details Box */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400">Customer Phone:</span>{' '}
                  <strong className="text-slate-900">{selectedEnquiry.customerPhone}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Customer Email:</span>{' '}
                  <strong className="text-slate-900">{selectedEnquiry.customerEmail || 'Not provided'}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Preferred Method:</span>{' '}
                  <strong className="text-slate-900">{selectedEnquiry.preferredContactMethod}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Locality:</span>{' '}
                  <strong className="text-slate-900">{selectedEnquiry.areaLocation || 'Gandhidham'}</strong>
                </div>
              </div>

              {/* Direct Quick Actions */}
              <div className="pt-2 flex flex-wrap gap-2">
                <a
                  href={`tel:${selectedEnquiry.customerPhone}`}
                  className="inline-flex items-center text-xs font-semibold px-3 py-1.5 rounded-lg bg-navy-900 text-white"
                >
                  <Phone className="w-3.5 h-3.5 mr-1 text-brand-400" />
                  Call Customer
                </a>

                <a
                  href={createWhatsAppLink(
                    selectedEnquiry.customerPhone,
                    `Hello ${selectedEnquiry.customerName}, this is Galaxy Computers Gandhidham following up regarding your enquiry.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-xs font-semibold px-3 py-1.5 rounded-lg bg-emerald-600 text-white"
                >
                  <MessageSquare className="w-3.5 h-3.5 mr-1" />
                  Chat on WhatsApp
                </a>

                {selectedEnquiry.customerEmail && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGrantCustomerPriceAccess}
                    className="text-xs border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100"
                    leftIcon={<UserCheck className="w-3.5 h-3.5 text-emerald-600" />}
                  >
                    Authorize Price Viewing Access
                  </Button>
                )}
              </div>
            </div>

            {/* Requirement Message */}
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Customer Message / Requirement
              </label>
              <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-800 leading-relaxed">
                {selectedEnquiry.description}
              </div>
            </div>

            {/* Status & Private Notes Form */}
            <div className="space-y-3 pt-3 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Update Lead Status
                </label>
                <select
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value as EnquiryStatus)}
                  className="w-full py-2 px-3 rounded-lg border border-slate-300 text-xs bg-white font-medium focus:ring-2 focus:ring-brand-500"
                >
                  <option value="new">New Lead</option>
                  <option value="contacted">Contacted</option>
                  <option value="negotiating">Negotiating Deal</option>
                  <option value="converted">Converted / Won</option>
                  <option value="closed">Closed / Not Interested</option>
                  <option value="spam">Spam</option>
                </select>
              </div>

              <Textarea
                label="Store Owner Internal Notes (Strictly Confidential)"
                placeholder="e.g. Visited bungalow in Sector 5. Offered CP Plus 4MP package at ₹14,500 with installation. Follow up on Monday."
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                hint="Internal notes are never exposed to customers."
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <Button variant="ghost" onClick={() => setSelectedEnquiry(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={handleUpdateStatusAndNotes}
                isLoading={isUpdating}
              >
                Save Status & Notes
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
