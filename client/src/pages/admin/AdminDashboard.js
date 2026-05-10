import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/Sidebar';
import { StatCard, Spinner } from '../../components/Common';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import API from '../../utils/api';
const PIE_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];
function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    API.get('/analytics/overview')
      .then(res => setData(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);
  const formatCurrency = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">Platform-wide analytics and overview</p>
      </div>
      {}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <StatCard label="Total Users" value={data?.totalUsers || 0} icon="👥" color="blue" />
        <StatCard label="Total Vendors" value={data?.totalVendors || 0} icon="🏪" color="gray" />
        <StatCard label="Total Packages" value={data?.totalPackages || 0} icon="📦" color="gray" />
        <StatCard label="Total Bookings" value={data?.totalBookings || 0} icon="📋" color="yellow" />
        <StatCard label="Total Revenue" value={formatCurrency(data?.totalRevenue)} icon="💰" color="green" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {}
        {data?.monthlyStats?.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Monthly Bookings & Revenue</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="bookings" fill="#3b82f6" radius={[3, 3, 0, 0]} name="Bookings" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {}
        {data?.bookingsByStatus?.length > 0 && (
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-4">Bookings by Status</h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={data.bookingsByStatus}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  label={({ status, count }) => `${status}: ${count}`}
                  labelLine={false}
                >
                  {data.bookingsByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      {}
      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-3">Popular Destinations</h2>
        {data?.popularDestinations?.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No booking data yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Destination</th>
                <th>Country</th>
                <th>Category</th>
                <th className="text-center">Bookings</th>
                <th className="text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data?.popularDestinations?.map((d, i) => (
                <tr key={i}>
                  <td className="font-medium text-gray-800">
                    <span className="mr-1">
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : ''}
                    </span>
                    {d.name}
                  </td>
                  <td className="text-gray-500">{d.country}</td>
                  <td>
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded capitalize">{d.category}</span>
                  </td>
                  <td className="text-center">{d.total_bookings}</td>
                  <td className="text-right font-medium text-green-600">{formatCurrency(d.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </DashboardLayout>
  );
}
export default AdminDashboard;
