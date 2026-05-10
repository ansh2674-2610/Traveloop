import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/Sidebar';
import { PackageCard, Spinner, EmptyState } from '../../components/Common';
import API from '../../utils/api';
function BrowsePackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ search: '', type: '', min_price: '', max_price: '' });
  const navigate = useNavigate();
  useEffect(() => {
    loadPackages();
  }, []);
  const loadPackages = async (filterParams = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filterParams).forEach(([k, v]) => { if (v) params.append(k, v); });
      const res = await API.get(`/packages?${params.toString()}`);
      setPackages(res.data);
    } catch (err) {
      console.error('Load packages error:', err);
    } finally {
      setLoading(false);
    }
  };
  const handleSearch = (e) => {
    e.preventDefault();
    loadPackages(filters);
  };
  const handleClear = () => {
    const cleared = { search: '', type: '', min_price: '', max_price: '' };
    setFilters(cleared);
    loadPackages(cleared);
  };
  const types = ['adventure', 'beach', 'nature', 'culture', 'standard'];
  return (
    <DashboardLayout>
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-800">Browse Packages</h1>
        <p className="text-sm text-gray-500">Find the perfect travel package for your next trip</p>
      </div>
      {}
      <form onSubmit={handleSearch} className="card mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="form-label">Search</label>
            <input
              type="text"
              className="form-input"
              placeholder="Destination or package name"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label">Package Type</label>
            <select
              className="form-input"
              value={filters.type}
              onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            >
              <option value="">All Types</option>
              {types.map((t) => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Min Price (₹)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 5000"
              value={filters.min_price}
              onChange={(e) => setFilters({ ...filters, min_price: e.target.value })}
            />
          </div>
          <div>
            <label className="form-label">Max Price (₹)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 50000"
              value={filters.max_price}
              onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
            />
          </div>
        </div>
        <div className="flex gap-2 mt-3">
          <button type="submit" className="btn-primary">Search</button>
          <button type="button" onClick={handleClear} className="btn-secondary">Clear</button>
        </div>
      </form>
      {}
      {loading ? (
        <Spinner />
      ) : packages.length === 0 ? (
        <EmptyState message="No packages found. Try adjusting your filters." icon="🔍" />
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-3">{packages.length} package(s) found</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                onClick={() => navigate(`/packages/${pkg.id}`)}
              />
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
export default BrowsePackages;
