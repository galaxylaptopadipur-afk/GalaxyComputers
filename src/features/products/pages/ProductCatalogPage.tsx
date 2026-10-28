import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Product, Category, ProductAvailability } from '@/types';
import type { ProductFilter } from '@/lib/database/interfaces';
import { productRepository, categoryRepository } from '@/lib/database/repositories';
import { ProductFilters } from '../components/ProductFilters';
import { ProductGrid } from '../components/ProductGrid';
import { Button } from '@/components/ui/Button';
import { ChevronLeft, ChevronRight, Package } from 'lucide-react';

export const ProductCatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Parse initial filters from URL search params
  const currentCategory = searchParams.get('category') || undefined;
  const currentBrand = searchParams.get('brand') || undefined;
  const currentSearch = searchParams.get('q') || undefined;
  const currentAvailability = (searchParams.get('availability') as ProductAvailability) || undefined;
  const currentSort = (searchParams.get('sort') as any) || 'newest';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  const [filter, setFilter] = useState<ProductFilter>({
    categoryId: currentCategory,
    brand: currentBrand,
    search: currentSearch,
    availability: currentAvailability,
    sortBy: currentSort,
    page: currentPage,
    pageSize: 12,
  });

  // Load Categories & Brands once
  useEffect(() => {
    async function loadMeta() {
      try {
        const [catList, brandList] = await Promise.all([
          categoryRepository.listActive(),
          productRepository.getBrands(),
        ]);
        setCategories(catList);
        setBrands(brandList);
      } catch (err) {
        console.error('Error loading filter meta', err);
      }
    }
    loadMeta();
  }, []);

  // Fetch Products whenever filter changes
  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await productRepository.listPublished(filter);
      setProducts(result.items);
      setTotalCount(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setIsLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Synchronize state with URL search params
  const handleFilterChange = (newParams: Partial<ProductFilter>) => {
    const updated = { ...filter, ...newParams };
    setFilter(updated);

    const params = new URLSearchParams();
    if (updated.categoryId) params.set('category', updated.categoryId);
    if (updated.brand) params.set('brand', updated.brand);
    if (updated.search) params.set('q', updated.search);
    if (updated.availability) params.set('availability', updated.availability);
    if (updated.sortBy && updated.sortBy !== 'newest') params.set('sort', updated.sortBy);
    if (updated.page && updated.page > 1) params.set('page', updated.page.toString());

    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setFilter({
      categoryId: undefined,
      brand: undefined,
      search: undefined,
      availability: undefined,
      sortBy: 'newest',
      page: 1,
      pageSize: 12,
    });
    setSearchParams(new URLSearchParams());
  };

  const handlePageChange = (newPage: number) => {
    handleFilterChange({ page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Page Header */}
      <div className="space-y-1">
        <div className="flex items-center space-x-2 text-xs font-semibold text-brand-600 uppercase tracking-wider">
          <Package className="w-3.5 h-3.5" />
          <span>Galaxy Computers • In-Store & Order Stock</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
          Computer Products & Accessories
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Showing {totalCount} {totalCount === 1 ? 'item' : 'items'} available for delivery or store pickup in Gandhidham.
        </p>
      </div>

      {/* Filter Component */}
      <ProductFilters
        categories={categories}
        brands={brands}
        filter={filter}
        onFilterChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Product Grid */}
      <ProductGrid
        products={products}
        isLoading={isLoading}
        onResetFilters={handleResetFilters}
      />

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="pt-8 flex items-center justify-between border-t border-slate-200">
          <div className="text-xs text-slate-500">
            Page <span className="font-semibold text-slate-800">{filter.page}</span> of{' '}
            <span className="font-semibold text-slate-800">{totalPages}</span>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              disabled={filter.page === 1}
              onClick={() => handlePageChange((filter.page || 1) - 1)}
              leftIcon={<ChevronLeft className="w-4 h-4" />}
            >
              Previous
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={filter.page === totalPages}
              onClick={() => handlePageChange((filter.page || 1) + 1)}
              rightIcon={<ChevronRight className="w-4 h-4" />}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
