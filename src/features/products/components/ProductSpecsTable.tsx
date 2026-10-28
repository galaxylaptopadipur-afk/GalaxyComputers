import React from 'react';
import type { ProductSpecification } from '@/types';
import { Check, X } from 'lucide-react';

interface ProductSpecsTableProps {
  specifications: ProductSpecification[];
}

export const ProductSpecsTable: React.FC<ProductSpecsTableProps> = ({ specifications }) => {
  if (!specifications || specifications.length === 0) {
    return (
      <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-slate-200 text-sm">
        No technical specifications listed for this item yet. Please contact us for detailed datasheet.
      </div>
    );
  }

  // Filter out any blank or invalid entries
  const validSpecs = specifications.filter(
    (s) => s && s.key && s.value !== undefined && s.value !== null && s.value !== ''
  );

  // Group specifications by group name (or 'General' if no group)
  const groupedSpecs = validSpecs.reduce<Record<string, ProductSpecification[]>>((acc, spec) => {
    const groupName = spec.group?.trim() || 'General Specifications';
    if (!acc[groupName]) {
      acc[groupName] = [];
    }
    acc[groupName]!.push(spec);
    return acc;
  }, {});

  // Sort specs within each group by order property
  Object.keys(groupedSpecs).forEach((groupName) => {
    groupedSpecs[groupName]!.sort((a, b) => (a.order || 0) - (b.order || 0));
  });

  const renderValue = (spec: ProductSpecification) => {
    if (spec.type === 'boolean') {
      return Boolean(spec.value) ? (
        <span className="inline-flex items-center text-emerald-700 font-medium text-xs">
          <Check className="w-4 h-4 mr-1 text-emerald-600" /> Yes / Supported
        </span>
      ) : (
        <span className="inline-flex items-center text-slate-500 text-xs">
          <X className="w-4 h-4 mr-1 text-slate-400" /> No / Not Available
        </span>
      );
    }

    const unitString = spec.unit ? ` ${spec.unit}` : '';
    return (
      <span className="text-slate-900 font-medium text-sm">
        {String(spec.value)}
        {unitString}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {Object.entries(groupedSpecs).map(([groupName, specs]) => (
        <div key={groupName} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="bg-slate-50/80 px-4 py-2.5 border-b border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              {groupName}
            </h4>
          </div>

          <div className="divide-y divide-slate-100">
            {specs.map((spec, idx) => (
              <div
                key={`${spec.key}-${idx}`}
                className="grid grid-cols-1 sm:grid-cols-3 px-4 py-3 hover:bg-slate-50/50 transition-colors"
              >
                <div className="text-xs font-medium text-slate-500 sm:col-span-1 py-0.5">
                  {spec.key}
                </div>
                <div className="sm:col-span-2 py-0.5">{renderValue(spec)}</div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
