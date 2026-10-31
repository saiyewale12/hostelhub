import { useCallback, useEffect, useMemo, useState } from 'react';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import type { User } from '../types';

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const canView = currentUser?.role === 'SUPER_ADMIN' || currentUser?.role === 'OWNER';
  const canDelete = currentUser?.role === 'SUPER_ADMIN';

  const loadUsers = useCallback(async () => {
    if (!canView) { setLoading(false); return; }
    setLoading(true); setError('');
    try { const { data } = await apiClient.get<User[]>('/api/users'); setUsers(data); }
    catch (err: any) { setError(err.response?.data?.message ?? 'Could not load users. Your role may not have access.'); }
    finally { setLoading(false); }
  }, [canView]);
  useEffect(() => { void loadUsers(); }, [loadUsers]);

  const filteredUsers = useMemo(() => {
    const term = query.trim().toLowerCase();
    return users.filter((item) => [item.name, item.email, item.phone, item.role].some((value) => String(value ?? '').toLowerCase().includes(term)));
  }, [users, query]);

  const deleteUser = async (target: User) => {
    if (!window.confirm(`Delete ${target.name} (${target.email})? This cannot be undone.`)) return;
    setBusyId(target.id); setNotice(''); setError('');
    try { await apiClient.delete(`/api/users/${target.id}`); setNotice(`${target.name} was deleted.`); await loadUsers(); }
    catch (err: any) { setError(err.response?.data?.message ?? 'Could not delete this user.'); }
    finally { setBusyId(null); }
  };

  if (!canView) return <div className="mx-auto max-w-3xl rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center"><h1 className="text-2xl font-bold text-amber-950">User management restricted</h1><p className="mt-2 text-amber-900">Your role is not permitted to view user records.</p></div>;

  return <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Administration</p><h1 className="mt-1 text-3xl font-bold text-gray-900">Users</h1><p className="mt-2 text-gray-600">Manage accounts visible to your role.</p></div><button className="btn-secondary px-4 py-2" onClick={() => void loadUsers()} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button></div>
    <div className="mt-6 flex flex-col gap-3 sm:flex-row"><input type="search" className="input max-w-lg" placeholder="Search name, email, phone, or role" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search users" /><span className="self-center text-sm text-gray-500">{filteredUsers.length} of {users.length} users</span></div>
    {notice && <p role="status" className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
    {error && <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error} <button className="ml-2 font-semibold underline" onClick={() => void loadUsers()}>Retry</button></div>}
    {loading ? <p className="py-12 text-center text-gray-500">Loading users…</p> : !error && filteredUsers.length === 0 ? <div className="mt-6 rounded-xl border border-dashed border-gray-300 p-10 text-center text-gray-600">{users.length ? 'No users match your search.' : 'No users available for this account.'}</div> : !error && <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm"><table className="min-w-full divide-y divide-gray-200 text-left text-sm"><thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr>{['Name', 'Email', 'Phone', 'Role', 'Hostel', ...(canDelete ? ['Actions'] : [])].map((header) => <th key={header} className="px-5 py-4">{header}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{filteredUsers.map((item) => <tr key={item.id}><td className="px-5 py-4 font-semibold text-gray-900">{item.name}</td><td className="px-5 py-4"><a className="text-primary-700 hover:underline" href={`mailto:${item.email}`}>{item.email}</a></td><td className="px-5 py-4">{item.phone ? <a className="hover:underline" href={`tel:${item.phone}`}>{item.phone}</a> : '—'}</td><td className="px-5 py-4">{item.role}</td><td className="px-5 py-4">{item.hostelId ?? '—'}</td>{canDelete && <td className="px-5 py-4"><button disabled={busyId === item.id || item.id === currentUser?.id} className="font-semibold text-red-600 disabled:cursor-not-allowed disabled:opacity-40" onClick={() => void deleteUser(item)}>{busyId === item.id ? 'Deleting…' : item.id === currentUser?.id ? 'Current account' : 'Delete'}</button></td>}</tr>)}</tbody></table></div>}
  </div>;
}
