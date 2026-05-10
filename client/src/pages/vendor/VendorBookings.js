import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner, EmptyState, StatusBadge, ErrorMessage, SuccessMessage } from '../../components/Common';
import API from '../../utils/api';
function VendorBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('all');
  useEffect(() => {
    loadBookings();
  }, []);
  const loadBookings = async () => {
    try {
      const res = await API.get('/bookings/vendor/requests');
      setBookings(res.data);
    } catch (err) {
      setError('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };
  const handleStatus = async (bookingId, status) => {
    const label = status === 'confirmed' ? 'confirm' : status === 'rejected' ? 'reject' : 'mark as completed';
    if (!window.confirm(`Are you sure you want to ${label} this booking?`)) return;
    setError('');
    try {
      await API.put(`/bookings/${bookingId}/status`, { status });
      setSuccess(`Booking ${status} successfully.`);
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Action failed.');
    }
  };
  const formatCurrency = (v) => `₹${Number(v).toLocaleString('en-IN')}`;
  const filtered = filter === 'all' ? bookings : bookings.filter(b => b.status === filter);
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">Booking Requests</h1>
        <p className="text-sm text-gray-500">Manage customer booking requests for your packages</p>
      </div>
      <ErrorMessage message={error} />
      <SuccessMessage message={success} />
      {}
      <div className="flex gap-2 mb-4 flex-wrap">
        {['all', 'pending', 'confirmed', 'rejected', 'completed', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`text-sm px-3 py-1.5 rounded-md transition-colors capitalize ${
              filter === s
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {s} {s === 'all' ? `(${bookings.length})` : `(${bookings.filter(b => b.status === s).length})`}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <EmptyState message={`No ${filter === 'all' ? '' : filter} bookings found.`} icon="📋" />
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div key={b.id} className="card">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-semibold text-gray-800">{b.package_title}</h3>
                    <StatusBadge status={b.status} />
                    <span className="text-xs text-gray-400">#{b.id}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm text-gray-600">
                    <p>👤 {b.traveler_name} ({b.traveler_email})</p>
                    {b.traveler_phone && <p>📞 {b.traveler_phone}</p>}
                    <p>👥 {b.num_travelers} traveler(s)</p>
                    <p>📅 Travel: {b.travel_date ? new Date(b.travel_date).toLocaleDateString('en-IN') : 'TBD'}</p>
                    <p>📆 Booked: {new Date(b.booking_date).toLocaleDateString('en-IN')}</p>
                    <p className="font-semibold text-blue-600">{formatCurrency(b.total_price)}</p>
                  </div>
                  {b.special_requests && (
                    <p className="text-xs text-gray-400 mt-1 italic">Note: {b.special_requests}</p>
                  )}
                </div>
                {}
                {b.status === 'pending' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleStatus(b.id, 'confirmed')}
                      className="btn-success text-xs py-1.5"
                    >
                      ✓ Accept
                    </button>
                    <button
                      onClick={() => handleStatus(b.id, 'rejected')}
                      className="btn-danger text-xs py-1.5"
                    >
                      ✕ Reject
                    </button>
                  </div>
                )}
                {b.status === 'confirmed' && (
                  <button
                    onClick={() => handleStatus(b.id, 'completed')}
                    className="btn-secondary text-xs py-1.5 flex-shrink-0"
                  >
                    Mark Completed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
export default VendorBookings;
