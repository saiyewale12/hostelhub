import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RoomsPage from '../pages/RoomsPage';

export default function AdminRoomsRoute() {
  const { user } = useAuth();
  return user?.role === 'OWNER' || user?.role === 'WARDEN' ? <RoomsPage /> : <Navigate to="/superadmin" replace />;
}
