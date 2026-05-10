import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { ErrorMessage } from '../components/Common';
function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/login', { email, password });
      login(res.data.user, res.data.token);
      const role = res.data.user.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'vendor') navigate('/vendor');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  const loginAs = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
  };
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {}
      <nav className="bg-white border-b border-gray-200 px-4 py-3">
        <Link to="/" className="text-blue-600 font-bold text-lg">✈ TravelLoop</Link>
      </nav>
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="card">
            <h1 className="text-xl font-bold text-gray-800 mb-1">Welcome back</h1>
            <p className="text-sm text-gray-500 mb-5">Sign in to your TravelLoop account</p>
            <ErrorMessage message={error} />
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-2.5 disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-4">
              Don't have an account?{' '}
              <Link to="/register" className="text-blue-600 hover:underline">Register</Link>
            </p>
          </div>
          {}
          <div className="mt-4 card bg-blue-50 border-blue-100">
            <p className="text-xs font-semibold text-blue-700 mb-2">🎯 Demo Accounts (click to fill)</p>
            <div className="space-y-1.5">
              {[
                { label: 'Admin', email: 'admin@travelloop.com' },
                { label: 'Vendor', email: 'raj@vendor.com' },
                { label: 'Traveler', email: 'arjun@traveler.com' },
              ].map((d) => (
                <button
                  key={d.email}
                  onClick={() => loginAs(d.email)}
                  className="block w-full text-left text-xs px-3 py-1.5 bg-white rounded border border-blue-100 hover:border-blue-300 transition-colors"
                >
                  <span className="font-medium text-gray-700">{d.label}:</span>{' '}
                  <span className="text-gray-500">{d.email}</span>
                </button>
              ))}
              <p className="text-xs text-blue-500 mt-1">All passwords: <strong>password123</strong></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default LoginPage;
