import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

export function roleHomePath(role?: Role): string {
  switch (role) {
    case 'SUPER_ADMIN':
    case 'ADMIN': return '/superadmin';
    case 'OWNER':
    case 'ROOM_OWNER': return '/owner';
    case 'PENDING_OWNER': return '/owner/onboarding';
    case 'WARDEN': return '/warden';
    case 'STUDENT':
    case 'USER': return '/student';
    default: return '/login';
  }
}

export function isRoleAuthorized(userRole?: Role, targetRole?: Role): boolean {
  if (!userRole || !targetRole) return false;
  if (userRole === targetRole) return true;
  if ((targetRole === 'SUPER_ADMIN' || targetRole === 'ADMIN') && (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN')) return true;
  if ((targetRole === 'OWNER' || targetRole === 'ROOM_OWNER') && (userRole === 'OWNER' || userRole === 'ROOM_OWNER')) return true;
  if (targetRole === 'PENDING_OWNER' && (userRole === 'OWNER' || userRole === 'ROOM_OWNER' || userRole === 'PENDING_OWNER')) return true;
  if ((targetRole === 'STUDENT' || targetRole === 'USER') && (userRole === 'STUDENT' || userRole === 'USER')) return true;
  return false;
}

export default function RoleRoute({ role }: { role: Role }) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!isRoleAuthorized(user?.role, role)) return <Navigate to={roleHomePath(user?.role)} replace />;
  return <Outlet />;
}

export function RoleHomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={roleHomePath(user?.role)} replace />;
}