import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { Search, Menu, X } from 'lucide-react';

import NotificationBell from './NotificationBell';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/hostels', label: 'Hostels' },
  { to: '/rooms', label: 'Rooms' },
  { to: '/features', label: 'Features' },
];

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const ownerOnboardLink = !isAuthenticated
    ? '/signup?role=owner'
    : user?.role === 'OWNER' || user?.role === 'ROOM_OWNER'
    ? '/owner'
    : user?.role === 'PENDING_OWNER'
    ? '/owner/onboarding'
    : user?.role === 'WARDEN'
    ? '/warden'
    : user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'
    ? '/superadmin'
    : '/student/onboarding';

  const ownerOnboardLabel =
    user?.role === 'OWNER' || user?.role === 'ROOM_OWNER'
      ? 'Owner Portal'
      : user?.role === 'PENDING_OWNER'
        ? 'Owner Onboarding'
        : user?.role === 'WARDEN'
          ? 'Warden Portal'
          : user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'
            ? 'Admin Portal'
            : 'List Your Hostel';

  const isStudentOrUser = user?.role === 'STUDENT' || user?.role === 'USER';

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-sand-50 text-slate-900 shadow-sm">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group" aria-label="HostelHub home" onClick={() => setMobileOpen(false)}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white shadow-sm transition group-hover:bg-primary-700">H</div>
            <span className="text-[1.8rem] font-extrabold tracking-[-0.06em] text-primary-600">HostelHub</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {NAV_LINKS.map(({ to, label }) => {
              const isActive =
                pathname === to ||
                (to === '/hostels' && pathname.startsWith('/hostels')) ||
                (to === '/rooms' && pathname.startsWith('/rooms'));
              return <Link key={to} to={to} aria-current={isActive ? 'page' : undefined} className={`rounded-lg px-3 py-2 text-[0.95rem] font-medium transition-colors ${isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-secondary-50 hover:text-primary-700'}`}>{label}</Link>;
            })}
            {isAuthenticated && isStudentOrUser && (
              <Link
                to="/student/enquiries"
                className={`rounded-lg px-3 py-2 text-[0.95rem] font-semibold transition-colors ${
                  pathname.startsWith('/student/enquiries')
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-700 hover:bg-secondary-50 hover:text-primary-700'
                }`}
              >
                My Enquiries
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/hostels" aria-label="Search hostels" title="Search hostels" className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-primary-700 transition hover:bg-secondary-50">
              <Search size={18} strokeWidth={2} />
            </Link>
            {isAuthenticated && <NotificationBell />}
            {isAuthenticated && user ? (
              <>
                <Link
                  to={ownerOnboardLink}
                  className="hidden rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 sm:inline-flex"
                >
                  {ownerOnboardLabel}
                </Link>
                <span className="hidden text-sm text-slate-700 sm:block">{user.name}<span className="ml-1.5 rounded bg-primary-50 px-1.5 py-0.5 text-[10px] font-semibold text-primary-700">{user.role.replace(/_/g, ' ')}</span></span>
                <button onClick={logout} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-primary-700 transition hover:bg-secondary-50 sm:px-4">Sign out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="hidden rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-primary-700 transition hover:bg-secondary-50 sm:inline-flex">Sign in</Link>
                <Link to={ownerOnboardLink} className="hidden rounded-lg bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 sm:inline-flex">List Your Hostel</Link>
              </>
            )}
            <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-primary-700 md:hidden" aria-expanded={mobileOpen} aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMobileOpen((open) => !open)}>
              {mobileOpen ? <X size={20} strokeWidth={2} /> : <Menu size={20} strokeWidth={2} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav className="border-t border-slate-200 py-3 md:hidden" aria-label="Mobile navigation">
            {NAV_LINKS.map(({ to, label }) => (
              <Link key={to} to={to} onClick={() => setMobileOpen(false)} className={`block rounded-lg px-3 py-3 text-sm font-medium ${pathname === to ? 'bg-primary-50 text-primary-700' : 'text-slate-700 hover:bg-secondary-50'}`}>{label}</Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 px-3">
              {isAuthenticated ? (
                <>
                  <Link to={ownerOnboardLink} onClick={() => setMobileOpen(false)} className="rounded-lg bg-primary-600 px-3 py-2 text-center text-sm font-semibold text-white">
                    {ownerOnboardLabel}
                  </Link>
                  <button onClick={() => { setMobileOpen(false); logout(); }} className="rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-semibold text-primary-700">Sign out</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-semibold text-primary-700">Sign in</Link>
                  <Link to={ownerOnboardLink} onClick={() => setMobileOpen(false)} className="rounded-lg bg-primary-600 px-3 py-2 text-center text-sm font-semibold text-white">List Your Hostel</Link>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
