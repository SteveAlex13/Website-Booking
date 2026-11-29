import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, matchPath } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import CustomerLayout from './layouts/CustomerLayout';
import AdminLayout from './layouts/AdminLayout';
import RequireSuperAdmin from './components/common/RequireSuperAdmin';
import TopLoadingBar from './components/common/TopLoadingBar';

// Lazy Loaded Pages
const HomePage = lazy(() => import('./pages/public/HomePage'));
const ServicesPage = lazy(() => import('./pages/public/ServicesPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));

const BookingFlowPage = lazy(() => import('./pages/customer/BookingFlowPage'));
const PaymentResultPage = lazy(() => import('./pages/customer/PaymentResultPage'));
const CustomerDashboardPage = lazy(() => import('./pages/customer/CustomerDashboardPage'));
const CustomerProfilePage = lazy(() => import('./pages/customer/CustomerProfilePage'));

const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminServicesPage = lazy(() => import('./pages/admin/AdminServicesPage'));
const AdminRoomsPage = lazy(() => import('./pages/admin/AdminRoomsPage'));
const AdminSchedulesPage = lazy(() => import('./pages/admin/AdminSchedulesPage'));
const AdminBookingsPage = lazy(() => import('./pages/admin/AdminBookingsPage'));
const AdminCustomersPage = lazy(() => import('./pages/admin/AdminCustomersPage'));
const AdminPaymentsPage = lazy(() => import('./pages/admin/AdminPaymentsPage'));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage'));
const AdminCouponsPage = lazy(() => import('./pages/admin/AdminCouponsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));

const SITE_NAME = 'The Royal Nusantara';

// Browser tab title for each route. Add one line here for every new page.
const PAGE_TITLES = [
  ['/', 'Beranda'],
  ['/services', 'Kamar & Suite'],
  ['/book/:serviceId', 'Pesan Kamar'],
  ['/payment-result/:paymentId', 'Hasil Pembayaran'],
  ['/login', 'Masuk'],
  ['/register', 'Daftar'],
  ['/customer/dashboard', 'Reservasi Saya'],
  ['/customer/profile', 'Profil Tamu'],
  ['/admin/dashboard', 'Dashboard Hotel'],
  ['/admin/bookings', 'Reservasi & Front Desk'],
  ['/admin/rooms', 'Unit Kamar Fisik'],
  ['/admin/services', 'Tipe Kamar & Suite'],
  ['/admin/categories', 'Layanan Tambahan'],
  ['/admin/coupons', 'Kupon & Promo'],
  ['/admin/schedules', 'Profil Hotel'],
  ['/admin/customers', 'Buku Tamu'],
  ['/admin/users', 'Kelola User'],
  ['/admin/payments', 'Transaksi Pembayaran'],
  ['/admin/reports', 'Laporan Finansial'],
  ['/admin/profile', 'Profil Pengguna'],
];

function DocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const match = PAGE_TITLES.find(([path]) => matchPath({ path, end: true }, pathname));
    document.title = match ? `${match[1]} | ${SITE_NAME}` : SITE_NAME;
  }, [pathname]);

  return null;
}

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 border-3 border-amber-600/25 border-t-amber-600 rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <DocumentTitle />
          <TopLoadingBar />
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Public Website */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/book/:serviceId" element={<BookingFlowPage />} />
                <Route path="/payment-result/:paymentId" element={<PaymentResultPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              {/* Customer Area */}
              <Route element={<CustomerLayout />}>
                <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
                <Route path="/customer/profile" element={<CustomerProfilePage />} />
              </Route>

              {/* Admin Area */}
              <Route element={<AdminLayout />}>
                {/* Front desk + super admin */}
                <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                <Route path="/admin/rooms" element={<AdminRoomsPage />} />
                <Route path="/admin/bookings" element={<AdminBookingsPage />} />
                <Route path="/admin/customers" element={<AdminCustomersPage />} />
                <Route path="/admin/profile" element={<CustomerProfilePage />} />

                {/* Super admin only */}
                <Route path="/admin/categories" element={<RequireSuperAdmin><AdminCategoriesPage /></RequireSuperAdmin>} />
                <Route path="/admin/coupons" element={<RequireSuperAdmin><AdminCouponsPage /></RequireSuperAdmin>} />
                <Route path="/admin/services" element={<RequireSuperAdmin><AdminServicesPage /></RequireSuperAdmin>} />
                <Route path="/admin/schedules" element={<RequireSuperAdmin><AdminSchedulesPage /></RequireSuperAdmin>} />
                <Route path="/admin/users" element={<RequireSuperAdmin><AdminUsersPage /></RequireSuperAdmin>} />
                <Route path="/admin/payments" element={<RequireSuperAdmin><AdminPaymentsPage /></RequireSuperAdmin>} />
                <Route path="/admin/reports" element={<RequireSuperAdmin><AdminReportsPage /></RequireSuperAdmin>} />
              </Route>

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
