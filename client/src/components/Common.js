import React from 'react';
export function StatCard({ label, value, icon, color = 'blue' }) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    green: 'bg-green-50 text-green-700 border-green-100',
    yellow: 'bg-yellow-50 text-yellow-700 border-yellow-100',
    red: 'bg-red-50 text-red-700 border-red-100',
    gray: 'bg-gray-50 text-gray-700 border-gray-100',
  };
  return (
    <div className={`rounded-lg border p-4 ${colorMap[color]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm mt-0.5 opacity-80">{label}</p>
    </div>
  );
}
export function StatusBadge({ status }) {
  const map = {
    pending: 'badge-pending',
    confirmed: 'badge-confirmed',
    rejected: 'badge-rejected',
    cancelled: 'badge-cancelled',
    completed: 'badge-completed',
  };
  return (
    <span className={map[status] || 'badge-pending'}>
      {status?.charAt(0).toUpperCase() + status?.slice(1)}
    </span>
  );
}
export function Spinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
export function EmptyState({ message, icon = '📭' }) {
  return (
    <div className="text-center py-12 text-gray-400">
      <div className="text-4xl mb-2">{icon}</div>
      <p className="text-sm">{message}</p>
    </div>
  );
}
export function ErrorMessage({ message }) {
  if (!message) return null;
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-md px-4 py-3 text-sm mb-4">
      {message}
    </div>
  );
}
export function SuccessMessage({ message }) {
  if (!message) return null;
  return (
    <div className="bg-green-50 border border-green-200 text-green-700 rounded-md px-4 py-3 text-sm mb-4">
      {message}
    </div>
  );
}
export function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-lg w-full max-h-screen overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}
export function PackageCard({ pkg, onClick }) {
  const formatPrice = (price) => `₹${Number(price).toLocaleString('en-IN')}`;
  const rating = pkg.avg_rating ? parseFloat(pkg.avg_rating).toFixed(1) : null;
  const categoryIcon = {
    mountains: '🏔️', beach: '🏖️', nature: '🌿', culture: '🏛️', adventure: '🎯', general: '🌍'
  };
  const icon = categoryIcon[pkg.destination_category] || categoryIcon[pkg.package_type] || '🌍';
  return (
    <div
      className="card cursor-pointer hover:shadow-md hover:border-blue-200 transition-all"
      onClick={onClick}
    >
      {}
      <div className="bg-blue-50 rounded-md h-32 flex items-center justify-center mb-3 text-5xl">
        {icon}
      </div>
      <div className="space-y-1">
        <h3 className="font-semibold text-gray-800 text-sm leading-snug">{pkg.title}</h3>
        <p className="text-xs text-gray-500">
          📍 {pkg.destination_name || 'Unknown'}, {pkg.country || ''}
        </p>
        <p className="text-xs text-gray-500">
          🕐 {pkg.duration_days} days · 👥 {pkg.available_seats} seats left
        </p>
        {rating && (
          <p className="text-xs text-yellow-600">⭐ {rating} ({pkg.review_count} reviews)</p>
        )}
      </div>
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <span className="font-bold text-blue-600">{formatPrice(pkg.price)}</span>
        <span className="text-xs text-gray-400 capitalize">{pkg.package_type}</span>
      </div>
    </div>
  );
}
