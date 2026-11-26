import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { PublicLayout } from '../layouts/PublicLayout';
import { PassengerLayout } from '../layouts/PassengerLayout';
import { AuthGuard } from './guards/AuthGuard';

// Helper component to route /dashboard based on user role
function DashboardRedirect() {
  const { user } = useApp();
  if (user?.role === 'operator' || user?.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Navigate to="/passenger/dashboard" replace />;
}

// Public Pages
import { LandingPage } from '../features/trips/pages/LandingPage';
import { SearchResultsPage } from '../features/trips/pages/SearchResultsPage';
import { SeatSelectionPage } from '../features/seats/pages/SeatSelectionPage';
import { AuthPage } from '../features/auth/pages/AuthPage';

// Passenger Pages
import { PassengerDashboard } from '../features/passenger/pages/PassengerDashboard';
import { CheckoutPage } from '../features/passenger/pages/CheckoutPage';
import { TicketPage } from '../features/tickets/pages/TicketPage';
import { MyBookingsPage } from '../features/passenger/pages/MyBookingsPage';
import { ProfilePage } from '../features/passenger/pages/ProfilePage';

// Admin / Operator Views
import { DashboardPage } from '../pages/DashboardPage';
import { RoutesPage } from '../pages/RoutesPage';
import { BusesPage } from '../pages/BusesPage';
import { TripsPage } from '../pages/TripsPage';
import { AdminBookingsPage } from '../pages/AdminBookingsPage';
import { DashboardLayout } from '../layouts/DashboardLayout';

export function AppRouter() {
  return (
    <Routes>
      {/* Public Routes with Public Layout */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/search" element={<SearchResultsPage />} />
        <Route path="/trips/:id" element={<SeatSelectionPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/forgot-password" element={<AuthPage />} />
      </Route>

      {/* Protected Passenger Portal with Passenger Layout */}
      <Route
        path="/passenger"
        element={
          <AuthGuard allowedRoles={['passenger', 'operator', 'admin']}>
            <PassengerLayout />
          </AuthGuard>
        }
      >
        <Route index element={<Navigate to="/passenger/dashboard" replace />} />
        <Route path="dashboard" element={<PassengerDashboard />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="ticket" element={<TicketPage />} />
        <Route path="bookings" element={<MyBookingsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Operator & Admin Management Layout */}
      <Route
        path="/admin"
        element={
          <AuthGuard allowedRoles={['operator', 'admin']}>
            <DashboardLayout />
          </AuthGuard>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="buses" element={<BusesPage />} />
        <Route path="trips" element={<TripsPage />} />
        <Route
          path="bookings"
          element={
            <AuthGuard allowedRoles={['admin']}>
              <AdminBookingsPage />
            </AuthGuard>
          }
        />
      </Route>

      {/* Compatibility redirects for older direct links */}
      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="/bookings" element={<Navigate to="/passenger/bookings" replace />} />
      <Route path="/ticket" element={<Navigate to="/passenger/ticket" replace />} />
      <Route path="/seat-selection" element={<Navigate to="/search" replace />} />
      <Route path="/passenger-details" element={<Navigate to="/passenger/checkout" replace />} />

      {/* 404 Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
