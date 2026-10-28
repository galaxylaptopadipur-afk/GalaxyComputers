import React from 'react';
import type { ProductAvailability, ProductPublication, PriceVisibility, EnquiryStatus, ReviewStatus } from '@/types';

type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral'
  | 'brand';

export interface BadgeProps {
  children?: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  className = '',
  size = 'md',
}) => {
  const sizeStyles = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
  };

  const variantStyles: Record<BadgeVariant, string> = {
    default: 'bg-slate-100 text-slate-800 border-slate-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    info: 'bg-sky-50 text-sky-700 border-sky-200',
    brand: 'bg-brand-50 text-brand-700 border-brand-200',
    neutral: 'bg-slate-800 text-slate-100 border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export const AvailabilityBadge: React.FC<{ status: ProductAvailability; size?: 'sm' | 'md' }> = ({
  status,
  size = 'md',
}) => {
  switch (status) {
    case 'in_stock':
      return <Badge variant="success" size={size}>In Stock</Badge>;
    case 'out_of_stock':
      return <Badge variant="danger" size={size}>Out of Stock</Badge>;
    case 'on_request':
      return <Badge variant="brand" size={size}>On Request</Badge>;
    case 'discontinued':
      return <Badge variant="default" size={size}>Discontinued</Badge>;
    default:
      return null;
  }
};

export const PriceVisibilityBadge: React.FC<{ policy: PriceVisibility; size?: 'sm' | 'md' }> = ({
  policy,
  size = 'sm',
}) => {
  switch (policy) {
    case 'public':
      return <Badge variant="success" size={size}>Public Price</Badge>;
    case 'restricted':
      return <Badge variant="brand" size={size}>Verified Only</Badge>;
    case 'hidden':
      return <Badge variant="warning" size={size}>Enquire for Deal</Badge>;
    default:
      return null;
  }
};

export const PublicationBadge: React.FC<{ status: ProductPublication; size?: 'sm' | 'md' }> = ({
  status,
  size = 'sm',
}) => {
  switch (status) {
    case 'published':
      return <Badge variant="success" size={size}>Published</Badge>;
    case 'draft':
      return <Badge variant="warning" size={size}>Draft</Badge>;
    case 'hidden':
      return <Badge variant="default" size={size}>Hidden</Badge>;
    case 'archived':
      return <Badge variant="danger" size={size}>Archived</Badge>;
    default:
      return null;
  }
};

export const EnquiryStatusBadge: React.FC<{ status: EnquiryStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'sm',
}) => {
  switch (status) {
    case 'new':
      return <Badge variant="danger" size={size}>New Lead</Badge>;
    case 'contacted':
      return <Badge variant="brand" size={size}>Contacted</Badge>;
    case 'negotiating':
      return <Badge variant="warning" size={size}>Negotiating</Badge>;
    case 'converted':
      return <Badge variant="success" size={size}>Converted</Badge>;
    case 'closed':
      return <Badge variant="default" size={size}>Closed</Badge>;
    case 'spam':
      return <Badge variant="neutral" size={size}>Spam</Badge>;
    default:
      return null;
  }
};

export const ReviewStatusBadge: React.FC<{ status: ReviewStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'sm',
}) => {
  switch (status) {
    case 'approved':
      return <Badge variant="success" size={size}>Approved</Badge>;
    case 'pending':
      return <Badge variant="warning" size={size}>Pending Approval</Badge>;
    case 'rejected':
      return <Badge variant="danger" size={size}>Rejected</Badge>;
    case 'hidden':
      return <Badge variant="default" size={size}>Hidden</Badge>;
    default:
      return null;
  }
};
