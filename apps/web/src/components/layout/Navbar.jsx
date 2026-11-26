import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Bus, ChevronDown, LogOut, Menu, X } from 'lucide-react';

// Your custom icon: put the file in the public/ folder and set its path here, e.g. '/logo.svg'.
// While this is null, the bus icon is shown.
const LOGO_SRC = '/logo.png';

// Center links per role (4 at most). Only one set is ever shown.
const NAV_LINKS = {
  guest: [
    { to: '/', label: 'Search Trips' },
    { to: '/bookings/lookup', label: 'Track Ticket' },
  ],
  passenger: [
    { to: '/', label: 'Search Trips' },
    { to: '/my-bookings', label: 'My Bookings' },
  ],
  operator: [
    { to: '/operator/dashboard', label: 'Dashboard' },
    { to: '/operator/routes', label: 'Routes' },
    { to: '/operator/buses', label: 'Buses' },
    { to: '/operator/trips', label: 'Trips' },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/trips', label: 'Operations' },
    { to: '/admin/bookings', label: 'Bookings' },
    { to: '/admin/users', label: 'Users' },
  ],
};

// Check these match the routes in your app
const PROFILE_PATHS = {
  passenger: '/passenger/profile',
  operator: '/operator/profile',
  admin: '/admin/profile',
};

const ROLE_BADGES = { operator: 'Operator', admin: 'Admin' };

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2';

const primaryButton = `rounded-lg bg-brand-500 px-4 py-2 text-center text-sm font-semibold text-navy transition-colors hover:bg-brand-400 ${focusRing}`;

const logoutButton = `flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 ${focusRing}`;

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

function NavItem({ to, label, onClick, block = false }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        `whitespace-nowrap rounded-full text-sm transition-colors ${focusRing} ${block ? 'block px-4 py-2.5' : 'px-3 py-1.5 lg:px-4'
        } ${isActive
          ? 'bg-brand-50 font-semibold text-navy ring-1 ring-inset ring-brand-200'
          : 'font-medium text-slate-600 hover:bg-slate-100 hover:text-navy'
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

function RoleBadge({ role, className = '' }) {
  if (!ROLE_BADGES[role]) return null;
  return (
    <span
      className={`rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-800 ${className}`}
    >
      {ROLE_BADGES[role]}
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

  // A signed-in user with an unrecognised role gets only the guest links
  const role = user ? String(user.role || '').toLowerCase() : 'guest';
  const links = NAV_LINKS[role] || NAV_LINKS.guest;

  const accountLinks = [
    ...(role === 'passenger' ? [{ to: '/my-bookings', label: 'My Bookings' }] : []),
    ...(PROFILE_PATHS[role] ? [{ to: PROFILE_PATHS[role], label: 'Profile' }] : []),
  ];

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

  const handleLogout = async () => {
    closeMenus();
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex md:flex-1">
          <Logo />
        </div>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex lg:gap-3">
          {links.map((link) => (
            <NavItem key={link.to} {...link} />
          ))}
        </nav>

        <div className="hidden items-center justify-end gap-3 md:flex md:flex-1">
          {user ? (
            <>
              <RoleBadge role={role} className="hidden lg:inline-block" />
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  onClick={() => setAccountOpen((open) => !open)}
                  aria-expanded={accountOpen}
                  aria-label="Account menu"
                  className={`flex cursor-pointer items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-slate-100 ${focusRing}`}
                >
                  <Avatar name={user.name} />
                  <span className="hidden max-w-[120px] truncate text-sm font-medium text-slate-800 lg:block">
                    {user.name}
                  </span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={`text-slate-400 transition-transform ${accountOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                    <div className="mb-1 border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-semibold text-navy">{user.name}</p>
                      {user.email && <p className="truncate text-xs text-slate-500">{user.email}</p>}
                    </div>
                    {accountLinks.map((link) => (
                      <Link
                        key={link.to}
                        to={link.to}
                        onClick={closeMenus}
                        className={`block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 ${focusRing}`}
                      >
                        {link.label}
                      </Link>
                    ))}
                    <button type="button" onClick={handleLogout} className={logoutButton}>
                      <LogOut size={16} aria-hidden="true" />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-navy hover:bg-slate-100 ${focusRing}`}
              >
                Log in
              </Link>
              <Link to="/register" className={primaryButton}>
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className={`cursor-pointer rounded-lg p-2 text-navy hover:bg-slate-100 md:hidden ${focusRing}`}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile drawer: overlays the page and animates open and closed */}
      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-full max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-slate-200 bg-white shadow-lg transition-all duration-200 md:hidden ${mobileOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'
          }`}
      >
        <div className="px-4 py-3">
          <nav aria-label="Mobile" className="space-y-1">
            {links.map((link) => (
              <NavItem key={link.to} {...link} onClick={closeMenus} block />
            ))}
          </nav>

          <div className="mt-3 border-t border-slate-100 pt-3">
            {user ? (
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-4 py-2">
                  <Avatar name={user.name} />
                  <span className="truncate text-sm font-semibold text-navy">{user.name}</span>
                  <RoleBadge role={role} className="ml-auto" />
                </div>
                {accountLinks
                  // My Bookings is already in the links above
                  .filter((a) => !links.some((l) => l.to === a.to))
                  .map((link) => (
                    <NavItem key={link.to} {...link} onClick={closeMenus} block />
                  ))}
                <button type="button" onClick={handleLogout} className={`${logoutButton} px-4`}>
                  <LogOut size={16} aria-hidden="true" />
                  Log out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className={`rounded-lg border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-navy ${focusRing}`}
                >
                  Log in
                </Link>
                <Link to="/register" onClick={closeMenus} className={primaryButton}>
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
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