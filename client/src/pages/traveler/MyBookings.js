import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner, EmptyState, StatusBadge, ErrorMessage, SuccessMessage, Modal } from '../../components/Common';
import API from '../../utils/api';
function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [reviewModal, setReviewModal] = useState(null); 
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const navigate = useNavigate();
  useEffect(() => {
    loadBookings();
  }, []);
  const loadBookings = async () => {
    try {
      const res = await API.get('/bookings/my');
      setBookings(res.data);
    } catch (err) {
      setError('Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  };
  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await API.put(`/bookings/${bookingId}/cancel`);
      setSuccess('Booking cancelled.');
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
    }
  };
  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await API.post('/reviews', {
        booking_id: reviewModal.id,
        package_id: reviewModal.package_id,
        rating: parseInt(reviewForm.rating),
        comment: reviewForm.comment,
      });
      setSuccess('Review submitted successfully!');
      setReviewModal(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review.');
    }
  };
  const formatCurrency = (v) => `₹${Number(v).toLocaleString('en-IN')}`;
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">My Bookings</h1>
        <p className="text-sm text-gray-500">All your trip bookings in one place</p>
      </div>
      <ErrorMessage message={error} />
      <SuccessMessage message={success} />
      {bookings.length === 0 ? (
        <EmptyState message="You haven't made any bookings yet." icon="📭" />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="card">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-800">{b.package_title}</h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="text-sm text-gray-500">📍 {b.destination_name}, {b.country}</p>
                  <p className="text-sm text-gray-500">🏪 {b.vendor_name}</p>
                  <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
                    <span>👥 {b.num_travelers} traveler(s)</span>
                    <span>🕐 {b.duration_days} days</span>
                    <span>📅 {b.travel_date ? new Date(b.travel_date).toLocaleDateString('en-IN') : 'TBD'}</span>
                    <span className="font-semibold text-blue-600">{formatCurrency(b.total_price)}</span>
                  </div>
                  {b.special_requests && (
                    <p className="text-xs text-gray-400 mt-1">Note: {b.special_requests}</p>
                  )}
                  {b.invoice_number && (
                    <p className="text-xs text-gray-400 mt-1">Invoice: {b.invoice_number} · {b.paid ? '✅ Paid' : '⏳ Unpaid'}</p>
                  )}
                </div>
                {}
                <div className="flex flex-col gap-2 min-w-max">
                  {b.invoice_id && (
                    <button
                      onClick={() => navigate(`/invoice/${b.id}`)}
                      className="btn-secondary text-xs py-1.5"
                    >
                      🧾 View Invoice
                    </button>
                  )}
                  {(b.status === 'pending' || b.status === 'confirmed') && (
                    <button
                      onClick={() => handleCancel(b.id)}
                      className="btn-danger text-xs py-1.5"
                    >
                      Cancel
                    </button>
                  )}
                  {b.status === 'completed' && (
                    <button
                      onClick={() => { setReviewModal(b); setReviewForm({ rating: 5, comment: '' }); }}
                      className="btn-success text-xs py-1.5"
                    >
                      ⭐ Leave Review
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {}
      <Modal isOpen={!!reviewModal} onClose={() => setReviewModal(null)} title="Leave a Review">
        <form onSubmit={handleReview} className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">Package: <strong>{reviewModal?.package_title}</strong></p>
            <label className="form-label">Rating</label>
            <select
              className="form-input"
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>{'⭐'.repeat(r)} {r}/5</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Comment</label>
            <textarea
              className="form-input"
              rows={4}
              placeholder="Share your experience..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              required
            />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 btn-primary">Submit Review</button>
            <button type="button" onClick={() => setReviewModal(null)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
export default MyBookings;
