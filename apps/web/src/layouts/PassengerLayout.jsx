import React from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Bus,
  LayoutDashboard,
  Ticket,
  User,
  LogOut,
  Compass,
  CreditCard,
  Settings,
  ChevronRight,
} from 'lucide-react';
import { Toasts } from '../components/ui/Toasts';

export function PassengerLayout() {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  const navItems = [
    { to: '/passenger/dashboard', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { to: '/search', label: 'Book New Trip', icon: <Compass size={18} /> },
    { to: '/passenger/bookings', label: 'My Bookings', icon: <Ticket size={18} /> },
    { to: '/passenger/profile', label: 'Profile & Settings', icon: <User size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50/80 flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-700 text-white flex items-center justify-center shadow-sm">
              <Bus size={20} />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-slate-900">RouteRider</span>
              <span className="block text-[9px] uppercase font-bold tracking-widest text-blue-700 leading-none">
                Passenger Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-900">{user?.name}</p>
              <p className="text-[11px] text-slate-500 font-mono">{user?.email}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
              {user?.name?.charAt(0) || 'P'}
            </div>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              title="Sign out"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container with Sidebar */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8">
        <aside className="space-y-6">
          <nav className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-sm space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-blue-700 text-white shadow-md shadow-blue-700/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                <ChevronRight size={14} className="opacity-60" />
              </NavLink>
            ))}
          </nav>

          <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-2xl p-5 shadow-md">
            <h4 className="text-xs font-bold tracking-wider uppercase text-blue-300 mb-1">
              Passenger Guarantee
            </h4>
            <p className="text-xs text-blue-100 leading-relaxed mb-3">
              Instant seat locks guarantee no double booking on any scheduled bus.
            </p>
            <Link
              to="/search"
              className="inline-flex items-center gap-1 text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
            >
              Find Buses →
            </Link>
          </div>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>

      <Toasts />
    </div>
  );
}
