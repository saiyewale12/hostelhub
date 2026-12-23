import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Shield,
  Building2,
  BedDouble,
  Image,
  FileText,
  Star,
  PlusCircle,
  LogOut,
  Menu,
  X,
  MessageSquare,
  Home,
} from 'lucide-react';
import NotificationBell from '../components/NotificationBell';

const NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard size={20} strokeWidth={2} />,
  },
  {
    to: '/enquiries',
    label: 'Enquiries',
    icon: <MessageSquare size={20} strokeWidth={2} />,
  },
  {
    to: '/users',
    label: 'Users',
    icon: <Users size={20} strokeWidth={2} />,
  },
  {
    to: '/occupants',
    label: 'Occupants',
    icon: <UserCheck size={20} strokeWidth={2} />,
  },
  {
    to: '/wardens',
    label: 'Wardens',
    icon: <Shield size={20} strokeWidth={2} />,
  },
  {
    to: '/hostels',
    label: 'Hostels',
    icon: <Building2 size={20} strokeWidth={2} />,
  },
  {
    to: '/rooms',
    label: 'Room approvals',
    icon: <BedDouble size={20} strokeWidth={2} />,
  },
  {
    to: '/banners',
    label: 'Hero banners',
    icon: <Image size={20} strokeWidth={2} />,
  },
  {
    to: '/owner-applications',
    label: 'Owner requests',
    icon: <FileText size={20} strokeWidth={2} />,
  },
  {
    to: '/reviews',
    label: 'Platform reviews',
    icon: <Star size={20} strokeWidth={2} />,
  },
  {
    to: '/onboarding',
    label: 'Owner onboarding',
    icon: <PlusCircle size={20} strokeWidth={2} />,
  },
  {
    to: '/property',
    label: 'My Hostel',
    icon: <Building2 size={20} strokeWidth={2} />,
  },
  {
    to: '/admissions',
    label: 'My Admission',
    icon: <Home size={20} strokeWidth={2} />,
  },
];

export default function DashboardLayout({ adminPortal = false }: { adminPortal?: boolean }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const roleBasePath =
    user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN'
      ? '/superadmin'
      : user?.role === 'OWNER' || user?.role === 'ROOM_OWNER' || user?.role === 'PENDING_OWNER'
        ? '/owner'
        : user?.role === 'WARDEN'
          ? '/warden'
          : '/student';

  const panelAccess: Record<string, string[]> = {
    SUPER_ADMIN: ['/dashboard', '/users', '/hostels', '/rooms', '/banners', '/owner-applications', '/reviews'],
    ADMIN: ['/dashboard', '/users', '/hostels', '/rooms', '/banners', '/owner-applications', '/reviews'],
    OWNER: ['/dashboard', '/property', '/enquiries', '/rooms', '/occupants', '/wardens'],
    ROOM_OWNER: ['/dashboard', '/property', '/enquiries', '/rooms', '/occupants', '/wardens'],
    PENDING_OWNER: ['/dashboard'],
    WARDEN: ['/dashboard', '/enquiries', '/rooms', '/occupants'],
    STUDENT: ['/dashboard', '/enquiries', '/admissions'],
    USER: ['/dashboard', '/enquiries', '/admissions'],
  };

  const navItems = NAV_ITEMS.filter((item) =>
    panelAccess[user?.role ?? '']?.includes(item.to)
  ).map((item) => {
    // For owner/warden, label /rooms as "Rooms"
    let label = item.label;
    if (item.to === '/rooms' && (user?.role === 'OWNER' || user?.role === 'ROOM_OWNER' || user?.role === 'WARDEN')) {
      label = 'Rooms';
    }
    if (item.to === '/enquiries' && (user?.role === 'STUDENT' || user?.role === 'USER')) {
      label = 'My Enquiries';
    }
    return {
      ...item,
      label,
      to: `${roleBasePath}${item.to === '/dashboard' ? '' : item.to}`,
    };
  });

  const handleLogout = () => {
    logout();
    navigate(adminPortal ? '/superadmin' : '/login', { replace: true });
  };

  const getRoleBadgeColor = (role?: string) => {
    return role ? 'bg-secondary-100 text-primary-700 border-secondary-200' : 'bg-secondary-50 text-slate-700 border-slate-200';
  };

  return (
    <div className="min-h-screen bg-sand-50 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <header className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <Link to={roleBasePath} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center text-white font-bold">
            H
          </div>
          <span className="font-bold text-primary-700 text-lg">
            {adminPortal ? 'HostelHub Super Admin' : 'HostelHub'}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg text-slate-600 hover:bg-secondary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={24} strokeWidth={2} /> : <Menu size={24} strokeWidth={2} />}
          </button>
        </div>
      </header>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-primary-600 text-white border-r border-primary-700 flex flex-col transform transition-transform duration-200 ease-in-out md:translate-x-0 md:sticky md:top-0 md:h-screen md:shrink-0 md:overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Branding Logo */}
        <div className="p-6 border-b border-white/15 flex items-center justify-between">
          <Link to={roleBasePath} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-secondary-100 flex items-center justify-center shadow-md">
              <Building2 className="w-5 h-5 text-primary-700" strokeWidth={2} />
            </div>
            <span className="font-bold text-white text-xl tracking-tight">
              Hostel<span className="text-secondary-100">Hub</span>
              {adminPortal && <span className="ml-1 text-sm font-medium text-white/75">Super Admin</span>}
            </span>
          </Link>
        </div>

        {/* User Card */}
        {user && (
          <div className="p-4 mx-4 my-4 bg-white/10 rounded-xl border border-white/15">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary-100 text-primary-700 font-semibold flex items-center justify-center text-base shrink-0">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <p className="text-xs text-white/75 truncate mb-1">{user.email}</p>
                <span className={`inline-block px-2 py-0.5 text-[10px] font-semibold border rounded-full ${getRoleBadgeColor(user.role)}`}>
                  {user.role.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === roleBasePath}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                  ? 'bg-secondary-100 text-primary-700 font-semibold'
                  : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-white/15">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-100"
          >
            <LogOut size={18} strokeWidth={2} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Backdrop for Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-gray-900/50 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="hidden md:flex items-center justify-between border-b border-slate-200/80 bg-white/70 backdrop-blur-xs px-8 py-3.5 sticky top-0 z-20">
          <div className="text-xs font-medium text-slate-500">
            Welcome back, <strong className="text-slate-800">{user?.name}</strong>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <Link
              to="/"
              className="text-xs font-semibold text-primary-700 hover:text-primary-800 hover:underline"
            >
              Public Site &rarr;
            </Link>
          </div>
        </header>
        <div className="p-6 md:p-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
