import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner, ErrorMessage, SuccessMessage, StatusBadge, Modal } from '../../components/Common';
import API from '../../utils/api';
function PackageDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingModal, setBookingModal] = useState(false);
  const [bookingForm, setBookingForm] = useState({ num_travelers: 1, travel_date: '', special_requests: '' });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  useEffect(() => {
    loadPackage();
  }, [id]);
  const loadPackage = async () => {
    try {
      const res = await API.get(`/packages/${id}`);
      setData(res.data);
    } catch (err) {
      setError('Failed to load package details.');
    } finally {
      setLoading(false);
    }
  };
  const handleBook = async (e) => {
    e.preventDefault();
    setError('');
    setBookingLoading(true);
    try {
      await API.post('/bookings', {
        package_id: parseInt(id),
        num_travelers: parseInt(bookingForm.num_travelers),
        travel_date: bookingForm.travel_date,
        special_requests: bookingForm.special_requests,
      });
      setSuccess('Booking submitted successfully! Check My Bookings for status.');
      setBookingModal(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  if (!data) return <DashboardLayout><p className="text-gray-500">Package not found.</p></DashboardLayout>;
  const { package: pkg, itinerary, reviews } = data;
  const formatPrice = (p) => `₹${Number(p).toLocaleString('en-IN')}`;
  const categoryIcon = { mountains: '🏔️', beach: '🏖️', nature: '🌿', culture: '🏛️', adventure: '🎯', general: '🌍' };
  const icon = categoryIcon[pkg.destination_category] || '🌍';
  return (
    <DashboardLayout>
      <button onClick={() => navigate(-1)} className="text-sm text-blue-600 hover:underline mb-4 inline-flex items-center gap-1">
        ← Back
      </button>
      <ErrorMessage message={error} />
      <SuccessMessage message={success} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {}
        <div className="lg:col-span-2 space-y-4">
          {}
          <div className="card">
            <div className="bg-blue-50 rounded-md h-48 flex items-center justify-center text-7xl mb-4">
              {icon}
            </div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-xl font-bold text-gray-800">{pkg.title}</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  📍 {pkg.destination_name}, {pkg.country} · 🏪 {pkg.vendor_name}
                </p>
              </div>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded capitalize whitespace-nowrap">
                {pkg.package_type}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-3 leading-relaxed">{pkg.description}</p>
            <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-100">
              <div className="text-center">
                <p className="font-bold text-gray-800">{pkg.duration_days}</p>
                <p className="text-xs text-gray-400">Days</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-800">{pkg.available_seats}</p>
                <p className="text-xs text-gray-400">Seats Left</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-yellow-500">
                  {pkg.avg_rating > 0 ? `⭐ ${parseFloat(pkg.avg_rating).toFixed(1)}` : 'No ratings'}
                </p>
                <p className="text-xs text-gray-400">{pkg.review_count} reviews</p>
              </div>
            </div>
          </div>
          {}
          {itinerary.length > 0 && (
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-3">Day-by-Day Itinerary</h2>
              <div className="space-y-3">
                {itinerary.map((day) => (
                  <div key={day.id} className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold">
                      {day.day_number}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{day.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{day.description}</p>
                      {day.activities && (
                        <p className="text-xs text-blue-600 mt-0.5">Activities: {day.activities}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {}
          <div className="card">
            <h2 className="font-semibold text-gray-800 mb-3">Traveler Reviews</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-400">No reviews yet for this package.</p>
            ) : (
              <div className="space-y-3">
                {reviews.map((r) => (
                  <div key={r.id} className="border-b border-gray-100 pb-3 last:border-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-sm text-gray-800">{r.traveler_name}</p>
                      <span className="text-yellow-500 text-xs">{'⭐'.repeat(r.rating)}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">{r.comment}</p>
                    <p className="text-xs text-gray-300 mt-0.5">{new Date(r.created_at).toLocaleDateString('en-IN')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        {}
        <div className="lg:col-span-1">
          <div className="card sticky top-20">
            <p className="text-2xl font-bold text-blue-600 mb-1">{formatPrice(pkg.price)}</p>
            <p className="text-xs text-gray-400 mb-4">per person · {pkg.duration_days} days</p>
            {pkg.available_seats > 0 ? (
              <button
                onClick={() => setBookingModal(true)}
                className="w-full btn-primary py-3 text-base"
              >
                Book Now
              </button>
            ) : (
              <div className="w-full bg-gray-100 text-gray-500 text-center py-3 rounded-md text-sm">
                No seats available
              </div>
            )}
            <div className="mt-4 space-y-2 text-sm text-gray-600">
              <p>✓ Instant booking confirmation</p>
              <p>✓ Free cancellation (before travel date)</p>
              <p>✓ Auto-generated invoice</p>
            </div>
          </div>
        </div>
      </div>
      {}
      <Modal isOpen={bookingModal} onClose={() => setBookingModal(false)} title="Book This Package">
        <form onSubmit={handleBook} className="space-y-4">
          <div>
            <label className="form-label">Number of Travelers</label>
            <input
              type="number"
              min="1"
              max={pkg.available_seats}
              className="form-input"
              value={bookingForm.num_travelers}
              onChange={(e) => setBookingForm({ ...bookingForm, num_travelers: e.target.value })}
              required
            />
            <p className="text-xs text-gray-400 mt-1">Max {pkg.available_seats} seats available</p>
          </div>
          <div>
            <label className="form-label">Travel Date</label>
            <input
              type="date"
              className="form-input"
              value={bookingForm.travel_date}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setBookingForm({ ...bookingForm, travel_date: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="form-label">Special Requests (optional)</label>
            <textarea
              className="form-input"
              rows={3}
              placeholder="Dietary requirements, accessibility needs, etc."
              value={bookingForm.special_requests}
              onChange={(e) => setBookingForm({ ...bookingForm, special_requests: e.target.value })}
            />
          </div>
          {}
          <div className="bg-blue-50 rounded-md p-3 text-sm">
            <div className="flex justify-between mb-1">
              <span className="text-gray-600">{formatPrice(pkg.price)} × {bookingForm.num_travelers} traveler(s)</span>
              <span className="font-semibold">{`₹${(pkg.price * bookingForm.num_travelers).toLocaleString('en-IN')}`}</span>
            </div>
            <div className="flex justify-between font-bold text-blue-700 pt-1 border-t border-blue-100">
              <span>Total</span>
              <span>{`₹${(pkg.price * bookingForm.num_travelers).toLocaleString('en-IN')}`}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={bookingLoading} className="flex-1 btn-primary py-2.5 disabled:opacity-60">
              {bookingLoading ? 'Booking...' : 'Confirm Booking'}
            </button>
            <button type="button" onClick={() => setBookingModal(false)} className="btn-secondary py-2.5">
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
export default PackageDetail;
