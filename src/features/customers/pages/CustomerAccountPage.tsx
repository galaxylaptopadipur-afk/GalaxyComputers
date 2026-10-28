import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { enquiryRepository } from '@/lib/database/repositories';
import type { Enquiry } from '@/types';
import { Button } from '@/components/ui/Button';
import { EnquiryStatusBadge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/formatting/formatters';
import {
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  LogOut,
  Package,
  Inbox,
  Phone,
  Clock,
} from 'lucide-react';

export const CustomerAccountPage: React.FC = () => {
  const { user, isAuthorizedCustomer, signOut, refreshPermissions } = useAuth();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        await refreshPermissions();
        const list = await enquiryRepository.listByCustomer(user.id);
        setEnquiries(list);
      } catch (err) {
        console.error('Failed to load customer enquiries', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [user, refreshPermissions]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* Authorization Status Card */}
      <div
        className={`p-6 sm:p-8 rounded-2xl border ${
          isAuthorizedCustomer
            ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200'
            : 'bg-amber-50/70 border-amber-200'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isAuthorizedCustomer
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 text-white'
              }`}
            >
              {isAuthorizedCustomer ? (
                <ShieldCheck className="w-7 h-7" />
              ) : (
                <ShieldAlert className="w-7 h-7" />
              )}
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {isAuthorizedCustomer
                    ? 'Price Viewing Access: Authorized'
                    : 'Price Viewing Access: Pending Store Review'}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl leading-relaxed">
                {isAuthorizedCustomer
                  ? 'Your account has been verified by the Galaxy Computers store owner. When browsing products, restricted B2B prices will now be displayed directly to you.'
                  : 'Your account is active. To unlock restricted wholesale / B2B prices, please submit an enquiry or call Galaxy Computers store in Gandhidham (+91 98250 12345).'}
              </p>
            </div>
          </div>

          <div className="flex-shrink-0">
            <Link to="/products">
              <Button variant={isAuthorizedCustomer ? 'accent' : 'primary'} size="sm">
                <span>Browse Products Now</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Account Info Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold uppercase text-slate-400">Account Email</div>
          <div className="text-sm font-semibold text-slate-900">{user.email}</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-1">
          <div className="text-[11px] font-bold uppercase text-slate-400">Account Type</div>
          <div className="text-sm font-semibold text-slate-900">
            {isAuthorizedCustomer ? 'Verified Commercial Client' : 'Standard Visitor'}
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-400">Session</div>
            <div className="text-sm font-semibold text-emerald-600">Active</div>
          </div>
          <Button variant="outline" size="sm" onClick={handleSignOut} leftIcon={<LogOut className="w-3.5 h-3.5" />}>
            Sign Out
          </Button>
        </div>
      </div>

      {/* Enquiry History Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-navy-950">Your Past Enquiries</h3>
            <p className="text-xs text-slate-500">Track quotes and messages sent to Galaxy Computers.</p>
          </div>
        </div>

        {enquiries.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-xl border border-slate-200 space-y-3">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
              <Inbox className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No enquiries submitted yet</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              When you submit enquiries on laptops, CCTV systems, or components, you will be able to track their progress here.
            </p>
            <Link to="/products">
              <Button variant="secondary" size="sm">
                Explore Catalogue
              </Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
            {enquiries.map((enq) => (
              <div key={enq.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                      {enq.enquiryType.toUpperCase()}
                    </span>
                    <EnquiryStatusBadge status={enq.status} />
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {enq.productName || enq.serviceType || 'General Product Enquiry'}
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">{enq.description}</p>
                </div>

                <div className="text-right text-xs text-slate-400 flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto">
                  <span className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatDate(enq.createdAt)}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">Via {enq.preferredContactMethod}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
