import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Eye, MessageSquare, ShieldCheck } from 'lucide-react';
import type { Product } from '@/types';
import { formatINR } from '@/lib/formatting/formatters';
import { AvailabilityBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ProductEnquiryModal } from './ProductEnquiryModal';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  // Determine primary image
  const primaryImage =
    product.images.find((img) => img.isPrimary) ||
    product.images[0] || {
      publicUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=600&auto=format&fit=crop&q=80',
      altText: product.name,
    };

  return (
    <>
      <div className="group bg-white rounded-xl border border-slate-200/90 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col h-full overflow-hidden">
        {/* Product Image Container */}
        <div className="relative aspect-[4/3] bg-slate-50 overflow-hidden border-b border-slate-100">
          <img
            src={primaryImage.publicUrl}
            alt={primaryImage.altText || product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
          />

          {/* Badges on Top Corners */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            <AvailabilityBadge status={product.availabilityStatus} size="sm" />
          </div>

          {product.isFeatured && (
            <div className="absolute top-2.5 right-2.5 z-10">
              <span className="bg-navy-950/90 backdrop-blur-xs text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-400/30 uppercase tracking-wider">
                Featured
              </span>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 flex flex-col flex-grow">
          {/* Brand & Category */}
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span className="font-semibold text-brand-600 tracking-wide uppercase text-[10px]">
              {product.brand}
            </span>
            {product.categoryName && (
              <span className="truncate max-w-[130px]">{product.categoryName}</span>
            )}
          </div>

          {/* Title */}
          <Link
            to={`/products/${product.slug}`}
            className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-2 mb-2"
          >
            {product.name}
          </Link>

          {/* Short Description */}
          <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed flex-grow">
            {product.shortDescription}
          </p>

          {/* Pricing Section (Strict Price Visibility Enforced) */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between mb-4">
            <div>
              <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                Pricing
              </div>

              {/* Public Price */}
              {product.priceVisibility === 'public' && (
                <div className="text-base sm:text-lg font-extrabold text-navy-950 tracking-tight">
                  {formatINR(product.price)}
                </div>
              )}

              {/* Restricted Price */}
              {product.priceVisibility === 'restricted' && (
                <div>
                  {product.price !== null ? (
                    <div>
                      <div className="text-base sm:text-lg font-extrabold text-navy-950 tracking-tight">
                        {formatINR(product.price)}
                      </div>
                      <span className="inline-flex items-center text-[10px] font-semibold text-emerald-700">
                        <ShieldCheck className="w-3 h-3 mr-0.5 text-emerald-600" />
                        Verified Client Rate
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1 text-slate-600">
                      <Lock className="w-3.5 h-3.5 text-brand-600" />
                      <span className="text-xs font-semibold text-brand-700">Restricted Rate</span>
                    </div>
                  )}
                </div>
              )}

              {/* Hidden Price */}
              {product.priceVisibility === 'hidden' && (
                <div className="text-xs sm:text-sm font-semibold text-slate-600 italic">
                  Price on Request
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="flex items-center space-x-1.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEnquiryModalOpen(true)}
                className="text-xs px-2.5 py-1.5"
                title="Enquire directly"
              >
                <MessageSquare className="w-3.5 h-3.5 text-brand-600" />
              </Button>

              <Link to={`/products/${product.slug}`}>
                <Button variant="secondary" size="sm" className="text-xs px-2.5 py-1.5">
                  <Eye className="w-3.5 h-3.5 mr-1" />
                  View
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Enquiry Modal */}
      <ProductEnquiryModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        product={product}
      />
    </>
  );
};
