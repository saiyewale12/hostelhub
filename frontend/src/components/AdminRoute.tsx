import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roleHomePath } from './RoleRoute.tsx';

export default function AdminRoute() {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) return <Navigate to="/superadmin" state={{ from: location }} replace />;
  if (user?.role !== 'SUPER_ADMIN') {
    return <Navigate to={roleHomePath(user?.role)} replace />;
  }

  return <Outlet />;
}
