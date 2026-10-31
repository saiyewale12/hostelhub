import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { roleHomePath } from './RoleRoute';

export default function GuestRoute() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={roleHomePath(user?.role)} replace />;
  }

  return <Outlet />;
}
