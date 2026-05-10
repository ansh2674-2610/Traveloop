import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner, EmptyState, ErrorMessage, SuccessMessage } from '../../components/Common';
import API from '../../utils/api';
function AdminVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');
  useEffect(() => {
    loadVendors();
  }, []);
  const loadVendors = async () => {
    try {
      const res = await API.get('/users/vendors/all');
      setVendors(res.data);
    } catch (err) {
      setError('Failed to load vendors.');
    } finally {
      setLoading(false);
    }
  };
  const handleVerify = async (vendorId, currentStatus) => {
    try {
      await API.put(`/users/vendors/${vendorId}/verify`);
      setSuccess(`Vendor ${currentStatus ? 'unverified' : 'verified'} successfully.`);
      loadVendors();
    } catch (err) {
      setError('Failed to update vendor status.');
    }
  };
  const handleDelete = async (userId, name) => {
    if (!window.confirm(`Remove vendor "${name}" and all their data?`)) return;
    try {
      await API.delete(`/users/${userId}`);
      setSuccess('Vendor removed successfully.');
      loadVendors();
    } catch (err) {
      setError('Failed to remove vendor.');
    }
  };
  const filtered = vendors.filter(v =>
    !search ||
    v.name?.toLowerCase().includes(search.toLowerCase()) ||
    v.company_name?.toLowerCase().includes(search.toLowerCase()) ||
    v.email?.toLowerCase().includes(search.toLowerCase())
  );
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">Vendor Management</h1>
        <p className="text-sm text-gray-500">Review and manage travel vendors on the platform</p>
      </div>
      <ErrorMessage message={error} />
      <SuccessMessage message={success} />
      {}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="card text-center py-3">
          <p className="text-lg font-bold text-gray-800">{vendors.length}</p>
          <p className="text-xs text-gray-400">Total Vendors</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-lg font-bold text-green-600">{vendors.filter(v => v.verified).length}</p>
          <p className="text-xs text-gray-400">Verified</p>
        </div>
        <div className="card text-center py-3">
          <p className="text-lg font-bold text-yellow-600">{vendors.filter(v => !v.verified).length}</p>
          <p className="text-xs text-gray-400">Pending Verification</p>
        </div>
      </div>
      <input
        type="text"
        className="form-input max-w-xs mb-4"
        placeholder="Search vendors..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {filtered.length === 0 ? (
        <EmptyState message="No vendors found." icon="🏪" />
      ) : (
        <div className="space-y-3">
          {filtered.map((v) => (
            <div key={v.id} className="card">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h3 className="font-semibold text-gray-800">{v.company_name || v.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      v.verified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {v.verified ? '✓ Verified' : '⏳ Unverified'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm text-gray-500">
                    <p>👤 {v.name}</p>
                    <p>📧 {v.email}</p>
                    {v.phone && <p>📞 {v.phone}</p>}
                    <p>📦 {v.total_packages} package(s)</p>
                    <p>📅 Joined: {new Date(v.created_at).toLocaleDateString('en-IN')}</p>
                  </div>
                  {v.description && (
                    <p className="text-xs text-gray-400 mt-1 italic line-clamp-1">{v.description}</p>
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button
                    onClick={() => handleVerify(v.id, v.verified)}
                    className={`text-xs px-3 py-1.5 rounded-md font-medium transition-colors ${
                      v.verified
                        ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {v.verified ? 'Unverify' : 'Verify'}
                  </button>
                  <button
                    onClick={() => handleDelete(v.user_id, v.company_name || v.name)}
                    className="text-xs px-3 py-1.5 rounded-md bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
export default AdminVendors;
