import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bus, LogOut } from 'lucide-react';
import { Badge } from '../ui/Badge';

export function Navbar() {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const ref = useRef(null);
  
  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setDropdownOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const passengerLinks = [{ label: 'Search Trips', path: '/search' }, { label: 'My Bookings', path: '/bookings' }];
  const operatorLinks = [{ label: 'Dashboard', path: '/dashboard' }, { label: 'Routes', path: '/routes' }, { label: 'Buses', path: '/buses' }, { label: 'Trips', path: '/trips' }];
  const adminLinks = [...operatorLinks, { label: 'All Bookings', path: '/admin-bookings' }];

  const links = !user ? [] : user.role === 'passenger' ? passengerLinks : user.role === 'operator' ? operatorLinks : adminLinks;

  const handleNavigate = (path) => {
    navigate(path);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 flex items-center justify-between sticky top-0 z-40 shadow-sm" style={{ height: 60 }}>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-blue-600 font-bold text-xl tracking-tight cursor-pointer select-none" onClick={() => handleNavigate(user ? (user.role === 'passenger' ? '/search' : '/dashboard') : '/')}>
          <Bus size={22} /> RouteRider
        </div>
        <div className="flex items-center gap-1">
          {links.map(l => (
            <button key={l.path} onClick={() => handleNavigate(l.path)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${location.pathname === l.path ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        {user ? (
          <div className="relative" ref={ref}>
            <button onClick={() => setDropdownOpen(!dropdownOpen)} className="w-9 h-9 rounded-full bg-blue-600 text-white font-semibold text-sm flex items-center justify-center border-2 border-blue-100 hover:border-blue-400 transition-colors">
              {user.name.charAt(0).toUpperCase()}
            </button>
            {dropdownOpen && (
              <div className="absolute right-0 top-[calc(100%+8px)] bg-white border border-gray-200 rounded-xl shadow-xl min-w-[180px] p-1.5 z-50">
                <div className="px-3 py-2 mb-1">
                  <div className="font-semibold text-sm text-gray-900">{user.name}</div>
                  <div className="text-xs text-gray-400">{user.email}</div>
                  <div className="mt-1.5"><Badge color={user.role === 'admin' ? 'red' : user.role === 'operator' ? 'amber' : 'blue'}>{user.role}</Badge></div>
                </div>
                <div className="h-px bg-gray-100 my-1" />
                <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                  <LogOut size={15} /> Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button onClick={() => handleNavigate('/login')} className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors">Sign in</button>
        )}
      </div>
    </nav>
  );
}
