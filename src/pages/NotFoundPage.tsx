import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { AlertCircle, Home, Package, Shield } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center space-y-6">
      <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto shadow-xs">
        <AlertCircle className="w-8 h-8" />
      </div>

      <div className="space-y-2 max-w-md mx-auto">
        <span className="text-xs font-bold text-brand-600 uppercase tracking-widest">
          404 Error — Page Not Found
        </span>
        <h1 className="text-3xl font-extrabold text-navy-950 tracking-tight">
          Looking for Something Specific?
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          The page or product you requested may have moved, been discontinued, or the address was typed incorrectly.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link to="/">
          <Button variant="primary" size="md" leftIcon={<Home className="w-4 h-4" />}>
            Home Page
          </Button>
        </Link>

        <Link to="/products">
          <Button variant="secondary" size="md" leftIcon={<Package className="w-4 h-4" />}>
            Product Catalogue
          </Button>
        </Link>

        <Link to="/cctv-services">
          <Button variant="outline" size="md" leftIcon={<Shield className="w-4 h-4 text-brand-600" />}>
            CCTV Services
          </Button>
        </Link>
      </div>
    </div>
  );
};
