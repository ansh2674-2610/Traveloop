import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner, EmptyState, ErrorMessage, SuccessMessage } from '../../components/Common';
import API from '../../utils/api';
function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  useEffect(() => {
    loadUsers();
  }, []);
  const loadUsers = async () => {
    try {
      const res = await API.get('/users/all');
      setUsers(res.data);
    } catch (err) {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  };
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This will remove all their data.`)) return;
    try {
      await API.delete(`/users/${id}`);
      setSuccess('User deleted successfully.');
      loadUsers();
    } catch (err) {
      setError('Failed to delete user.');
    }
  };
  const filtered = users.filter(u => {
    const matchRole = filter === 'all' || u.role === filter;
    const matchSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">User Management</h1>
        <p className="text-sm text-gray-500">View and manage all registered users</p>
      </div>
      <ErrorMessage message={error} />
      <SuccessMessage message={success} />
      {}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="text"
          className="form-input max-w-xs"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="flex gap-2">
          {['all', 'traveler', 'vendor', 'admin'].map(r => (
            <button
              key={r}
              onClick={() => setFilter(r)}
              className={`text-sm px-3 py-1.5 rounded-md capitalize transition-colors ${
                filter === r ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      {filtered.length === 0 ? (
        <EmptyState message="No users found." icon="👥" />
      ) : (
        <div className="card overflow-x-auto">
          <p className="text-xs text-gray-400 mb-3">{filtered.length} user(s) shown</p>
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Phone</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="font-medium text-gray-800">{u.name}</td>
                  <td className="text-gray-500">{u.email}</td>
                  <td>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${
                      u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                      u.role === 'vendor' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="text-gray-500">{u.phone || '—'}</td>
                  <td className="text-gray-400 text-xs">{new Date(u.created_at).toLocaleDateString('en-IN')}</td>
                  <td>
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleDelete(u.id, u.name)}
                        className="text-xs text-red-500 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardLayout>
  );
}
export default AdminUsers;
