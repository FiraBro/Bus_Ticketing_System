import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

import { MainLayout } from '../layouts/MainLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';

import { LoginPage } from '../pages/LoginPage';
import { SearchPage } from '../pages/SearchPage';
import { SeatSelectionPage } from '../pages/SeatSelectionPage';
import { PassengerDetailsPage } from '../pages/PassengerDetailsPage';
import { TicketPage } from '../pages/TicketPage';
import { BookingsPage } from '../pages/BookingsPage';

import { DashboardPage } from '../pages/DashboardPage';
import { RoutesPage } from '../pages/RoutesPage';
import { BusesPage } from '../pages/BusesPage';
import { TripsPage } from '../pages/TripsPage';
import { AdminBookingsPage } from '../pages/AdminBookingsPage';

function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useApp();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      
      <Route element={<MainLayout />}>
        <Route path="/" element={<SearchPage />} />
        <Route path="/search" element={<SearchPage />} />
        
        <Route path="/seat-selection" element={<ProtectedRoute><SeatSelectionPage /></ProtectedRoute>} />
        <Route path="/passenger-details" element={<ProtectedRoute><PassengerDetailsPage /></ProtectedRoute>} />
        <Route path="/ticket" element={<ProtectedRoute><TicketPage /></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute><BookingsPage /></ProtectedRoute>} />
      </Route>

      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['operator', 'admin']}><DashboardPage /></ProtectedRoute>} />
        <Route path="/routes" element={<ProtectedRoute allowedRoles={['operator', 'admin']}><RoutesPage /></ProtectedRoute>} />
        <Route path="/buses" element={<ProtectedRoute allowedRoles={['operator', 'admin']}><BusesPage /></ProtectedRoute>} />
        <Route path="/trips" element={<ProtectedRoute allowedRoles={['operator', 'admin']}><TripsPage /></ProtectedRoute>} />
        <Route path="/admin-bookings" element={<ProtectedRoute allowedRoles={['admin']}><AdminBookingsPage /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
