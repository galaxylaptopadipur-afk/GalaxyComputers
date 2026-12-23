import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import type { Product } from '@/types';
import { productRepository } from '@/lib/database/repositories';
import { ProductImageGallery } from '../components/ProductImageGallery';
import { ProductSpecsTable } from '../components/ProductSpecsTable';
import { ProductEnquiryModal } from '../components/ProductEnquiryModal';
import { ProductCard } from '../components/ProductCard';
import { AvailabilityBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { formatINR, createWhatsAppLink } from '@/lib/formatting/formatters';
import {
  ChevronRight,
  MessageSquare,
  Lock,
  ShieldCheck,
  Phone,
  Package,
  MapPin,
  HelpCircle,
  ArrowLeft,
} from 'lucide-react';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      if (!slug) return;
      setIsLoading(true);
      try {
        const item = await productRepository.getBySlug(slug);
        setProduct(item);

        if (item) {
          // Load related products from the same category
          const related = await productRepository.listPublished({
            categoryId: item.categoryId,
            pageSize: 4,
          });
          setRelatedProducts(related.items.filter((p) => p.id !== item.id).slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to load product detail', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading product specifications..." />;
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
          <Package className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-navy-950">Product Not Found</h2>
        <p className="text-sm text-slate-500">
          The requested product may have been discontinued, archived, or the link is incorrect.
        </p>
        <Link to="/products">
          <Button variant="primary" size="md">
            Return to Product Catalogue
          </Button>
        </Link>
      </div>
    );
  }

  const whatsappLink = createWhatsAppLink(
    '+919825012345',
    `Hello Galaxy Computers Gandhidham, I am enquiring about: ${product.name} (Brand: ${product.brand}).`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb Navigation */}
      <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
        <Link to="/" className="hover:text-brand-600 transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-brand-600 transition-colors">
          Products
        </Link>
        {product.categoryName && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              to={`/products?category=${product.categoryId}`}
              className="hover:text-brand-600 transition-colors"
            >
              {product.categoryName}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-900 font-semibold truncate max-w-[200px] sm:max-w-md">
          {product.name}
        </span>
      </nav>

      {/* Main Product Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: Image Gallery (7 cols on lg) */}
        <div className="lg:col-span-7">
          <ProductImageGallery images={product.images} productName={product.name} />
        </div>

        {/* Right: Product Details & Pricing (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Brand, Category & Status */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
                {product.brand}
              </span>
              <AvailabilityBadge status={product.availabilityStatus} size="sm" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight leading-snug">
              {product.name}
            </h1>

            {product.model && (
              <p className="text-xs text-slate-500 font-medium">Model: {product.model}</p>
            )}
          </div>

          {/* Pricing Box (Strict Price Protection) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Store Price Policy
            </div>

            {/* Public Price */}
            {product.priceVisibility === 'public' && (
              <div>
                <div className="text-3xl font-extrabold text-navy-950 tracking-tight">
                  {formatINR(product.price)}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Inclusive of all standard store tests & taxes. Store pickup in Gandhidham.
                </p>
              </div>
            )}

            {/* Restricted Price */}
            {product.priceVisibility === 'restricted' && (
              <div>
                {product.price !== null ? (
                  <div>
                    <div className="text-3xl font-extrabold text-navy-950 tracking-tight">
                      {formatINR(product.price)}
                    </div>
                    <div className="inline-flex items-center text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md mt-1 border border-emerald-200">
                      <ShieldCheck className="w-4 h-4 mr-1 text-emerald-600" />
                      Authorized Client Rate
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-slate-900 font-bold text-lg">
                      <Lock className="w-5 h-5 text-brand-600" />
                      <span>Restricted Client Pricing</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Special B2B or wholesale rate reserved for verified local businesses and regular clients. Contact us to enquire about pricing or request verified access.
                    </p>
                    <div className="pt-1">
                      <Link
                        to="/customer/login"
                        className="text-xs text-brand-600 hover:text-brand-700 font-semibold underline underline-offset-2"
                      >
                        Are you an authorized client? Sign in to view
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Hidden Price */}
            {product.priceVisibility === 'hidden' && (
              <div className="space-y-1">
                <div className="text-xl font-bold text-slate-900">Price on Request</div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Negotiated custom package. Please submit an enquiry with your specifications to receive a direct quote from the owner.
                </p>
              </div>
            )}

            {/* Primary Action Buttons */}
            <div className="pt-3 space-y-2.5">
              <Button
                variant="primary"
                size="lg"
                className="w-full font-semibold"
                onClick={() => setEnquiryModalOpen(true)}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                <span>Enquire / Negotiate Deal</span>
              </Button>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full"
              >
                <Button
                  variant="outline"
                  size="md"
                  className="w-full bg-white hover:bg-emerald-50 border-emerald-200 text-emerald-700"
                >
                  <MessageSquare className="w-4 h-4 mr-2 text-emerald-600" />
                  <span>Enquire via WhatsApp</span>
                </Button>
              </a>
            </div>
          </div>

          {/* Quick Store Highlights */}
          <div className="space-y-2 text-xs text-slate-600 border-t border-slate-200 pt-4">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-brand-600 flex-shrink-0" />
              <span>Available for physical inspection at Sector 1 store in Gandhidham.</span>
            </div>
            <div className="flex items-center space-x-2">
              <Phone className="w-4 h-4 text-brand-600 flex-shrink-0" />
              <span>Call store directly: +91 98250 12345 (10 AM to 8:30 PM)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Technical Specifications Section */}
      <div className="space-y-8 pt-8 border-t border-slate-200">
        {/* Full Description */}
        <div className="space-y-3">
          <h3 className="text-lg font-bold text-navy-950">Product Description & Highlights</h3>
          <div className="text-sm text-slate-600 leading-relaxed max-w-4xl whitespace-pre-line bg-white p-6 rounded-xl border border-slate-200/80">
            {product.fullDescription}
          </div>
        </div>

        {/* Structured Technical Specifications */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-navy-950">Technical Specifications</h3>
            <span className="text-xs text-slate-400">Verified by Galaxy Computers</span>
          </div>

          <ProductSpecsTable specifications={product.specifications} />
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="space-y-6 pt-12 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-navy-950">Related Products in this Category</h3>
            <Link
              to={`/products?category=${product.categoryId}`}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              View More
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Enquiry Modal */}
      <ProductEnquiryModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        product={product}
      />
    </div>
  );
};
