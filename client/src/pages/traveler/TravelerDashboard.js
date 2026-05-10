import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/Sidebar';
import { StatCard, Spinner, PackageCard } from '../../components/Common';
import API from '../../utils/api';
function TravelerDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    loadDashboard();
  }, []);
  const loadDashboard = async () => {
    try {
      const [analyticsRes, recoRes] = await Promise.all([
        API.get('/analytics/traveler'),
        API.get('/recommendations'),
      ]);
      setAnalytics(analyticsRes.data);
      setRecommendations(recoRes.data.recommendations || []);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  const formatCurrency = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">My Dashboard</h1>
        <p className="text-sm text-gray-500">Overview of your trips and expenses</p>
      </div>
      {}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Bookings" value={analytics?.total_bookings || 0} icon="📋" color="blue" />
        <StatCard label="Confirmed Trips" value={analytics?.confirmed_trips || 0} icon="✅" color="green" />
        <StatCard label="Completed Trips" value={analytics?.completed_trips || 0} icon="🏁" color="gray" />
        <StatCard label="Total Spent" value={formatCurrency(analytics?.total_spent)} icon="💰" color="yellow" />
      </div>
      {}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-800">Recent Bookings</h2>
          <button onClick={() => navigate('/my-bookings')} className="text-blue-600 text-sm hover:underline">
            View all →
          </button>
        </div>
        {analytics?.recentBookings?.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">No bookings yet. <button onClick={() => navigate('/packages')} className="text-blue-600 underline">Browse packages</button></p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Travel Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {analytics?.recentBookings?.map((b) => (
                <tr key={b.id}>
                  <td className="font-medium text-gray-700">{b.package_title}</td>
                  <td className="text-gray-500">{b.travel_date ? new Date(b.travel_date).toLocaleDateString('en-IN') : 'TBD'}</td>
                  <td className="font-medium">{formatCurrency(b.total_price)}</td>
                  <td>
                    <span className={`badge-${b.status}`}>{b.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-semibold text-gray-800">Recommended For You</h2>
            <p className="text-xs text-gray-400">Based on your preferences</p>
          </div>
          <button onClick={() => navigate('/packages')} className="text-blue-600 text-sm hover:underline">
            Browse all →
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendations.slice(0, 3).map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              onClick={() => navigate(`/packages/${pkg.id}`)}
            />
          ))}
        </div>
        {recommendations.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-6">
            Update your preferences in Profile to get recommendations.
          </p>
        )}
      </div>
    </DashboardLayout>
  );
}
export default TravelerDashboard;
