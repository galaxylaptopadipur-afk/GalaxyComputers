import React, { Suspense, lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { CustomerLayout } from '@/components/layout/CustomerLayout';
import { LoadingSpinner } from '@/components/feedback/LoadingSpinner';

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

// Admin Pages (Code-split to keep public bundle lean)
const AdminLoginPage = lazy(() =>
  import('@/features/admin/pages/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('@/features/admin/pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('@/features/admin/pages/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminProductEditorPage = lazy(() =>
  import('@/features/admin/pages/AdminProductEditorPage').then((m) => ({ default: m.AdminProductEditorPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('@/features/admin/pages/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminEnquiriesPage = lazy(() =>
  import('@/features/admin/pages/AdminEnquiriesPage').then((m) => ({ default: m.AdminEnquiriesPage }))
);
const AdminCustomersPage = lazy(() =>
  import('@/features/admin/pages/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminReviewsPage = lazy(() =>
  import('@/features/admin/pages/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage }))
);
const AdminAdminsPage = lazy(() =>
  import('@/features/admin/pages/AdminAdminsPage').then((m) => ({ default: m.AdminAdminsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('@/features/admin/pages/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminAuditLogsPage = lazy(() =>
  import('@/features/admin/pages/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage }))
);

const withSuspense = (element: React.ReactNode) => (
  <Suspense fallback={<LoadingSpinner fullPage label="Loading admin module..." />}>
    {element}
  </Suspense>
);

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
    element: withSuspense(<AdminLoginPage />),
  },

  // Protected Admin Routes
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: withSuspense(<AdminDashboardPage />) },
      { path: 'products', element: withSuspense(<AdminProductsPage />) },
      { path: 'products/new', element: withSuspense(<AdminProductEditorPage />) },
      { path: 'products/:id/edit', element: withSuspense(<AdminProductEditorPage />) },
      { path: 'categories', element: withSuspense(<AdminCategoriesPage />) },
      { path: 'enquiries', element: withSuspense(<AdminEnquiriesPage />) },
      { path: 'customers', element: withSuspense(<AdminCustomersPage />) },
      { path: 'reviews', element: withSuspense(<AdminReviewsPage />) },
      { path: 'admins', element: withSuspense(<AdminAdminsPage />) },
      { path: 'settings', element: withSuspense(<AdminSettingsPage />) },
      { path: 'audit-logs', element: withSuspense(<AdminAuditLogsPage />) },
    ],
  },

  // Fallback 404
  {
    path: '*',
    element: <PublicLayout />,
    children: [{ path: '*', element: <NotFoundPage /> }],
  },
]);
