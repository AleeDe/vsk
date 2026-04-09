import React from 'react';
import { createBrowserRouter, Navigate, RouterProvider, useLocation } from 'react-router-dom';
import RootLayout from '../components/layout/RootLayout';
import { useAuthStore } from '../store/authStore';

// ─── Lazy page imports ────────────────────────────────────────────────────────
const HomePage          = React.lazy(() => import('../pages/customer/HomePage'));
const ResetPasswordPage = React.lazy(() => import('../pages/customer/ResetPasswordPage'));
const DestinationsPage  = React.lazy(() => import('../pages/customer/DestinationsPage'));
const DestinationDetailPage = React.lazy(() => import('../pages/customer/DestinationDetailPage'));
const WishlistPage      = React.lazy(() => import('../pages/customer/WishlistPage'));
const NotificationsPage = React.lazy(() => import('../pages/customer/NotificationsPage'));
const SettingsPage      = React.lazy(() => import('../pages/customer/SettingsPage'));
const ServicesPage      = React.lazy(() => import('../pages/customer/ServicesPage'));
const ProductsPage      = React.lazy(() => import('../pages/customer/ProductsPage'));
const ServiceDetailPage = React.lazy(() => import('../pages/customer/ServiceDetailPage'));
const ProductDetailPage = React.lazy(() => import('../pages/customer/ProductDetailPage'));
const CartPage          = React.lazy(() => import('../pages/customer/CartPage'));
const CheckoutPage      = React.lazy(() => import('../pages/customer/CheckoutPage'));
const OrderConfirmPage  = React.lazy(() => import('../pages/customer/OrderConfirmPage'));
const DashboardPage     = React.lazy(() => import('../pages/customer/DashboardPage'));
const PartnerDashboard  = React.lazy(() => import('../pages/partner/PartnerDashboard'));
const PartnerOnboarding = React.lazy(() => import('../pages/partner/PartnerOnboarding'));
const PartnerOrders     = React.lazy(() => import('../pages/partner/PartnerOrders'));
const PartnerEarnings   = React.lazy(() => import('../pages/partner/PartnerEarnings'));
const PartnerListings   = React.lazy(() => import('../pages/partner/PartnerListings'));
const AdminDashboard    = React.lazy(() => import('../pages/admin/AdminDashboard'));
const AdminPartners     = React.lazy(() => import('../pages/admin/AdminPartners'));
const AdminListings     = React.lazy(() => import('../pages/admin/AdminListings'));
const AdminOrders       = React.lazy(() => import('../pages/admin/AdminOrders'));
const AdminCategories   = React.lazy(() => import('../pages/admin/AdminCategories'));
const AdminCommissions  = React.lazy(() => import('../pages/admin/AdminCommissions'));
const NotFoundPage      = React.lazy(() => import('../pages/NotFoundPage'));

// ─── Loading fallback ──────────────────────────────────────────────────────────
const PageLoader: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-primary-100 border-t-primary-600 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-primary-600 font-bold text-sm">V</span>
        </div>
      </div>
      <p className="text-sm text-gray-400 animate-pulse">Loading VSK...</p>
    </div>
  </div>
);

type RoleName = 'customer' | 'partner' | 'admin';

const redirectForRole = (role?: RoleName) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'partner') return '/partner/dashboard';
  if (role === 'customer') return '/dashboard';
  return '/';
};

const RequireRole: React.FC<{ role: RoleName; children: React.ReactElement }> = ({ role, children }) => {
  const location = useLocation();
  const { user, isAuthenticated, isLoading, isInitialized } = useAuthStore();

  if (!isInitialized || isLoading) {
    return <PageLoader />;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== role) {
    return <Navigate to={redirectForRole(user.role)} replace />;
  }

  return children;
};

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true,           element: <React.Suspense fallback={<PageLoader />}><HomePage /></React.Suspense> },
      { path: 'auth/reset-password', element: <React.Suspense fallback={<PageLoader />}><ResetPasswordPage /></React.Suspense> },
      { path: 'destinations',  element: <React.Suspense fallback={<PageLoader />}><DestinationsPage /></React.Suspense> },
      { path: 'destinations/:slug', element: <React.Suspense fallback={<PageLoader />}><DestinationDetailPage /></React.Suspense> },
      // Services
      { path: 'services',     element: <React.Suspense fallback={<PageLoader />}><ServicesPage /></React.Suspense> },
      { path: 'services/:category', element: <React.Suspense fallback={<PageLoader />}><ServicesPage /></React.Suspense> },
      { path: 'services/:category/:id', element: <React.Suspense fallback={<PageLoader />}><ServiceDetailPage /></React.Suspense> },
      // Products
      { path: 'products',     element: <React.Suspense fallback={<PageLoader />}><ProductsPage /></React.Suspense> },
      { path: 'products/:category', element: <React.Suspense fallback={<PageLoader />}><ProductsPage /></React.Suspense> },
      { path: 'product/:id', element: <React.Suspense fallback={<PageLoader />}><ProductDetailPage /></React.Suspense> },
      // Cart & Checkout
      { path: 'cart',         element: <React.Suspense fallback={<PageLoader />}><CartPage /></React.Suspense> },
      { path: 'checkout',     element: <React.Suspense fallback={<PageLoader />}><CheckoutPage /></React.Suspense> },
      { path: 'order/:id',    element: <React.Suspense fallback={<PageLoader />}><OrderConfirmPage /></React.Suspense> },
      // Customer Dashboard
      { path: 'dashboard',    element: <React.Suspense fallback={<PageLoader />}><DashboardPage /></React.Suspense> },
      { path: 'dashboard/wishlist', element: <React.Suspense fallback={<PageLoader />}><WishlistPage /></React.Suspense> },
      { path: 'dashboard/notifications', element: <React.Suspense fallback={<PageLoader />}><NotificationsPage /></React.Suspense> },
      { path: 'dashboard/settings', element: <React.Suspense fallback={<PageLoader />}><SettingsPage /></React.Suspense> },
      { path: 'dashboard/*',  element: <React.Suspense fallback={<PageLoader />}><DashboardPage /></React.Suspense> },
      // Partner Portal
      { path: 'partner/dashboard',   element: <React.Suspense fallback={<PageLoader />}><PartnerDashboard /></React.Suspense> },
      { path: 'partner/onboarding',  element: <React.Suspense fallback={<PageLoader />}><PartnerOnboarding /></React.Suspense> },
      { path: 'partner/orders',      element: <React.Suspense fallback={<PageLoader />}><PartnerOrders /></React.Suspense> },
      { path: 'partner/earnings',    element: <React.Suspense fallback={<PageLoader />}><PartnerEarnings /></React.Suspense> },
      { path: 'partner/listings',    element: <React.Suspense fallback={<PageLoader />}><PartnerListings /></React.Suspense> },
      // Admin Dashboard
      {
        path: 'admin',
        element: (
          <RequireRole role="admin">
            <Navigate to="/admin/dashboard" replace />
          </RequireRole>
        ),
      },
      {
        path: 'admin/dashboard',
        element: (
          <RequireRole role="admin">
            <React.Suspense fallback={<PageLoader />}><AdminDashboard /></React.Suspense>
          </RequireRole>
        ),
      },
      {
        path: 'admin/partners',
        element: (
          <RequireRole role="admin">
            <React.Suspense fallback={<PageLoader />}><AdminPartners /></React.Suspense>
          </RequireRole>
        ),
      },
      {
        path: 'admin/listings',
        element: (
          <RequireRole role="admin">
            <React.Suspense fallback={<PageLoader />}><AdminListings /></React.Suspense>
          </RequireRole>
        ),
      },
      {
        path: 'admin/orders',
        element: (
          <RequireRole role="admin">
            <React.Suspense fallback={<PageLoader />}><AdminOrders /></React.Suspense>
          </RequireRole>
        ),
      },
      {
        path: 'admin/categories',
        element: (
          <RequireRole role="admin">
            <React.Suspense fallback={<PageLoader />}><AdminCategories /></React.Suspense>
          </RequireRole>
        ),
      },
      {
        path: 'admin/commissions',
        element: (
          <RequireRole role="admin">
            <React.Suspense fallback={<PageLoader />}><AdminCommissions /></React.Suspense>
          </RequireRole>
        ),
      },
      // Catch-all
      { path: '*',            element: <React.Suspense fallback={<PageLoader />}><NotFoundPage /></React.Suspense> },
    ],
  },
]);

const AppRouter: React.FC = () => <RouterProvider router={router} />;

export default AppRouter;
