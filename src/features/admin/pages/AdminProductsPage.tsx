import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import type { Product, Category, ProductAvailability, ProductPublication } from '@/types';
import type { ProductFilter } from '@/lib/database/interfaces';
import { productRepository, categoryRepository } from '@/lib/database/repositories';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AvailabilityBadge, PublicationBadge, PriceVisibilityBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import { formatINR, formatDate } from '@/lib/formatting/formatters';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Package,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
} from 'lucide-react';

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [filter, setFilter] = useState<ProductFilter>({
    page: 1,
    pageSize: 10,
    search: '',
  });

  // Delete modal state
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load Categories & Brands
  useEffect(() => {
    async function loadMeta() {
      try {
        const [cats, bList] = await Promise.all([
          categoryRepository.listAll(),
          productRepository.getBrands(),
        ]);
        setCategories(cats);
        setBrands(bList);
      } catch (err) {
        console.error('Failed to load product meta', err);
      }
    }
    loadMeta();
  }, []);

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await productRepository.listAdmin(filter);
      setProducts(result.items);
      setTotalCount(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error('Failed to load admin products', err);
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Quick toggle stock status
  const handleToggleStock = async (product: Product) => {
    const newStatus: ProductAvailability =
      product.availabilityStatus === 'in_stock' ? 'out_of_stock' : 'in_stock';
    try {
      await productRepository.update(product.id, { availabilityStatus: newStatus });
      await fetchProducts();
    } catch (err) {
      alert('Failed to update stock status.');
    }
  };

  // Quick toggle publication
  const handleTogglePublication = async (product: Product) => {
    const newStatus: ProductPublication =
      product.publicationStatus === 'published' ? 'hidden' : 'published';
    try {
      await productRepository.update(product.id, { publicationStatus: newStatus });
      await fetchProducts();
    } catch (err) {
      alert('Failed to update publication status.');
    }
  };

  // Delete confirmation
  const handleConfirmDelete = async () => {
    if (!deleteProduct) return;
    setIsDeleting(true);
    try {
      await productRepository.delete(deleteProduct.id);
      setDeleteProduct(null);
      await fetchProducts();
    } catch (err: any) {
      alert(err.message || 'Failed to delete product.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Add CTA */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
            Product Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Create, edit, manage price visibility policies, and track stock availability.
          </p>
        </div>

        <Link to="/admin/products/new">
          <Button variant="accent" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
            Add New Product
          </Button>
        </Link>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-1">
            <Input
              placeholder="Search by name, brand..."
              value={filter.search || ''}
              onChange={(e) => setFilter({ ...filter, search: e.target.value, page: 1 })}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          <div>
            <select
              value={filter.categoryId || ''}
              onChange={(e) => setFilter({ ...filter, categoryId: e.target.value || undefined, page: 1 })}
              className="w-full py-2.5 px-3 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filter.availability || ''}
              onChange={(e) =>
                setFilter({
                  ...filter,
                  availability: (e.target.value as ProductAvailability) || undefined,
                  page: 1,
                })
              }
              className="w-full py-2.5 px-3 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All Availability</option>
              <option value="in_stock">In Stock</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="on_request">On Request</option>
              <option value="discontinued">Discontinued</option>
            </select>
          </div>

          <div>
            <select
              value={filter.publicationStatus || ''}
              onChange={(e) =>
                setFilter({
                  ...filter,
                  publicationStatus: (e.target.value as ProductPublication) || undefined,
                  page: 1,
                })
              }
              className="w-full py-2.5 px-3 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">All Publication Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="hidden">Hidden</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-16">
            <LoadingSpinner label="Loading products..." />
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <Package className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No products match your filters</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search criteria or create a new product item.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4">Product Details</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price & Policy</th>
                  <th className="py-3.5 px-4">Availability</th>
                  <th className="py-3.5 px-4">Publication</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        {p.images?.[0] ? (
                          <img
                            src={p.images[0].publicUrl}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-400 flex items-center justify-center flex-shrink-0">
                            <Package className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            to={`/admin/products/${p.id}/edit`}
                            className="font-bold text-slate-900 hover:text-brand-600 block truncate max-w-xs"
                          >
                            {p.name}
                          </Link>
                          <div className="text-[11px] text-slate-400">
                            Brand: <span className="font-medium text-slate-600">{p.brand}</span>
                            {p.model && ` • Model: ${p.model}`}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 font-medium">
                      {p.categoryName || '—'}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">
                        {p.price !== null ? formatINR(p.price) : 'Custom'}
                      </div>
                      <PriceVisibilityBadge policy={p.priceVisibility} size="sm" />
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <AvailabilityBadge status={p.availabilityStatus} size="sm" />
                        <button
                          onClick={() => handleToggleStock(p)}
                          className="text-[10px] text-slate-400 hover:text-slate-700 underline"
                          title="Toggle between in stock and out of stock"
                        >
                          Toggle
                        </button>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-2">
                        <PublicationBadge status={p.publicationStatus} size="sm" />
                        <button
                          onClick={() => handleTogglePublication(p)}
                          className="text-[10px] text-slate-400 hover:text-slate-700 underline"
                          title="Toggle between published and hidden"
                        >
                          {p.publicationStatus === 'published' ? 'Hide' : 'Publish'}
                        </button>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <Link to={`/products/${p.slug}`} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="sm" className="p-1.5 text-slate-400 hover:text-slate-700" title="View on store">
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </Link>

                        <Link to={`/admin/products/${p.id}/edit`}>
                          <Button variant="outline" size="sm" className="p-1.5 text-brand-600" title="Edit product">
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                        </Link>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteProduct(p)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50"
                          title="Delete product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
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
              Showing page {filter.page} of {totalPages} ({totalCount} total items)
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                disabled={filter.page === 1}
                onClick={() => setFilter({ ...filter, page: (filter.page || 1) - 1 })}
                leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={filter.page === totalPages}
                onClick={() => setFilter({ ...filter, page: (filter.page || 1) + 1 })}
                rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteProduct)}
        onClose={() => setDeleteProduct(null)}
        title="Confirm Product Deletion"
        description="Are you sure you want to delete this product?"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 leading-relaxed">
            Product <span className="font-bold text-slate-900">{deleteProduct?.name}</span> will be permanently removed. If this product has historical customer enquiries, consider changing its status to <strong>Archived</strong> instead.
          </p>

          <div className="flex items-center justify-end space-x-3 pt-2">
            <Button variant="ghost" onClick={() => setDeleteProduct(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              isLoading={isDeleting}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
