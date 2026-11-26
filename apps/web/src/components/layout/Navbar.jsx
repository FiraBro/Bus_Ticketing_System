import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Bus, Menu, X } from 'lucide-react';

// Your custom icon: put the file in the public/ folder and set its path here, e.g. '/logo.svg'.
// While this is null, the bus icon is shown.
const LOGO_SRC = '/logo.png';

const PUBLIC_LINKS = [{ to: '/search', label: 'Search Trips' }];

const PASSENGER_LINKS = [
  { to: '/passenger/dashboard', label: 'Dashboard' },
  { to: '/passenger/bookings', label: 'My Bookings' },
];

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2';

function Logo({ inverted = false }) {
  return (
    <Link to="/" aria-label="RouteRider home" className={`flex shrink-0 items-center rounded-lg ${focusRing}`}>
      {LOGO_SRC ? (
        <img src={LOGO_SRC} alt="RouteRider" className="h-11 w-auto max-w-[160px] object-contain" />
      ) : (
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-lg text-brand-500 ${inverted ? 'bg-white/10' : 'bg-navy'
            }`}
        >
          <Bus size={21} aria-hidden="true" />
        </span>
      )}
    </Link>
  );
}

/* Desktop link with an underline that marks the active page */
function DesktopLink({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `relative flex h-full items-center px-1 text-sm font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full focus:outline-none focus-visible:text-navy focus-visible:after:bg-brand-300 ${isActive
          ? 'text-navy after:bg-brand-500'
          : 'text-slate-600 hover:text-slate-900'
        }`
      }
    >
      {label}
    </NavLink>
  );
}

function MenuLink({ to, label, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${focusRing} ${isActive ? 'bg-brand-50 text-navy' : 'text-slate-700 hover:bg-slate-50'
        }`
      }
    >
      {label}
    </NavLink>
  );
}

function Avatar({ name }) {
  const initials =
    (name || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('') || 'U';

  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy text-xs font-semibold text-white">
      {initials}
    </span>
  );
}

export function PublicNavbar() {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  const links = user ? [...PUBLIC_LINKS, ...PASSENGER_LINKS] : PUBLIC_LINKS;

  const closeMenus = () => {
    setMobileOpen(false);
    setAccountOpen(false);
  };

  // Close menus whenever the page changes
  useEffect(() => {
    closeMenus();
  }, [pathname]);

  // Close menus on Escape or a click outside the account dropdown
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') closeMenus();
    };
    const handleClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleClick);
    };
  }, []);

  const handleLogout = () => {
    closeMenus();
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex h-full items-center gap-8 lg:gap-16">
          <Logo />
          <nav aria-label="Main" className="hidden h-full items-center gap-8 md:flex lg:gap-12">
            {links.map((link) => (
              <DesktopLink key={link.to} {...link} />
            ))}
          </nav>
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                aria-expanded={accountOpen}
                className={`flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-4 transition-colors hover:bg-slate-50 ${focusRing}`}
              >
                <Avatar name={user.name} />
                <span className="max-w-[140px] truncate text-sm font-medium text-slate-800">
                  {user.name}
                </span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg shadow-slate-900/10">
                  <div className="mb-1 border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                    {user.email && (
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    )}
                  </div>
                  <MenuLink
                    to="/passenger/profile"
                    label="My Profile"
                    onClick={closeMenus}
                  />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 ${focusRing}`}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className={`rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 ${focusRing}`}
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className={`rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-navy shadow-sm transition-colors hover:bg-brand-400 ${focusRing}`}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className={`cursor-pointer rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden ${focusRing}`}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="max-h-[calc(100vh-72px)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav aria-label="Mobile" className="space-y-2">
            {links.map((link) => (
              <MenuLink key={link.to} {...link} onClick={closeMenus} />
            ))}
          </nav>

          <div className="mt-3 border-t border-slate-100 pt-3">
            {user ? (
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-3 py-2">
                  <Avatar name={user.name} />
                  <span className="truncate text-sm font-semibold text-slate-900">{user.name}</span>
                </div>
                <MenuLink
                  to="/passenger/profile"
                  label="My Profile"
                  onClick={closeMenus}
                />
                <button
                  type="button"
                  onClick={handleLogout}
                  className={`flex w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 ${focusRing}`}
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className={`rounded-lg border border-slate-300 py-2.5 text-center text-sm font-semibold text-slate-700 ${focusRing}`}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenus}
                  className={`rounded-lg bg-brand-500 py-2.5 text-center text-sm font-semibold text-navy ${focusRing}`}
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="bg-navy text-slate-300">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <Logo inverted />
        <p className="text-sm">
          © {new Date().getFullYear()} RouteRider Technologies Inc. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export const Navbar = PublicNavbar;
export const Footer = PublicFooter;