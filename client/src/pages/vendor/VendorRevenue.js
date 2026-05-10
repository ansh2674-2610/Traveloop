import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner, StatCard } from '../../components/Common';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import API from '../../utils/api';
function VendorRevenue() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    API.get('/analytics/vendor')
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);
  const formatCurrency = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">Revenue Summary</h1>
        <p className="text-sm text-gray-500">Track your earnings from confirmed bookings</p>
      </div>
      {}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total Revenue" value={formatCurrency(data?.totalRevenue)} icon="💰" color="green" />
        <StatCard label="Confirmed Bookings" value={data?.totalBookings || 0} icon="✅" color="blue" />
        <StatCard label="Pending Requests" value={data?.pendingBookings || 0} icon="⏳" color="yellow" />
      </div>
      {}
      {data?.monthlyRevenue?.length > 0 && (
        <div className="card mb-5">
          <h2 className="font-semibold text-gray-800 mb-4">Monthly Revenue (Last 6 Months)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      {}
      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-3">Earnings by Package</h2>
        {data?.revenueByPackage?.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No revenue data yet.</p>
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
              {data?.revenueByPackage?.map((pkg, i) => (
                <tr key={i}>
                  <td className="font-medium text-gray-700">{pkg.title}</td>
                  <td className="text-center text-gray-500">{pkg.bookings}</td>
                  <td className="text-right">
                    <span className="font-semibold text-green-600">{formatCurrency(pkg.revenue)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
export default VendorRevenue;
