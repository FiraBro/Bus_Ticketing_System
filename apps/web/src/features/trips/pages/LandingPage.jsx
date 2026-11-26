import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bus, Shield, Clock, Award, ArrowRight, MapPin, Search, Calendar, CheckCircle } from 'lucide-react';
import { CITIES } from '../../../constants';

export function LandingPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState({
    origin: 'Mumbai',
    destination: 'Pune',
    date: new Date().toISOString().split('T')[0],
  });

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/search', { state: { search } });
  };

  const features = [
    {
      icon: <Clock className="text-blue-600" size={24} />,
      title: '5-Minute Real-Time Seat Locks',
      description: 'Your chosen seat is locked exclusively for 5 minutes during checkout—preventing double bookings.',
    },
    {
      icon: <Shield className="text-blue-600" size={24} />,
      title: 'Secure Verified Digital Tickets',
      description: 'Instant ticket issuance with cryptographically verified QR tokens immediately upon payment.',
    },
    {
      icon: <Award className="text-blue-600" size={24} />,
      title: 'Guaranteed Modern Fleets',
      description: 'AC Sleeper, Semi-Sleeper, and Premium Seater buses with transparent seat layouts.',
    },
  ];

  const popularRoutes = [
    { from: 'Mumbai', to: 'Pune', time: '3h 30m', price: '₹450' },
    { from: 'Delhi', to: 'Jaipur', time: '5h 00m', price: '₹600' },
    { from: 'Bangalore', to: 'Chennai', time: '6h 30m', price: '₹750' },
    { from: 'Hyderabad', to: 'Pune', time: '10h 00m', price: '₹1,200' },
  ];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 text-white p-8 sm:p-14 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-6 backdrop-blur-md border border-white/10">
            <Bus size={14} /> National Bus Booking Platform
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-4">
            Book intercity bus tickets with instant seat confirmation.
          </h1>
          <p className="text-lg text-blue-100/90 leading-relaxed mb-10 max-w-2xl">
            Choose your exact seats from dynamic vehicle layouts, lock them in real-time, and download verified digital boarding passes.
          </p>

          {/* Search Box */}
          <form
            onSubmit={handleSearch}
            className="bg-white/10 backdrop-blur-md p-4 sm:p-6 rounded-2xl border border-white/20 shadow-xl grid grid-cols-1 sm:grid-cols-4 gap-4"
          >
            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-bold text-blue-200 uppercase tracking-wider">
                Origin
              </label>
              <div className="relative">
                <select
                  value={search.origin}
                  onChange={(e) => setSearch({ ...search, origin: e.target.value })}
                  className="w-full bg-white/90 text-slate-900 font-semibold px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-bold text-blue-200 uppercase tracking-wider">
                Destination
              </label>
              <select
                value={search.destination}
                onChange={(e) => setSearch({ ...search, destination: e.target.value })}
                className="w-full bg-white/90 text-slate-900 font-semibold px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="block text-xs font-bold text-blue-200 uppercase tracking-wider">
                Date
              </label>
              <input
                type="date"
                value={search.date}
                onChange={(e) => setSearch({ ...search, date: e.target.value })}
                className="w-full bg-white/90 text-slate-900 font-semibold px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
              >
                <Search size={16} /> Search Buses
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {features.map((feat, i) => (
          <div
            key={i}
            className="bg-white border border-slate-200/80 rounded-2xl p-7 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-5">
              {feat.icon}
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">{feat.title}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{feat.description}</p>
          </div>
        ))}
      </section>

      {/* Popular Routes */}
      <section className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Popular Bus Routes</h2>
            <p className="text-sm text-slate-500 mt-1">Frequent daily departures connecting major hubs</p>
          </div>
          <Link
            to="/search"
            className="text-sm font-semibold text-blue-700 hover:text-blue-800 flex items-center gap-1"
          >
            View all routes <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {popularRoutes.map((r, i) => (
            <div
              key={i}
              onClick={() => {
                navigate('/search', {
                  state: { search: { origin: r.from, destination: r.to, date: search.date } },
                });
              }}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2 mb-2 font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                <MapPin size={16} className="text-blue-600 shrink-0" />
                <span>{r.from} → {r.to}</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-500 pt-3 border-t border-slate-100">
                <span>{r.time}</span>
                <span className="font-bold text-blue-700 text-sm">{r.price}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
