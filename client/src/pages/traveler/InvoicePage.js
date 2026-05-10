import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { DashboardLayout } from '../../components/Sidebar';
import { Spinner } from '../../components/Common';
import API from '../../utils/api';
function InvoicePage() {
  const { bookingId } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const printRef = useRef();
  useEffect(() => {
    loadInvoice();
  }, [bookingId]);
  const loadInvoice = async () => {
    try {
      const res = await API.get(`/invoices/${bookingId}`);
      setInvoice(res.data);
    } catch (err) {
      setError('Failed to load invoice.');
    } finally {
      setLoading(false);
    }
  };
  const handlePrint = () => {
    window.print();
  };
  const formatCurrency = (v) => `₹${Number(v).toLocaleString('en-IN')}`;
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : 'N/A';
  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  if (error || !invoice) return <DashboardLayout><p className="text-red-500">{error || 'Invoice not found'}</p></DashboardLayout>;
  return (
    <DashboardLayout>
      {}
      <div className="no-print flex gap-2 mb-4">
        <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
          🖨️ Print Invoice
        </button>
        <button onClick={() => window.history.back()} className="btn-secondary">
          ← Back
        </button>
      </div>
      {}
      <div ref={printRef} className="bg-white border border-gray-200 rounded-lg max-w-2xl mx-auto p-8">
        {}
        <div className="flex items-start justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">✈ TravelLoop</h1>
            <p className="text-xs text-gray-400 mt-0.5">Travel Management Platform</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-gray-800">INVOICE</p>
            <p className="text-sm font-medium text-gray-600">{invoice.invoice_number}</p>
            <p className="text-xs text-gray-400">Issued: {formatDate(invoice.issued_at)}</p>
          </div>
        </div>
        {}
        <div className="border-t border-gray-200 mb-6" />
        {}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Billed To</p>
            <p className="font-semibold text-gray-800">{invoice.traveler_name}</p>
            <p className="text-sm text-gray-500">{invoice.traveler_email}</p>
            {invoice.traveler_phone && <p className="text-sm text-gray-500">{invoice.traveler_phone}</p>}
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase mb-2">Vendor</p>
            <p className="font-semibold text-gray-800">{invoice.vendor_name}</p>
            <p className="text-sm text-gray-500">Booking ID: #{invoice.booking_id}</p>
            <p className="text-sm text-gray-500">
              Status: <span className={`font-medium ${invoice.booking_status === 'confirmed' ? 'text-green-600' : 'text-yellow-600'}`}>
                {invoice.booking_status?.charAt(0).toUpperCase() + invoice.booking_status?.slice(1)}
              </span>
            </p>
          </div>
        </div>
        {}
        <table className="w-full mb-6 text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="text-left px-3 py-2 text-gray-500 font-medium rounded-l">Description</th>
              <th className="text-center px-3 py-2 text-gray-500 font-medium">Qty</th>
              <th className="text-right px-3 py-2 text-gray-500 font-medium">Unit Price</th>
              <th className="text-right px-3 py-2 text-gray-500 font-medium rounded-r">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-3 py-3 border-b border-gray-100">
                <p className="font-medium text-gray-800">{invoice.package_title}</p>
                <p className="text-xs text-gray-400">
                  {invoice.destination_name}, {invoice.country} · {invoice.duration_days} days
                </p>
                <p className="text-xs text-gray-400">Travel Date: {formatDate(invoice.travel_date)}</p>
              </td>
              <td className="px-3 py-3 border-b border-gray-100 text-center">{invoice.num_travelers}</td>
              <td className="px-3 py-3 border-b border-gray-100 text-right">{formatCurrency(invoice.per_person_price)}</td>
              <td className="px-3 py-3 border-b border-gray-100 text-right font-semibold">{formatCurrency(invoice.amount)}</td>
            </tr>
          </tbody>
        </table>
        {}
        <div className="flex justify-end">
          <div className="w-56 space-y-1.5 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatCurrency(invoice.amount)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Tax (GST 5%)</span>
              <span>{formatCurrency(invoice.amount * 0.05)}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-800 pt-2 border-t border-gray-200 text-base">
              <span>Total</span>
              <span className="text-blue-600">{formatCurrency(invoice.amount * 1.05)}</span>
            </div>
            <div className="flex justify-between text-xs mt-2">
              <span className="text-gray-400">Payment Status</span>
              <span className={invoice.paid ? 'text-green-600 font-medium' : 'text-yellow-600 font-medium'}>
                {invoice.paid ? '✓ Paid' : '⏳ Pending'}
              </span>
            </div>
          </div>
        </div>
        {}
        <div className="mt-8 pt-4 border-t border-gray-100 text-xs text-gray-400 text-center">
          <p>Thank you for choosing TravelLoop · support@travelloop.in · +91 9000000000</p>
          <p className="mt-0.5">This is a computer-generated invoice and does not require a signature.</p>
        </div>
      </div>
    </DashboardLayout>
  );
}
export default InvoicePage;
