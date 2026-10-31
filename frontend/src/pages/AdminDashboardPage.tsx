import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import type { Hostel, User } from '../types';

export default function AdminDashboardPage({ section = 'overview' }: { section?: 'overview' | 'hostels' }) {
  const { user } = useAuth();
  const portalBase = '/superadmin';
  const [hostels, setHostels] = useState<Hostel[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const [hostelResults, userResults] = await Promise.all([
      Promise.allSettled([apiClient.get<Hostel[]>('/api/hostels')]),
      Promise.allSettled([apiClient.get<User[]>('/api/users')]),
    ]);
    const hostelResult = hostelResults[0];
    const userResult = userResults[0];
    if (hostelResult?.status === 'fulfilled') setHostels(hostelResult.value.data);
    if (userResult?.status === 'fulfilled') setUsers(userResult.value.data);
    if (hostelResult?.status === 'rejected' && userResult?.status === 'rejected') setError('Super-admin data is unavailable. Confirm the backend is running and your account is authorized.');
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (section === 'hostels') {
    return <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-semibold uppercase tracking-wider text-primary-700">Admin panel</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Hostels</h1><p className="mt-2 text-slate-600">Hostel records returned by the authenticated backend API.</p></div>
        <button type="button" className="btn-secondary px-4 py-2" onClick={() => void load()} disabled={loading}>{loading ? 'Loading…' : 'Refresh'}</button>
      </div>
      {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">{error} <button className="font-semibold underline" onClick={() => void load()}>Retry</button></p>}
      {loading ? <p className="py-12 text-center text-slate-600">Loading hostel records…</p> : !error && hostels.length === 0 ? <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">No hostel records are available for this account.</div> : !error && <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm"><table className="min-w-full divide-y divide-slate-200 text-left text-sm"><thead className="bg-sand-100 text-xs uppercase tracking-wide text-slate-600"><tr>{['Name', 'Address', 'Contact email', 'Phone'].map((label) => <th key={label} className="px-5 py-4">{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{hostels.map((hostel) => <tr key={hostel.id}><td className="px-5 py-4 font-semibold text-slate-900">{hostel.name}</td><td className="px-5 py-4">{hostel.address}</td><td className="px-5 py-4">{hostel.email}</td><td className="px-5 py-4">{hostel.phone}</td></tr>)}</tbody></table></div>}
    </section>;
  }

  const metrics = [
    { label: 'Platform hostels', value: hostels.length, to: `${portalBase}/hostels` },
    { label: 'Platform users', value: users.length, to: `${portalBase}/users` },
  ];

  return <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-semibold uppercase tracking-wider text-primary-700">Administration</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Welcome, {user?.name}</h1><p className="mt-2 text-slate-600">Role: {user?.role}. Summary values below come from APIs your role can access.</p></div>
      <button type="button" className="btn-secondary px-4 py-2" onClick={() => void load()} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh data'}</button>
    </div>
    {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error} <button className="ml-2 font-semibold underline" onClick={() => void load()}>Retry</button></div>}
    <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{metrics.map((metric) => <Link key={metric.label} to={metric.to} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><p className="text-sm font-medium text-slate-600">{metric.label}</p><p className="mt-3 text-3xl font-bold text-primary-700">{loading ? '—' : metric.value}</p><span className="mt-4 inline-block text-sm font-semibold text-primary-700">Open panel →</span></Link>)}</div>
    <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6"><h2 className="text-lg font-bold text-slate-900">Company admin panels</h2><p className="mt-2 text-sm leading-6 text-slate-600">Review and decide owner property applications. Finance, offers, and homepage banner publishing still require separate backend APIs.</p><div className="mt-5 flex flex-wrap gap-3"><Link className="btn-primary px-4 py-2" to={`${portalBase}/owner-applications`}>Review owner requests</Link><Link className="btn-secondary px-4 py-2" to={`${portalBase}/users`}>Manage users</Link><Link className="btn-secondary px-4 py-2" to={`${portalBase}/hostels`}>View hostels</Link><Link className="btn-secondary px-4 py-2" to={`${portalBase}/rooms`}>Review room submissions</Link><Link className="btn-secondary px-4 py-2" to={`${portalBase}/banners`}>Hero banners</Link><Link className="btn-secondary px-4 py-2" to={`${portalBase}/reviews`}>Platform reviews</Link></div></div>
  </section>;
}
