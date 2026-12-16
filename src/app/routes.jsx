import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';

const HomePage = lazy(() => import('../pages/public/HomePage'));
const AboutPage = lazy(() => import('../pages/public/AboutPage'));
const HallsPage = lazy(() => import('../pages/public/HallsPage'));
const HallDetailsPage = lazy(() => import('../pages/public/HallDetailsPage'));
const FacilitiesPage = lazy(() => import('../pages/public/FacilitiesPage'));
const BookingPage = lazy(() => import('../pages/public/BookingPage'));
const BookingSuccessPage = lazy(() => import('../pages/public/BookingSuccessPage'));
const BookingStatusPage = lazy(() => import('../pages/public/BookingStatusPage'));
const ContactPage = lazy(() => import('../pages/public/ContactPage'));

const AdminLoginPage = lazy(() => import('../pages/admin/AdminLoginPage'));
const AdminSignupPage = lazy(() => import('../pages/admin/AdminSignupPage'));
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage'));
const CalendarPage = lazy(() => import('../pages/admin/CalendarPage'));
const BookingsPage = lazy(() => import('../pages/admin/BookingsPage'));
const HallsManagementPage = lazy(() => import('../pages/admin/HallsManagementPage'));
const CustomerInboxPage = lazy(() => import('../pages/admin/CustomerInboxPage'));
const CustomersPage = lazy(() => import('../pages/admin/CustomersPage'));
const PaymentsPage = lazy(() => import('../pages/admin/PaymentsPage'));
const InvoicesPage = lazy(() => import('../pages/admin/InvoicesPage'));
const ExpensesPage = lazy(() => import('../pages/admin/ExpensesPage'));
const ReportsPage = lazy(() => import('../pages/admin/ReportsPage'));
const SettingsPage = lazy(() => import('../pages/admin/SettingsPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

function RouteLoading() {
  return (
    <Box sx={{ minHeight: '40vh', display: 'grid', placeItems: 'center', py: 6 }}>
      <CircularProgress color="primary" />
    </Box>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoading />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/halls" element={<HallsPage />} />
        <Route path="/halls/:id" element={<HallDetailsPage />} />
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/booking/success/:reference" element={<BookingSuccessPage />} />
        <Route path="/booking-status" element={<BookingStatusPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/signup" element={<AdminSignupPage />} />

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
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="halls" element={<HallsManagementPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="inbox" element={<CustomerInboxPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="invoices" element={<InvoicesPage />} />
        <Route path="expenses" element={<ExpensesPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
  );
}
