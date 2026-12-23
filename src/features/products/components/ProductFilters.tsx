import React from 'react';
import { Search, X, SlidersHorizontal, RotateCcw } from 'lucide-react';
import type { Category, ProductAvailability } from '@/types';
import type { ProductFilter } from '@/lib/database/interfaces';
import { Button } from '@/components/ui/Button';

interface ProductFiltersProps {
  categories: Category[];
  brands: string[];
  filter: ProductFilter;
  onFilterChange: (newFilter: Partial<ProductFilter>) => void;
  onReset: () => void;
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  categories,
  brands,
  filter,
  onFilterChange,
  onReset,
}) => {
  const hasActiveFilters = Boolean(
    filter.search ||
      filter.categoryId ||
      filter.brand ||
      filter.availability ||
      (filter.sortBy && filter.sortBy !== 'newest')
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search laptops, SSDs, CCTV cameras, chargers..."
            value={filter.search || ''}
            onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
            className="block w-full pl-9 pr-9 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
          />
          {filter.search && (
            <button
              onClick={() => onFilterChange({ search: '', page: 1 })}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center space-x-2 w-full md:w-auto">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <select
            value={filter.sortBy || 'newest'}
            onChange={(e) => onFilterChange({ sortBy: e.target.value as any, page: 1 })}
            className="w-full md:w-48 py-2.5 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
          >
            <option value="newest">Recently Added</option>
            <option value="name_asc">Name: A to Z</option>
            <option value="name_desc">Name: Z to A</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Multi-Facet Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
        {/* Category Filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Product Category
          </label>
          <select
            value={filter.categoryId || ''}
            onChange={(e) => onFilterChange({ categoryId: e.target.value || undefined, page: 1 })}
            className="w-full py-2 px-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
          >
            <option value="">All Categories ({categories.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.productCount !== undefined ? `(${c.productCount})` : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Brand Filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Brand</label>
          <select
            value={filter.brand || ''}
            onChange={(e) => onFilterChange({ brand: e.target.value || undefined, page: 1 })}
            className="w-full py-2 px-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
          >
            <option value="">All Brands ({brands.length})</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        {/* Availability Filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Availability</label>
          <select
            value={filter.availability || ''}
            onChange={(e) =>
              onFilterChange({
                availability: (e.target.value as ProductAvailability) || undefined,
                page: 1,
              })
            }
            className="w-full py-2 px-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
          >
            <option value="">All Availability</option>
            <option value="in_stock">In Stock</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="on_request">On Request</option>
          </select>
        </div>
      </div>

      {/* Active Filter Clear Tag */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-slate-500">Filters applied</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            className="text-xs text-brand-600 hover:text-brand-700 hover:bg-brand-50"
          >
            Reset Filters
          </Button>
        </div>
      )}
    </div>
  );
};
