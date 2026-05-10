import React, { useState } from 'react';
import { DashboardLayout } from '../../components/Sidebar';
import API from '../../utils/api';
function BudgetEstimator() {
  const [form, setForm] = useState({ num_travelers: 2, duration_days: 5, budget_type: 'medium' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const handleEstimate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/recommendations/estimate', form);
      setResult(res.data);
    } catch (err) {
      console.error('Estimate error:', err);
    } finally {
      setLoading(false);
    }
  };
  const formatCurrency = (v) => `₹${Number(v).toLocaleString('en-IN')}`;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">Budget Estimator</h1>
        <p className="text-sm text-gray-500">Get a rough estimate of your trip cost before booking</p>
      </div>
      <div className="max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-5">
        {}
        <div className="card">
          <h2 className="font-semibold text-gray-700 mb-4">Trip Details</h2>
          <form onSubmit={handleEstimate} className="space-y-4">
            <div>
              <label className="form-label">Number of Travelers</label>
              <input
                type="number"
                min="1"
                max="20"
                className="form-input"
                value={form.num_travelers}
                onChange={(e) => setForm({ ...form, num_travelers: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Trip Duration (days)</label>
              <input
                type="number"
                min="1"
                max="30"
                className="form-input"
                value={form.duration_days}
                onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
              />
            </div>
            <div>
              <label className="form-label">Budget Category</label>
              <select
                className="form-input"
                value={form.budget_type}
                onChange={(e) => setForm({ ...form, budget_type: e.target.value })}
              >
                <option value="low">Budget (₹800-1,000/night)</option>
                <option value="medium">Standard (₹2,000-3,000/night)</option>
                <option value="high">Premium (₹5,000+/night)</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="w-full btn-primary py-2.5 disabled:opacity-60">
              {loading ? 'Calculating...' : 'Calculate Estimate'}
            </button>
          </form>
        </div>
        {}
        {result && (
          <div className="card">
            <h2 className="font-semibold text-gray-700 mb-4">Cost Breakdown</h2>
            <div className="space-y-3">
              {[
                { label: 'Accommodation', value: result.estimate.accommodation, icon: '🏨' },
                { label: 'Food & Dining', value: result.estimate.food, icon: '🍽️' },
                { label: 'Transport', value: result.estimate.transport, icon: '🚗' },
                { label: 'Miscellaneous', value: result.estimate.misc, icon: '🛍️' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <span className="text-sm text-gray-600 flex items-center gap-1.5">
                    <span>{item.icon}</span> {item.label}
                  </span>
                  <span className="font-medium text-gray-800">{formatCurrency(item.value)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2">
                <span className="font-bold text-gray-800">Total Estimate</span>
                <span className="font-bold text-blue-600 text-lg">{formatCurrency(result.estimate.total)}</span>
              </div>
            </div>
            <div className="mt-4 bg-yellow-50 border border-yellow-100 rounded-md px-3 py-2 text-xs text-yellow-700">
              ⚠️ {result.note}
            </div>
          </div>
        )}
        {}
        {!result && (
          <div className="card bg-blue-50 border-blue-100">
            <h3 className="font-semibold text-blue-700 mb-2">How it works</h3>
            <ul className="text-sm text-blue-600 space-y-1.5">
              <li>• Enter your trip details on the left</li>
              <li>• Choose your budget level</li>
              <li>• Get an itemized cost estimate</li>
              <li>• Use it to plan and compare packages</li>
            </ul>
            <div className="mt-4 pt-3 border-t border-blue-100 text-xs text-blue-500">
              <p>Estimates are based on average costs for Indian destinations. Actual costs may vary.</p>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
export default BudgetEstimator;
