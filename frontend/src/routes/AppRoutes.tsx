import { Navigate, Route, Routes } from 'react-router-dom';
import { CustomerLayout } from '@/layouts/CustomerLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useAuthStore } from '@/store/authStore';

import { HomePage } from '@/pages/customer/HomePage';
import { DestinationsPage } from '@/pages/customer/DestinationsPage';
import { DestinationDetailPage } from '@/pages/customer/DestinationDetailPage';
import { StaysPage } from '@/pages/customer/StaysPage';
import { PropertyDetailPage } from '@/pages/customer/PropertyDetailPage';
import { PackagesPage } from '@/pages/customer/PackagesPage';
import { PackageDetailPage } from '@/pages/customer/PackageDetailPage';
import { TransportPage } from '@/pages/customer/TransportPage';
import { ExperiencesPage } from '@/pages/customer/ExperiencesPage';
import { CheckoutPage } from '@/pages/customer/CheckoutPage';
import { LoginPage } from '@/pages/customer/LoginPage';
import { RegisterPage } from '@/pages/customer/RegisterPage';
import { MyTripsPage } from '@/pages/customer/MyTripsPage';
import { AccountPage } from '@/pages/customer/AccountPage';
import { ServicesPage } from '@/pages/customer/ServicesPage';
import { DevotionalPage } from '@/pages/customer/DevotionalPage';
import { EventsPage } from '@/pages/customer/EventsPage';
import { CustomPlanningPage } from '@/pages/customer/CustomPlanningPage';

import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminBookingsPage } from '@/pages/admin/AdminBookingsPage';
import { AdminPropertiesPage } from '@/pages/admin/AdminPropertiesPage';
import { AdminInventoryPage } from '@/pages/admin/AdminInventoryPage';
import { AdminPartnersPage } from '@/pages/admin/AdminPartnersPage';
import { AdminFinancePage } from '@/pages/admin/AdminFinancePage';
import {
  AdminDestinationsPage,
  AdminExperiencesPage,
  AdminPackagesPage,
  AdminTransportPage,
} from '@/pages/admin/AdminCatalogPages';
import {
  AdminCustomersPage,
  AdminOperationsPage,
  AdminReviewsPage,
} from '@/pages/admin/AdminOperationsPage';
import {
  AdminCmsPage,
  AdminReportsPage,
  AdminSettingsPage,
} from '@/pages/admin/AdminCmsReportsSettingsPage';
import {
  AdminDevotionalPage,
  AdminEnquiriesPage,
  AdminEventsPage,
  AdminServiceCategoriesPage,
  AdminServicesPage,
} from '@/pages/admin/AdminServicesEnquiriesPages';
import { AdminProfilePage } from '@/pages/admin/AdminProfilePage';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore();
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { token, isAdminUser } = useAuthStore();
  if (!token || !isAdminUser()) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Customer Website */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/destinations" element={<DestinationsPage />} />
        <Route path="/destinations/:slug" element={<DestinationDetailPage />} />
        <Route path="/stays" element={<StaysPage />} />
        <Route path="/stays/:slug" element={<PropertyDetailPage />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/packages/:slug" element={<PackageDetailPage />} />
        <Route path="/transport" element={<TransportPage />} />
        <Route path="/experiences" element={<ExperiencesPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/stays" element={<StaysPage />} />
        <Route path="/services/holiday-packages" element={<PackagesPage />} />
        <Route path="/services/devotional" element={<DevotionalPage />} />
        <Route path="/services/events" element={<EventsPage />} />
        <Route path="/services/transport" element={<TransportPage />} />
        <Route path="/services/experiences" element={<ExperiencesPage />} />
        <Route path="/services/custom-planning" element={<CustomPlanningPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/my-trips"
          element={
            <RequireAuth>
              <MyTripsPage />
            </RequireAuth>
          }
        />
        <Route
          path="/account"
          element={
            <RequireAuth>
              <AccountPage />
            </RequireAuth>
          }
        />
      </Route>

      {/* Unified Admin Panel */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="profile" element={<AdminProfilePage />} />
        <Route path="bookings" element={<AdminBookingsPage />} />
        <Route path="enquiries" element={<AdminEnquiriesPage />} />
        <Route path="service-categories" element={<AdminServiceCategoriesPage />} />
        <Route path="services" element={<AdminServicesPage />} />
        <Route path="devotional" element={<AdminDevotionalPage />} />
        <Route path="events" element={<AdminEventsPage />} />
        <Route path="properties" element={<AdminPropertiesPage />} />
        <Route path="inventory" element={<AdminInventoryPage />} />
        <Route path="partners" element={<AdminPartnersPage />} />
        <Route path="destinations" element={<AdminDestinationsPage />} />
        <Route path="packages" element={<AdminPackagesPage />} />
        <Route path="transport" element={<AdminTransportPage />} />
        <Route path="experiences" element={<AdminExperiencesPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="finance" element={<AdminFinancePage />} />
        <Route path="operations" element={<AdminOperationsPage />} />
        <Route path="reviews" element={<AdminReviewsPage />} />
        <Route path="cms" element={<AdminCmsPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
