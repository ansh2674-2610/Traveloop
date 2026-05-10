import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner, EmptyState, ErrorMessage, SuccessMessage, StatusBadge } from '../../components/Common';
import API from '../../utils/api';
function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  useEffect(() => {
    loadBookings();
  }, []);
  const loadBookings = async () => {
    try {
      const res = await API.get('/bookings/all');
      setBookings(res.data);
    } catch (err) {
      setError('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };
  const formatCurrency = (v) => `₹${Number(v).toLocaleString('en-IN')}`;
  const filtered = bookings.filter(b => {
    const matchStatus = filter === 'all' || b.status === filter;
    const matchSearch = !search ||
      b.traveler_name?.toLowerCase().includes(search.toLowerCase()) ||
      b.package_title?.toLowerCase().includes(search.toLowerCase()) ||
      b.vendor_name?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });
  const totalRevenue = filtered
    .filter(b => ['confirmed', 'completed'].includes(b.status))
    .reduce((sum, b) => sum + parseFloat(b.total_price || 0), 0);
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">Booking Management</h1>
        <p className="text-sm text-gray-500">View all bookings across the platform</p>
      </div>
      <ErrorMessage message={error} />
      <SuccessMessage message={success} />
      {}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="card text-center py-3">
          <p className="text-lg font-bold text-gray-800">{bookings.length}</p>
          <p className="text-xs text-gray-400">Total Bookings</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-lg font-bold text-yellow-600">{bookings.filter(b => b.status === 'pending').length}</p>
          <p className="text-xs text-gray-400">Pending</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-lg font-bold text-green-600">{formatCurrency(totalRevenue)}</p>
          <p className="text-xs text-gray-400">Confirmed Revenue</p>
        </div>
      </div>
      {}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="text"
          className="form-input max-w-xs"
          placeholder="Search traveler, package, vendor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'confirmed', 'rejected', 'cancelled', 'completed'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`text-sm px-3 py-1.5 rounded-md capitalize transition-colors ${
                filter === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <EmptyState message="No bookings found." icon="📋" />
      ) : (
        <div className="card overflow-x-auto">
          <p className="text-xs text-gray-400 mb-3">{filtered.length} booking(s)</p>
          <table className="data-table">
            <thead>
              <tr>
                <th>#ID</th>
                <th>Traveler</th>
                <th>Package</th>
                <th>Vendor</th>
                <th>Travelers</th>
                <th>Amount</th>
                <th>Travel Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td className="text-gray-400 text-xs">#{b.id}</td>
                  <td>
                    <p className="font-medium text-gray-800 text-sm">{b.traveler_name}</p>
                    <p className="text-xs text-gray-400">{b.traveler_email}</p>
                  </td>
                  <td className="text-gray-700 text-sm max-w-xs truncate">{b.package_title}</td>
                  <td className="text-gray-500 text-sm">{b.vendor_name}</td>
                  <td className="text-center text-gray-600">{b.num_travelers}</td>
                  <td className="font-medium text-blue-600">{formatCurrency(b.total_price)}</td>
                  <td className="text-gray-400 text-xs">
                    {b.travel_date ? new Date(b.travel_date).toLocaleDateString('en-IN') : 'TBD'}
                  </td>
                  <td><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
export default AdminBookings;
