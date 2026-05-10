import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TravelerDashboard from './pages/traveler/TravelerDashboard';
import BrowsePackages from './pages/traveler/BrowsePackages';
import PackageDetail from './pages/traveler/PackageDetail';
import MyBookings from './pages/traveler/MyBookings';
import InvoicePage from './pages/traveler/InvoicePage';
import ProfilePage from './pages/traveler/ProfilePage';
import BudgetEstimator from './pages/traveler/BudgetEstimator';
import VendorDashboard from './pages/vendor/VendorDashboard';
import ManagePackages from './pages/vendor/ManagePackages';
import VendorBookings from './pages/vendor/VendorBookings';
import VendorRevenue from './pages/vendor/VendorRevenue';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminBookings from './pages/admin/AdminBookings';
import AdminVendors from './pages/admin/AdminVendors';
function ProtectedRoute({ children, allowedRoles }) {
  const { user, isLoggedIn, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen text-gray-500">Loading...</div>;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'vendor') return <Navigate to="/vendor" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          {}
          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['traveler']}>
              <TravelerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/packages" element={
            <ProtectedRoute allowedRoles={['traveler']}>
              <BrowsePackages />
            </ProtectedRoute>
          } />
          <Route path="/packages/:id" element={
            <ProtectedRoute allowedRoles={['traveler']}>
              <PackageDetail />
            </ProtectedRoute>
          } />
          <Route path="/my-bookings" element={
            <ProtectedRoute allowedRoles={['traveler']}>
              <MyBookings />
            </ProtectedRoute>
          } />
          <Route path="/invoice/:bookingId" element={
            <ProtectedRoute allowedRoles={['traveler', 'admin']}>
              <InvoicePage />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute allowedRoles={['traveler', 'vendor']}>
              <ProfilePage />
            </ProtectedRoute>
          } />
          <Route path="/budget-estimator" element={
            <ProtectedRoute allowedRoles={['traveler']}>
              <BudgetEstimator />
            </ProtectedRoute>
          } />
          {}
          <Route path="/vendor" element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <VendorDashboard />
            </ProtectedRoute>
          } />
          <Route path="/vendor/packages" element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <ManagePackages />
            </ProtectedRoute>
          } />
          <Route path="/vendor/bookings" element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <VendorBookings />
            </ProtectedRoute>
          } />
          <Route path="/vendor/revenue" element={
            <ProtectedRoute allowedRoles={['vendor']}>
              <VendorRevenue />
            </ProtectedRoute>
          } />
          {}
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminUsers />
            </ProtectedRoute>
          } />
          <Route path="/admin/bookings" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminBookings />
            </ProtectedRoute>
          } />
          <Route path="/admin/vendors" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminVendors />
            </ProtectedRoute>
          } />
          {}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
export default App;
