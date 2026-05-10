import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/Sidebar';
import { StatCard, Spinner } from '../../components/Common';
import API from '../../utils/api';
function VendorDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      const res = await API.get('/analytics/vendor');
      setAnalytics(res.data);
    } catch (err) {
      console.error('Vendor dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };
  const formatCurrency = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">Vendor Dashboard</h1>
        <p className="text-sm text-gray-500">Overview of your packages and revenue</p>
      </div>
      {}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Revenue" value={formatCurrency(analytics?.totalRevenue)} icon="💰" color="green" />
        <StatCard label="Confirmed Bookings" value={analytics?.totalBookings || 0} icon="✅" color="blue" />
        <StatCard label="Pending Requests" value={analytics?.pendingBookings || 0} icon="⏳" color="yellow" />
        <StatCard label="Packages" value={analytics?.revenueByPackage?.length || 0} icon="📦" color="gray" />
      </div>
      {}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <button onClick={() => navigate('/vendor/packages')} className="card text-left hover:shadow-md transition-shadow">
          <span className="text-2xl">📦</span>
          <p className="font-semibold text-gray-800 mt-2">Manage Packages</p>
          <p className="text-xs text-gray-400 mt-0.5">Add, edit, delete travel packages</p>
        </button>
        <button onClick={() => navigate('/vendor/bookings')} className="card text-left hover:shadow-md transition-shadow">
          <span className="text-2xl">📋</span>
          <p className="font-semibold text-gray-800 mt-2">Booking Requests</p>
          <p className="text-xs text-gray-400 mt-0.5">
            {analytics?.pendingBookings > 0 ? (
              <span className="text-yellow-600 font-medium">{analytics.pendingBookings} pending request(s)</span>
            ) : 'No pending requests'}
          </p>
        </button>
        <button onClick={() => navigate('/vendor/revenue')} className="card text-left hover:shadow-md transition-shadow">
          <span className="text-2xl">📊</span>
          <p className="font-semibold text-gray-800 mt-2">Revenue Report</p>
          <p className="text-xs text-gray-400 mt-0.5">View earnings by package</p>
        </button>
      </div>
      {}
      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-3">Revenue by Package</h2>
        {analytics?.revenueByPackage?.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">No package data yet. <button onClick={() => navigate('/vendor/packages')} className="text-blue-600 underline">Add a package</button></p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Package</th>
                <th className="text-center">Bookings</th>
                <th className="text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {analytics?.revenueByPackage?.map((pkg, i) => (
                <tr key={i}>
                  <td className="font-medium text-gray-700">{pkg.title}</td>
                  <td className="text-center text-gray-500">{pkg.bookings}</td>
                  <td className="text-right font-medium text-green-600">{formatCurrency(pkg.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
export default VendorDashboard;
