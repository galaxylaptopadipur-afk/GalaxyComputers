import React from 'react';
import { Outlet, Navigate, Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { UserCheck, ShieldAlert, ArrowLeft } from 'lucide-react';

export const CustomerLayout: React.FC = () => {
  const { user, isAuthorizedCustomer, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner fullPage label="Checking client authorization..." />;
  }

  if (!user) {
    return <Navigate to="/customer/login" replace />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <Link
            to="/products"
            className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-navy-950 mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            Back to Catalogue
          </Link>
          <h1 className="text-2xl font-bold text-navy-950">Verified Customer Portal</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Logged in as <span className="font-medium text-slate-700">{user.email}</span>
          </p>
        </div>

        <div>
          {isAuthorizedCustomer ? (
            <div className="inline-flex items-center px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
              <UserCheck className="w-4 h-4 mr-1.5 text-emerald-600" />
              Price Access Granted
            </div>
          ) : (
            <div className="inline-flex items-center px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              <ShieldAlert className="w-4 h-4 mr-1.5 text-amber-600" />
              Pending Store Owner Approval
            </div>
          )}
        </div>
      </div>

      <Outlet />
    </div>
  );
};
