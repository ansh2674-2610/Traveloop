import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
function Sidebar({ role }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const handleLogout = () => {
    logout();
    navigate('/login');
  };
  const travelerLinks = [
    { label: 'Dashboard', path: '/dashboard', icon: '🏠' },
    { label: 'Browse Packages', path: '/packages', icon: '🌍' },
    { label: 'My Bookings', path: '/my-bookings', icon: '📋' },
    { label: 'Budget Estimator', path: '/budget-estimator', icon: '💰' },
    { label: 'Profile', path: '/profile', icon: '👤' },
  ];
  const vendorLinks = [
    { label: 'Dashboard', path: '/vendor', icon: '🏠' },
    { label: 'My Packages', path: '/vendor/packages', icon: '📦' },
    { label: 'Bookings', path: '/vendor/bookings', icon: '📋' },
    { label: 'Revenue', path: '/vendor/revenue', icon: '💰' },
    { label: 'Profile', path: '/profile', icon: '👤' },
  ];
  const adminLinks = [
    { label: 'Dashboard', path: '/admin', icon: '🏠' },
    { label: 'Users', path: '/admin/users', icon: '👥' },
    { label: 'Vendors', path: '/admin/vendors', icon: '🏪' },
    { label: 'Bookings', path: '/admin/bookings', icon: '📋' },
  ];
  const links = role === 'admin' ? adminLinks : role === 'vendor' ? vendorLinks : travelerLinks;
  return (
    <>
      {}
      <button
        className="md:hidden fixed top-4 left-4 z-50 bg-white border border-gray-200 p-2 rounded-md shadow"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? '✕' : '☰'}
      </button>
      {}
      <aside className={`
        fixed top-0 left-0 h-full w-56 bg-white border-r border-gray-200 flex flex-col z-40
        transform transition-transform duration-200
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        {}
        <div className="px-5 py-4 border-b border-gray-100">
          <Link to="/" className="text-blue-600 font-bold text-lg">✈ TravelLoop</Link>
          <p className="text-xs text-gray-400 mt-0.5 capitalize">{role} Portal</p>
        </div>
        {}
        <nav className="flex-1 py-4 px-3 overflow-y-auto">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 rounded-md text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-700 mb-1 transition-colors"
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>
        {}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-md text-sm text-red-600 hover:bg-red-50 transition-colors"
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
      {}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
}
export function DashboardLayout({ children, role }) {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar role={role || user?.role} />
      {}
      <main className="flex-1 md:ml-56">
        {}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
          <div className="md:hidden w-8" /> {}
          <div className="hidden md:block" />
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">
              Hello, <span className="font-medium text-gray-800">{user?.name}</span>
            </span>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
          </div>
        </header>
        {}
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
export default Sidebar;
