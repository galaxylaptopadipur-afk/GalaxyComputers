import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  AlertTriangle,
  Inbox,
  Star,
  Plus,
  ArrowRight,
  TrendingUp,
  Clock,
  Phone,
  MessageSquare,
} from 'lucide-react';
import {
  productRepository,
  enquiryRepository,
  reviewRepository,
} from '@/lib/database/repositories';
import type { Product, Enquiry, Review } from '@/types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AvailabilityBadge, EnquiryStatusBadge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { formatDate, formatINR } from '@/lib/formatting/formatters';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState({
    publishedCount: 0,
    outOfStockCount: 0,
    pendingEnquiriesCount: 0,
    pendingReviewsCount: 0,
  });
  const [recentEnquiries, setRecentEnquiries] = useState<Enquiry[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [allProducts, outOfStock, enquiries, pendingReviews] = await Promise.all([
          productRepository.listAdmin({ publicationStatus: 'published', pageSize: 1 }),
          productRepository.listAdmin({ availability: 'out_of_stock', pageSize: 1 }),
          enquiryRepository.list({ pageSize: 5 }),
          reviewRepository.listAll('pending'),
        ]);

        const recentProds = await productRepository.listAdmin({ pageSize: 5 });

        // Count pending enquiries
        const pendingEnq = (await enquiryRepository.list({ status: 'new', pageSize: 1 })).total;

        setStats({
          publishedCount: allProducts.total,
          outOfStockCount: outOfStock.total,
          pendingEnquiriesCount: pendingEnq,
          pendingReviewsCount: pendingReviews.length,
        });

        setRecentEnquiries(enquiries.items);
        setRecentProducts(recentProds.items);
      } catch (err) {
        console.error('Failed to load dashboard metrics', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading administrative overview..." />;
  }

  return (
    <div className="space-y-8">
      {/* Top Banner & Quick Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Galaxy Computers Gandhidham • Live Operational Metrics
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link to="/admin/products/new">
            <Button variant="accent" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
              Add Product
            </Button>
          </Link>
          <Link to="/admin/enquiries">
            <Button variant="outline" size="sm" leftIcon={<Inbox className="w-4 h-4" />}>
              View Leads
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-brand-600 flex items-center justify-center flex-shrink-0">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{stats.publishedCount}</div>
            <div className="text-xs font-medium text-slate-500">Published Products</div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{stats.outOfStockCount}</div>
            <div className="text-xs font-medium text-slate-500">Out of Stock Items</div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Inbox className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{stats.pendingEnquiriesCount}</div>
            <div className="text-xs font-medium text-slate-500">New Leads (Pending)</div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-slate-900">{stats.pendingReviewsCount}</div>
            <div className="text-xs font-medium text-slate-500">Reviews Pending Approval</div>
          </div>
        </div>
      </div>

      {/* Main Content Columns: Recent Leads & Recent Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Enquiries */}
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-navy-950">Recent Customer Enquiries</h2>
              <p className="text-xs text-slate-500">Product enquiries & CCTV leads</p>
            </div>
            <Link to="/admin/enquiries" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              View All
            </Link>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {recentEnquiries.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">No enquiries recorded yet.</div>
            ) : (
              recentEnquiries.map((enq) => (
                <div key={enq.id} className="p-4 hover:bg-slate-50/60 transition-colors flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-[11px] font-bold text-slate-900">{enq.customerName}</span>
                      <EnquiryStatusBadge status={enq.status} />
                    </div>
                    <div className="text-xs text-slate-600 line-clamp-1">
                      {enq.productName || enq.serviceType || enq.description}
                    </div>
                    <div className="flex items-center space-x-3 text-[11px] text-slate-400">
                      <span className="flex items-center">
                        <Phone className="w-3 h-3 mr-1" /> {enq.customerPhone}
                      </span>
                      {enq.areaLocation && (
                        <span>• {enq.areaLocation}</span>
                      )}
                    </div>
                  </div>

                  <div className="text-right text-[11px] text-slate-400 flex-shrink-0">
                    {formatDate(enq.createdAt)}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
            <Link to="/admin/enquiries" className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center">
              <span>Manage Enquiry Status Pipeline</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
        </div>

        {/* Recently Added/Updated Products */}
        <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs flex flex-col justify-between">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-navy-950">Store Catalogue Items</h2>
              <p className="text-xs text-slate-500">Recent inventory modifications</p>
            </div>
            <Link to="/admin/products" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Manage Products
            </Link>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {recentProducts.map((p) => (
              <div key={p.id} className="p-4 hover:bg-slate-50/60 transition-colors flex items-center justify-between gap-3">
                <div className="flex items-center space-x-3 min-w-0">
                  {p.images?.[0] ? (
                    <img
                      src={p.images[0].publicUrl}
                      alt={p.name}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center flex-shrink-0">
                      <Package className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <Link
                      to={`/admin/products/${p.id}/edit`}
                      className="text-xs font-bold text-slate-900 hover:text-brand-600 truncate block"
                    >
                      {p.name}
                    </Link>
                    <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                      <span>{p.brand}</span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">
                        {p.price !== null ? formatINR(p.price) : 'Custom'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 flex-shrink-0">
                  <AvailabilityBadge status={p.availabilityStatus} size="sm" />
                  <Link to={`/admin/products/${p.id}/edit`}>
                    <Button variant="ghost" size="sm" className="text-xs px-2 py-1">
                      Edit
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-100 text-center">
            <Link to="/admin/products/new" className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center">
              <span>Create New Hardware Product</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
