import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { CustomerLayout } from '@/components/layout/CustomerLayout';

// Public Pages
import { HomePage } from '@/pages/HomePage';
import { ContactPage } from '@/pages/ContactPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProductCatalogPage } from '@/features/products/pages/ProductCatalogPage';
import { ProductDetailPage } from '@/features/products/pages/ProductDetailPage';
import { CategoriesPage } from '@/features/categories/pages/CategoriesPage';
import { CctvServicesPage } from '@/features/cctv/pages/CctvServicesPage';
import { ReviewsPage } from '@/features/reviews/pages/ReviewsPage';

// Customer Pages
import { CustomerLoginPage } from '@/features/customers/pages/CustomerLoginPage';
import { CustomerAccountPage } from '@/features/customers/pages/CustomerAccountPage';

// Admin Pages
import { AdminLoginPage } from '@/features/admin/pages/AdminLoginPage';
import { AdminDashboardPage } from '@/features/admin/pages/AdminDashboardPage';
import { AdminProductsPage } from '@/features/admin/pages/AdminProductsPage';
import { AdminProductEditorPage } from '@/features/admin/pages/AdminProductEditorPage';
import { AdminCategoriesPage } from '@/features/admin/pages/AdminCategoriesPage';
import { AdminEnquiriesPage } from '@/features/admin/pages/AdminEnquiriesPage';
import { AdminCustomersPage } from '@/features/admin/pages/AdminCustomersPage';
import { AdminReviewsPage } from '@/features/admin/pages/AdminReviewsPage';
import { AdminAdminsPage } from '@/features/admin/pages/AdminAdminsPage';
import { AdminSettingsPage } from '@/features/admin/pages/AdminSettingsPage';
import { AdminAuditLogsPage } from '@/features/admin/pages/AdminAuditLogsPage';

export const router = createBrowserRouter([
  // Public Routes (Header + Footer)
  {
    path: '/',
    element: <PublicLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'products', element: <ProductCatalogPage /> },
      { path: 'products/:slug', element: <ProductDetailPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      { path: 'cctv-services', element: <CctvServicesPage /> },
      { path: 'reviews', element: <ReviewsPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'customer/login', element: <CustomerLoginPage /> },

      // Verified Customer Portal Routes
      {
        path: 'customer',
        element: <CustomerLayout />,
        children: [
          { path: 'account', element: <CustomerAccountPage /> },
        ],
      },
    ],
  },

  // Admin Login (Standalone)
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
  },

  // Protected Admin Routes
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: 'products', element: <AdminProductsPage /> },
      { path: 'products/new', element: <AdminProductEditorPage /> },
      { path: 'products/:id/edit', element: <AdminProductEditorPage /> },
      { path: 'categories', element: <AdminCategoriesPage /> },
      { path: 'enquiries', element: <AdminEnquiriesPage /> },
      { path: 'customers', element: <AdminCustomersPage /> },
      { path: 'reviews', element: <AdminReviewsPage /> },
      { path: 'admins', element: <AdminAdminsPage /> },
      { path: 'settings', element: <AdminSettingsPage /> },
      { path: 'audit-logs', element: <AdminAuditLogsPage /> },
    ],
  },

  // Fallback 404
  {
    path: '*',
    element: <PublicLayout />,
    children: [{ path: '*', element: <NotFoundPage /> }],
  },
]);
