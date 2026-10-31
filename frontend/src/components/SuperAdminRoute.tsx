import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AdminLoginPage from '../pages/AdminLoginPage';
import { roleHomePath } from './RoleRoute';

export default function SuperAdminRoute() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) return <AdminLoginPage />;
  if (user?.role !== 'SUPER_ADMIN' && user?.role !== 'ADMIN') return <Navigate to={roleHomePath(user?.role)} replace />;
  return <Outlet />;
}