import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner, EmptyState, ErrorMessage, SuccessMessage, Modal } from '../../components/Common';
import API from '../../utils/api';
const emptyForm = {
  title: '', description: '', price: '', duration_days: '',
  max_seats: '', package_type: 'standard', image_url: '',
  destination_id: '', is_available: true,
};
function ManagePackages() {
  const [packages, setPackages] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null); 
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [itineraryModal, setItineraryModal] = useState(null);
  const [itineraryForm, setItineraryForm] = useState({ day_number: 1, title: '', description: '', activities: '' });
  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      const [pkgsRes, destRes] = await Promise.all([
        API.get('/packages/vendor/my'),
        API.get('/destinations'),
      ]);
      setPackages(pkgsRes.data);
      setDestinations(destRes.data);
    } catch (err) {
      setError('Failed to load packages.');
    } finally {
      setLoading(false);
    }
  };
  const openNew = () => {
    setEditingPkg(null);
    setForm(emptyForm);
    setError('');
    setModal(true);
  };
  const openEdit = (pkg) => {
    setEditingPkg(pkg);
    setForm({
      title: pkg.title || '',
      description: pkg.description || '',
      price: pkg.price || '',
      duration_days: pkg.duration_days || '',
      max_seats: pkg.max_seats || '',
      package_type: pkg.package_type || 'standard',
      image_url: pkg.image_url || '',
      destination_id: pkg.destination_id || '',
      is_available: pkg.is_available,
    });
    setError('');
    setModal(true);
  };
  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (editingPkg) {
        await API.put(`/packages/${editingPkg.id}`, form);
        setSuccess('Package updated successfully!');
      } else {
        await API.post('/packages', form);
        setSuccess('Package created successfully!');
      }
      setModal(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save package.');
    } finally {
      setSaving(false);
    }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this package? This cannot be undone.')) return;
    try {
      await API.delete(`/packages/${id}`);
      setSuccess('Package deleted.');
      loadData();
    } catch (err) {
      setError('Failed to delete package.');
    }
  };
  const handleToggleAvailable = async (pkg) => {
    try {
      await API.put(`/packages/${pkg.id}`, { is_available: !pkg.is_available });
      loadData();
    } catch (err) {
      setError('Failed to update availability.');
    }
  };
  const handleAddItinerary = async (e) => {
    e.preventDefault();
    try {
      await API.post(`/packages/${itineraryModal}/itinerary`, itineraryForm);
      setSuccess('Itinerary day added!');
      setItineraryModal(null);
      setItineraryForm({ day_number: 1, title: '', description: '', activities: '' });
    } catch (err) {
      setError('Failed to add itinerary day.');
    }
  };
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-gray-800">My Packages</h1>
          <p className="text-sm text-gray-500">Manage your travel packages</p>
        </div>
        <button onClick={openNew} className="btn-primary">+ Add Package</button>
      </div>
      <ErrorMessage message={error} />
      <SuccessMessage message={success} />
      {packages.length === 0 ? (
        <EmptyState message="No packages yet. Click 'Add Package' to create your first one." icon="📦" />
      ) : (
        <div className="card overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Package</th>
                <th>Destination</th>
                <th>Price</th>
                <th>Days</th>
                <th>Seats</th>
                <th>Bookings</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg) => (
                <tr key={pkg.id}>
                  <td>
                    <p className="font-medium text-gray-800 max-w-xs truncate">{pkg.title}</p>
                    <p className="text-xs text-gray-400 capitalize">{pkg.package_type}</p>
                  </td>
                  <td className="text-gray-600">{pkg.destination_name || '—'}</td>
                  <td className="font-medium">₹{Number(pkg.price).toLocaleString('en-IN')}</td>
                  <td>{pkg.duration_days}</td>
                  <td>{pkg.available_seats}/{pkg.max_seats}</td>
                  <td className="text-center">{pkg.total_bookings || 0}</td>
                  <td>
                    <button
                      onClick={() => handleToggleAvailable(pkg)}
                      className={`text-xs px-2 py-0.5 rounded-full font-medium transition-colors ${
                        pkg.is_available
                          ? 'bg-green-100 text-green-700 hover:bg-green-200'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {pkg.is_available ? 'Active' : 'Hidden'}
                    </button>
                  </td>
                  <td>
                    <div className="flex gap-1.5">
                      <button onClick={() => openEdit(pkg)} className="text-xs text-blue-600 hover:underline">Edit</button>
                      <span className="text-gray-300">|</span>
                      <button onClick={() => setItineraryModal(pkg.id)} className="text-xs text-blue-600 hover:underline">Itinerary</button>
                      <span className="text-gray-300">|</span>
                      <button onClick={() => handleDelete(pkg.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {}
      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title={editingPkg ? 'Edit Package' : 'Add New Package'}
      >
        <ErrorMessage message={error} />
        <form onSubmit={handleSave} className="space-y-3">
          <div>
            <label className="form-label">Package Title *</label>
            <input type="text" className="form-input" value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div>
            <label className="form-label">Description</label>
            <textarea className="form-input" rows={3} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Price (₹ per person) *</label>
              <input type="number" className="form-input" value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            </div>
            <div>
              <label className="form-label">Duration (days) *</label>
              <input type="number" className="form-input" value={form.duration_days}
                onChange={(e) => setForm({ ...form, duration_days: e.target.value })} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Max Seats</label>
              <input type="number" className="form-input" value={form.max_seats}
                onChange={(e) => setForm({ ...form, max_seats: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Package Type</label>
              <select className="form-input" value={form.package_type}
                onChange={(e) => setForm({ ...form, package_type: e.target.value })}>
                {['adventure', 'beach', 'nature', 'culture', 'standard'].map(t => (
                  <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">Destination</label>
            <select className="form-input" value={form.destination_id}
              onChange={(e) => setForm({ ...form, destination_id: e.target.value })}>
              <option value="">-- Select Destination --</option>
              {destinations.map(d => (
                <option key={d.id} value={d.id}>{d.name}, {d.country}</option>
              ))}
            </select>
          </div>
          {editingPkg && (
            <div className="flex items-center gap-2">
              <input type="checkbox" id="available" checked={form.is_available}
                onChange={(e) => setForm({ ...form, is_available: e.target.checked })} />
              <label htmlFor="available" className="text-sm text-gray-700">Package is active/visible</label>
            </div>
          )}
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={saving} className="flex-1 btn-primary disabled:opacity-60">
              {saving ? 'Saving...' : editingPkg ? 'Update Package' : 'Create Package'}
            </button>
            <button type="button" onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
      {}
      <Modal isOpen={!!itineraryModal} onClose={() => setItineraryModal(null)} title="Add Itinerary Day">
        <form onSubmit={handleAddItinerary} className="space-y-3">
          <div>
            <label className="form-label">Day Number</label>
            <input type="number" min="1" className="form-input" value={itineraryForm.day_number}
              onChange={(e) => setItineraryForm({ ...itineraryForm, day_number: e.target.value })} required />
          </div>
          <div>
            <label className="form-label">Day Title</label>
            <input type="text" className="form-input" placeholder="e.g. Arrival in Manali" value={itineraryForm.title}
              onChange={(e) => setItineraryForm({ ...itineraryForm, title: e.target.value })} required />
          </div>
          <div>
            <label className="form-label">Description</label>
            <textarea className="form-input" rows={2} value={itineraryForm.description}
              onChange={(e) => setItineraryForm({ ...itineraryForm, description: e.target.value })} />
          </div>
          <div>
            <label className="form-label">Activities (comma separated)</label>
            <input type="text" className="form-input" placeholder="e.g. Rafting, Paragliding" value={itineraryForm.activities}
              onChange={(e) => setItineraryForm({ ...itineraryForm, activities: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 btn-primary">Add Day</button>
            <button type="button" onClick={() => setItineraryModal(null)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
export default ManagePackages;
