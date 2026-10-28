import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Category } from '@/types';
import { categoryRepository } from '@/lib/database/repositories';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';
import {
  Layers,
  ArrowRight,
  Camera,
  Laptop,
  HardDrive,
  Cpu,
  Zap,
  Radio,
  Monitor,
  MousePointer,
} from 'lucide-react';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const list = await categoryRepository.listActive();
        setCategories(list);
      } catch (err) {
        console.error('Failed to load categories', err);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const getCategoryIcon = (slug: string) => {
    if (slug.includes('cctv')) return Camera;
    if (slug.includes('laptop')) return Laptop;
    if (slug.includes('ram') || slug.includes('storage')) return HardDrive;
    if (slug.includes('charger') || slug.includes('power')) return Zap;
    if (slug.includes('networking') || slug.includes('router')) return Radio;
    if (slug.includes('monitor') || slug.includes('display')) return Monitor;
    if (slug.includes('keyboard') || slug.includes('mice')) return MousePointer;
    return Cpu;
  };

  if (isLoading) {
    return <LoadingSpinner fullPage label="Loading product categories..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title */}
      <div className="space-y-1">
        <div className="flex items-center space-x-2 text-xs font-semibold text-brand-600 uppercase tracking-wider">
          <Layers className="w-3.5 h-3.5" />
          <span>Product Taxonomy</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-navy-950 tracking-tight">
          Hardware & Accessories Categories
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
          Browse computer hardware, surveillance systems, and replacement accessories stocked at Galaxy Computers in Gandhidham.
        </p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          const IconComponent = getCategoryIcon(cat.slug);
          return (
            <Link
              key={cat.id}
              to={`/products?category=${cat.id}`}
              className="group bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs hover:border-brand-500 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white transition-colors flex items-center justify-center shadow-xs">
                  <IconComponent className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 group-hover:text-brand-600 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {cat.description || 'Quality components and accessories tested for optimal performance.'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 mt-6 flex items-center justify-between text-xs text-slate-400 group-hover:text-brand-600">
                <span className="font-semibold text-slate-600">
                  {cat.productCount !== undefined ? `${cat.productCount} Products` : 'Browse Stock'}
                </span>
                <div className="flex items-center space-x-1 font-semibold">
                  <span>View Catalogue</span>
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
