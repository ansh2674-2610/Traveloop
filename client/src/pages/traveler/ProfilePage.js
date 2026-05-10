import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner, ErrorMessage, SuccessMessage } from '../../components/Common';
import API from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
function ProfilePage() {
  const { user, login, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({});
  useEffect(() => {
    loadProfile();
  }, []);
  const loadProfile = async () => {
    try {
      const res = await API.get('/users/profile');
      setProfile(res.data);
      setForm({
        name: res.data.name || '',
        phone: res.data.phone || '',
        company_name: res.data.vendorInfo?.company_name || '',
        description: res.data.vendorInfo?.description || '',
        budget_preference: res.data.travelerInfo?.budget_preference || 'medium',
        preferred_type: res.data.travelerInfo?.preferred_type || 'any',
      });
    } catch (err) {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await API.put('/users/profile', form);
      setSuccess('Profile updated successfully!');
      login({ ...user, name: res.data.user.name }, token);
      loadProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">My Profile</h1>
        <p className="text-sm text-gray-500">Manage your account details and preferences</p>
      </div>
      <div className="max-w-2xl">
        <ErrorMessage message={error} />
        <SuccessMessage message={success} />
        {}
        <div className="card mb-4">
          <h2 className="font-semibold text-gray-700 mb-3">Account Information</h2>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-gray-400">Email</p>
              <p className="font-medium text-gray-800">{profile?.email}</p>
            </div>
            <div>
              <p className="text-gray-400">Role</p>
              <p className="font-medium text-gray-800 capitalize">{profile?.role}</p>
            </div>
            <div>
              <p className="text-gray-400">Member Since</p>
              <p className="font-medium text-gray-800">{new Date(profile?.created_at).toLocaleDateString('en-IN')}</p>
            </div>
          </div>
        </div>
        {}
        <div className="card">
          <h2 className="font-semibold text-gray-700 mb-4">Edit Profile</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                className="form-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile number"
              />
            </div>
            {}
            {profile?.role === 'vendor' && (
              <>
                <div>
                  <label className="form-label">Company Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={form.company_name}
                    onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                    placeholder="Your travel company name"
                  />
                </div>
                <div>
                  <label className="form-label">Company Description</label>
                  <textarea
                    className="form-input"
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Brief description of your travel services"
                  />
                </div>
              </>
            )}
            {}
            {profile?.role === 'traveler' && (
              <>
                <div>
                  <label className="form-label">Budget Preference</label>
                  <select
                    className="form-input"
                    value={form.budget_preference}
                    onChange={(e) => setForm({ ...form, budget_preference: e.target.value })}
                  >
                    <option value="low">Low (up to ₹15,000)</option>
                    <option value="medium">Medium (₹10,000 - ₹30,000)</option>
                    <option value="high">High (₹25,000+)</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Travel Type Preference</label>
                  <select
                    className="form-input"
                    value={form.preferred_type}
                    onChange={(e) => setForm({ ...form, preferred_type: e.target.value })}
                  >
                    <option value="any">Any</option>
                    <option value="adventure">Adventure</option>
                    <option value="beach">Beach</option>
                    <option value="nature">Nature</option>
                    <option value="culture">Culture</option>
                    <option value="standard">Standard</option>
                  </select>
                  <p className="text-xs text-gray-400 mt-1">Used for personalized package recommendations</p>
                </div>
              </>
            )}
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
export default ProfilePage;
