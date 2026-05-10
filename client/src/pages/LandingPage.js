import React from 'react';
import { Link } from 'react-router-dom';
const testimonials = [
  { name: 'Arjun Sharma', role: 'Traveler', text: 'TravelLoop made booking my Manali trip super easy. Everything was organized and the vendor was responsive!', rating: 5 },
  { name: 'Priya Nair', role: 'Traveler', text: 'I loved how I could compare packages and see the full itinerary before booking. Very transparent platform.', rating: 5 },
  { name: 'Raj Travels', role: 'Vendor', text: 'Managing our packages and seeing bookings in real time has improved our business operations a lot.', rating: 4 },
];
const features = [
  { icon: '🔍', title: 'Search & Discover', desc: 'Browse hundreds of travel packages across India filtered by budget, type, and destination.' },
  { icon: '📋', title: 'Easy Booking', desc: 'Book packages in a few clicks. Get instant confirmation and auto-generated invoices.' },
  { icon: '🗓️', title: 'Trip Itinerary', desc: 'View day-by-day itinerary for every package so you know exactly what to expect.' },
  { icon: '💰', title: 'Budget Estimator', desc: 'Plan your trip budget with our built-in estimator before you book.' },
  { icon: '📦', title: 'Vendor Management', desc: 'Vendors can manage packages, availability, pricing, and bookings from one dashboard.' },
  { icon: '📊', title: 'Analytics', desc: 'Admins get a full view of bookings, revenue, and popular destinations in real-time.' },
];
function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-blue-600 font-bold text-xl">✈ TravelLoop</Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-gray-600 hover:text-blue-600 px-3 py-1.5">Login</Link>
            <Link to="/register" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>
      {}
      <section className="bg-blue-600 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Plan. Book. Travel.</h1>
          <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
            TravelLoop is a complete travel management platform for travelers, vendors, and travel admins.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="bg-white text-blue-600 font-semibold px-6 py-3 rounded-md hover:bg-blue-50 transition-colors">
              Start as Traveler
            </Link>
            <Link to="/register" className="border border-white text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors">
              Register as Vendor
            </Link>
          </div>
        </div>
      </section>
      {}
      <section className="bg-gray-50 border-y border-gray-200 py-6">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-blue-600">500+</p>
            <p className="text-sm text-gray-500">Packages Available</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-blue-600">1200+</p>
            <p className="text-sm text-gray-500">Happy Travelers</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-blue-600">80+</p>
            <p className="text-sm text-gray-500">Verified Vendors</p>
          </div>
        </div>
      </section>
      {}
      <section className="py-16 px-4" id="features">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Everything You Need</h2>
          <p className="text-center text-gray-500 text-sm mb-10">One platform for all travel management needs</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <div key={i} className="card hover:shadow-md transition-shadow">
                <span className="text-3xl">{f.icon}</span>
                <h3 className="font-semibold text-gray-800 mt-3 mb-1">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {}
      <section className="bg-blue-50 py-16 px-4" id="about">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">How TravelLoop Works</h2>
          <p className="text-center text-gray-500 text-sm mb-10">Simple steps to your next adventure</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg font-bold mx-auto mb-3">1</div>
              <h3 className="font-semibold text-gray-800 mb-1">Register & Login</h3>
              <p className="text-sm text-gray-500">Create your account as a traveler or vendor in under a minute.</p>
            </div>
            <div>
              <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg font-bold mx-auto mb-3">2</div>
              <h3 className="font-semibold text-gray-800 mb-1">Browse & Book</h3>
              <p className="text-sm text-gray-500">Explore packages, check itineraries, and book in one click.</p>
            </div>
            <div>
              <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center text-lg font-bold mx-auto mb-3">3</div>
              <h3 className="font-semibold text-gray-800 mb-1">Travel & Review</h3>
              <p className="text-sm text-gray-500">Go on your trip and leave a review to help other travelers.</p>
            </div>
          </div>
        </div>
      </section>
      {}
      <section className="py-16 px-4" id="testimonials">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">What People Say</h2>
          <p className="text-center text-gray-500 text-sm mb-10">Trusted by travelers and vendors</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <div key={i} className="card">
                <div className="text-yellow-400 text-sm mb-2">{'⭐'.repeat(t.rating)}</div>
                <p className="text-sm text-gray-600 italic mb-3">"{t.text}"</p>
                <div>
                  <p className="font-medium text-gray-800 text-sm">{t.name}</p>
                  <p className="text-xs text-gray-400">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      {}
      <section className="bg-gray-800 text-white py-16 px-4" id="contact">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-3">Ready to Explore?</h2>
          <p className="text-gray-300 text-sm mb-6">
            Join TravelLoop today and start managing your travel the smart way.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/register" className="bg-blue-600 text-white font-semibold px-6 py-3 rounded-md hover:bg-blue-700 transition-colors">
              Create Free Account
            </Link>
            <Link to="/login" className="border border-gray-500 text-gray-300 px-6 py-3 rounded-md hover:border-gray-300 transition-colors">
              Login
            </Link>
          </div>
          <p className="text-gray-400 text-xs mt-4">
            📧 support@travelloop.in · 📞 +91 9000000000
          </p>
        </div>
      </section>
      {}
      <footer className="bg-gray-900 text-gray-400 text-xs py-4 text-center">
        <p>© 2026 TravelLoop · Built for Odoo Hackathon · Made with ❤️ by students</p>
      </footer>
    </div>
  );
}
export default LandingPage;
