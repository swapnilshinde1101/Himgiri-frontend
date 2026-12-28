import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/shared/ProtectedRoute';
import PlatformProtectedRoute from '../components/shared/PlatformProtectedRoute';
import TenantThemeProvider from '../components/shared/TenantThemeProvider';
import AdminLayout from '../components/layout/AdminLayout';
import LoadingSpinner from '../components/shared/LoadingSpinner';

// Lazy loaded customer storefront routes
const CustomerHome = lazy(() => import('../pages/customer/CustomerHome'));
const ConfirmationPage = lazy(() => import('../pages/customer/ConfirmationPage'));

// Lazy loaded admin routes for code-splitting
const AdminLoginPage = lazy(() => import('../pages/admin/LoginPage'));
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage'));
const AdminOrdersPage = lazy(() => import('../pages/admin/orders/OrdersPage'));
const AdminOrderDetailPage = lazy(() => import('../pages/admin/orders/OrderDetailPage'));

// Accounts features
const AccountsDashboard = lazy(() => import('../features/accounts/AccountsDashboard'));
const InvoicesPage = lazy(() => import('../features/accounts/InvoicesPage'));
const VendorsPage = lazy(() => import('../features/accounts/VendorsPage'));

// Inventory features
const InventoryDashboard = lazy(() => import('../features/inventory/InventoryDashboard'));
const ItemsPage = lazy(() => import('../features/inventory/ItemsPage'));
const StockPage = lazy(() => import('../features/inventory/StockPage'));
const KitsPage = lazy(() => import('../features/inventory/KitsPage'));
const GradesPage = lazy(() => import('../features/inventory/GradesPage'));
const CategoriesPage = lazy(() => import('../features/inventory/CategoriesPage'));
const StockHistoryPage = lazy(() => import('../features/inventory/StockHistoryPage'));

// Reports features
const ReportsDashboard = lazy(() => import('../features/reports/ReportsDashboard'));
const InventoryReportsPage = lazy(() => import('../features/reports/InventoryReportsPage'));
const AccountReportsPage = lazy(() => import('../features/reports/AccountReportsPage'));
const StaffReportsPage = lazy(() => import('../features/reports/StaffReportsPage'));

// Settings features
const SettingsDashboard = lazy(() => import('../features/settings/SettingsDashboard'));
const EntitySettingsPage = lazy(() => import('../features/settings/EntitySettingsPage'));
const GstRatesPage = lazy(() => import('../features/settings/GstRatesPage'));
const StaffSettingsPage = lazy(() => import('../features/settings/StaffSettingsPage'));
const EmailSettingsPage = lazy(() => import('../features/settings/EmailSettingsPage'));
const BrandingSettingsPage = lazy(() => import('../features/settings/BrandingSettingsPage'));
const PaymentSettingsPage = lazy(() => import('../features/settings/PaymentSettingsPage'));
const WhatsAppSettingsPage = lazy(() => import('../features/settings/WhatsAppSettingsPage'));

// Platform super-admin features
const PlatformDashboardPage = lazy(() => import('../features/platform/PlatformDashboardPage'));
const PlatformTenantsPage = lazy(() => import('../features/platform/PlatformTenantsPage'));
const TenantDetailPage = lazy(() => import('../features/platform/TenantDetailPage'));
const PlatformSettingsPage = lazy(() => import('../features/platform/PlatformSettingsPage'));
const PlatformErrorsPage = lazy(() => import('../features/platform/PlatformErrorsPage'));
const PlatformAuditLogsPage = lazy(() => import('../features/platform/PlatformAuditLogsPage'));
const PlatformAdminsPage = lazy(() => import('../features/platform/PlatformAdminsPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center bg-gray-50"><LoadingSpinner size="lg" /></div>}>
      <Routes>
        {/* Public customer routes — Subdomain / Custom Domain (and localhost default) */}
        <Route path="/" element={<TenantThemeProvider><CustomerHome /></TenantThemeProvider>} />
        <Route path="/lookup" element={<TenantThemeProvider><CustomerHome /></TenantThemeProvider>} />
        <Route path="/confirmation/:orderId" element={<TenantThemeProvider><ConfirmationPage /></TenantThemeProvider>} />

        {/* Public customer routes — Path-slug storefronts (/s/:orgSlug) */}
        <Route path="/s/:orgSlug" element={<TenantThemeProvider><CustomerHome /></TenantThemeProvider>} />
        <Route path="/s/:orgSlug/lookup" element={<TenantThemeProvider><CustomerHome /></TenantThemeProvider>} />
        <Route path="/s/:orgSlug/confirmation/:orderId" element={<TenantThemeProvider><ConfirmationPage /></TenantThemeProvider>} />

        {/* Auth routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Platform SuperAdmin routes */}
        <Route
          path="/platform"
          element={
            <PlatformProtectedRoute>
              <AdminLayout />
            </PlatformProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/platform/dashboard" replace />} />
          <Route path="dashboard" element={<PlatformDashboardPage />} />
          <Route path="tenants" element={<PlatformTenantsPage />} />
          <Route path="tenants/:id" element={<TenantDetailPage />} />
          <Route path="errors" element={<PlatformErrorsPage />} />
          <Route path="audit-logs" element={<PlatformAuditLogsPage />} />
          <Route path="admins" element={<PlatformAdminsPage />} />
          <Route path="settings" element={<PlatformSettingsPage />} />
        </Route>

        {/* Protected Admin routes with shared Layout */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />

          {/* Nested Inventory Module with Tabs */}
          <Route
            path="inventory"
            element={
              <ProtectedRoute allowedRoles={['SuperAdmin', 'InventoryManager']}>
                <InventoryDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="items" replace />} />
            <Route path="items" element={<ItemsPage />} />
            <Route path="stock" element={<StockPage />} />
            <Route path="kits" element={<KitsPage />} />
            <Route path="grades" element={<GradesPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="history" element={<StockHistoryPage />} />
          </Route>

          {/* Nested Accounts & Billing Module with Tabs */}
          <Route
            path="accounts"
            element={
              <ProtectedRoute allowedRoles={['SuperAdmin', 'OrderManager']}>
                <AccountsDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="orders" replace />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="orders/:id" element={<AdminOrderDetailPage />} />
            <Route path="invoices" element={<InvoicesPage />} />
            <Route path="vendors" element={<VendorsPage />} />
          </Route>

          <Route
            path="reports"
            element={
              <ProtectedRoute allowedRoles={['SuperAdmin']}>
                <ReportsDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="inventory" replace />} />
            <Route path="inventory" element={<InventoryReportsPage />} />
            <Route path="accounts" element={<AccountReportsPage />} />
            <Route path="staff" element={<StaffReportsPage />} />
          </Route>

          {/* Nested Settings Module with Tabs */}
          <Route
            path="settings"
            element={
              <ProtectedRoute allowedRoles={['SuperAdmin']}>
                <SettingsDashboard />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="entity" replace />} />
            <Route path="entity" element={<EntitySettingsPage />} />
            <Route path="branding" element={<BrandingSettingsPage />} />
            <Route path="payments" element={<PaymentSettingsPage />} />
            <Route path="whatsapp" element={<WhatsAppSettingsPage />} />
            <Route path="gst" element={<GstRatesPage />} />
            <Route path="staff" element={<StaffSettingsPage />} />
            <Route path="email" element={<EmailSettingsPage />} />
          </Route>
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
