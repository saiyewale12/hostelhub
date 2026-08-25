import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/',          label: 'Home' },
  { to: '/about',     label: 'About' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/users',     label: 'Users' },
  { to: '/hostels',   label: 'Hostels' },
  { to: '/rooms',     label: 'Rooms' },
];

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { pathname } = useLocation();

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center shadow-sm group-hover:bg-primary-700 transition-colors">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </div>
            <span className="font-bold text-gray-900 text-lg tracking-tight">
              Hostel<span className="text-primary-600">Hub</span>
            </span>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname === to
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Auth area */}
          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <span className="hidden sm:block text-sm text-gray-600">
                  {user.name}
                  <span className="ml-1.5 text-xs font-medium text-primary-600 bg-primary-50 px-1.5 py-0.5 rounded">
                    {user.role}
                  </span>
                </span>
                <button onClick={logout} className="btn-secondary text-xs px-3 py-1.5">
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="btn-primary text-xs px-4 py-2">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
