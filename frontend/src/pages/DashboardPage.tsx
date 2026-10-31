import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import type { Room, User } from '../types';

export default function DashboardPage() {
  const { user } = useAuth();
  const [roomCount, setRoomCount] = useState<number | null>(null);
  const [availableBeds, setAvailableBeds] = useState<number | null>(null);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [error, setError] = useState('');
  const basePath = user?.role === 'OWNER' ? '/owner' : user?.role === 'WARDEN' ? '/warden' : '/student';
  const canViewUsers = user?.role === 'OWNER';
  const canManageRooms = user?.role === 'OWNER' || user?.role === 'WARDEN';

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      const roomRequest = apiClient.get<Room[]>('/api/rooms');
      const userRequest = canViewUsers ? apiClient.get<User[]>('/api/users') : Promise.resolve(null);
      const [roomResult, userResult] = await Promise.allSettled([roomRequest, userRequest]);
      if (!active) return;
      if (roomResult.status === 'fulfilled') {
        setRoomCount(roomResult.value.data.length);
        setAvailableBeds(roomResult.value.data.reduce((total, room) => total + Math.max(0, room.capacity - room.occupiedBeds), 0));
      }
      if (userResult.status === 'fulfilled' && userResult.value) setUserCount(userResult.value.data.length);
      if (roomResult.status === 'rejected' && (!canViewUsers || userResult.status === 'rejected')) {
        setError('Workspace data is unavailable. Your account may not have a hostel assignment or access.');
      }
    };
    void loadDashboard();
    return () => { active = false; };
  }, [canViewUsers]);

  const metrics: Array<[string, number | null, string]> = [
    [user?.role === 'STUDENT' ? 'Rooms in your hostel' : 'Rooms in your workspace', roomCount, canManageRooms ? `${basePath}/rooms` : '/rooms'],
    ['Available beds in your hostel', availableBeds, canManageRooms ? `${basePath}/rooms` : '/rooms'],
    ...(userCount === null ? [] : [['Users in your hostel scope', userCount, `${basePath}/users`] as [string, number | null, string]]),
  ];
  const roleLabel = user?.role === 'STUDENT' ? 'Student' : user?.role === 'WARDEN' ? 'Warden' : 'Owner';

  return <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
    <div className="mb-8"><p className="text-sm font-semibold uppercase tracking-wider text-primary-700">{roleLabel} workspace</p><h1 className="mt-1 text-3xl font-bold text-gray-900">Welcome, {user?.name || 'back'}</h1><p className="mt-2 text-gray-600">This workspace is limited to the panels and hostel-scoped records available to your authenticated role.</p></div>
    {error && <div role="alert" className="mb-6 rounded-xl border border-amber-300 bg-white p-4 text-amber-950">{error} <button className="font-semibold underline" onClick={() => window.location.reload()}>Retry</button></div>}
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{metrics.map(([label, value, to]) => <Link key={label} to={to} className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-sm font-medium text-gray-600">{label}</p><p className="mt-3 text-3xl font-bold text-gray-900">{value ?? '—'}</p><span className="mt-4 inline-block text-sm font-semibold text-primary-700">{canManageRooms ? 'Open rooms →' : 'View room information →'}</span></Link>)}</div>
    <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6"><h2 className="text-lg font-bold text-gray-900">Your workspace</h2><p className="mt-2 text-sm leading-6 text-gray-600">Rent, payments, enquiries, notifications, expenses, and inventory are not shown because the backend does not currently expose those features.</p><div className="mt-4 flex flex-wrap gap-3">{canManageRooms ? <Link className="btn-primary px-4 py-2" to={`${basePath}/rooms`}>Manage rooms</Link> : <Link className="btn-primary px-4 py-2" to="/rooms">View room information</Link>}{canViewUsers && <Link className="btn-secondary px-4 py-2" to={`${basePath}/users`}>View hostel users</Link>}{user?.role === 'OWNER' && <Link className="btn-secondary px-4 py-2" to="/owner/onboarding">Apply to onboard a property</Link>}</div></section>
  </div>;
}
