import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Shield,
  Phone,
  Copy,
  Mail,
  Trash2,
  AlertTriangle,
  UserPlus,
  X,
} from 'lucide-react';
import apiClient from '../services/apiClient';

interface WardenUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  hostelId?: number;
}

export default function OwnerWardensPage() {
  const [wardens, setWardens] = useState<WardenUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create Modal
  const [showModal, setShowModal] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Delete Confirmation Modal
  const [deletingWarden, setDeletingWarden] = useState<WardenUser | null>(null);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  // Copied indicator
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const fetchWardens = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await apiClient.get<WardenUser[]>('/api/owner/wardens');
      setWardens(data);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to load hostel wardens.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchWardens();
  }, []);

  const copyPhone = (id: number, phone: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCreateWarden = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!formName.trim() || !formEmail.trim() || !formPhone.trim() || !formPassword.trim()) {
      setModalError('Please fill in all required fields.');
      return;
    }

    try {
      setModalSubmitting(true);
      await apiClient.post('/api/owner/wardens', {
        name: formName.trim(),
        email: formEmail.trim(),
        phone: formPhone.trim(),
        password: formPassword,
      });

      setNotice(`Warden account for "${formName.trim()}" created successfully!`);
      setShowModal(false);
      setFormName('');
      setFormEmail('');
      setFormPhone('');
      setFormPassword('');
      await fetchWardens();
      setTimeout(() => setNotice(null), 4000);
    } catch (err: any) {
      setModalError(err.response?.data?.message ?? 'Failed to create warden account.');
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleDeleteWarden = async () => {
    if (!deletingWarden) return;
    try {
      setDeleteSubmitting(true);
      await apiClient.delete(`/api/owner/wardens/${deletingWarden.id}`);
      setNotice(`Warden "${deletingWarden.name}" removed from your hostel.`);
      setDeletingWarden(null);
      await fetchWardens();
      setTimeout(() => setNotice(null), 4000);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to remove warden.');
    } finally {
      setDeleteSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">Staff &amp; Operations Management</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Hostel Wardens</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create and manage wardens for your hostel. Wardens can manage room inventory, oversee allocations, and supervise daily operations.
          </p>
        </div>
        <div>
          <button
            type="button"
            onClick={() => {
              setModalError(null);
              setShowModal(true);
            }}
            className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 shadow-sm"
          >
            <UserPlus size={18} strokeWidth={2} />
            Add New Warden
          </button>
        </div>
      </div>

      {/* Notifications */}
      {notice && (
        <div className="mt-6 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          <button onClick={() => setNotice(null)} className="text-emerald-700 hover:text-emerald-900 font-semibold text-xs">Dismiss</button>
        </div>
      )}

      {error && (
        <div className="mt-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-red-700 hover:text-red-900 font-semibold text-xs">Dismiss</button>
        </div>
      )}

      {/* Metric Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Appointed Wardens</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{wardens.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Operational Role</p>
          <p className="mt-2 text-2xl font-bold text-primary-600">Hostel Staff</p>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Staff Authority</p>
          <p className="mt-2 text-sm font-semibold text-slate-700">Room Management &amp; Occupant Checks</p>
        </div>
      </div>

      {/* Wardens List Table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {loading ? (
          <div className="py-16 text-center">
            <svg className="mx-auto h-8 w-8 animate-spin text-primary-600" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="mt-3 text-sm text-slate-500">Loading appointed wardens...</p>
          </div>
        ) : wardens.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-100 text-primary-700">
              <Shield size={28} strokeWidth={1.8} />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">No wardens appointed yet</h3>
            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
              As a property owner, you can create dedicated warden accounts to help run your hostel operations smoothly.
            </p>
            <button
              type="button"
              onClick={() => {
                setModalError(null);
                setShowModal(true);
              }}
              className="btn-primary mt-5 inline-flex px-5 py-2.5 text-sm"
            >
              + Create First Warden
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th scope="col" className="px-6 py-4">Warden Details</th>
                  <th scope="col" className="px-6 py-4">Contact Info</th>
                  <th scope="col" className="px-6 py-4">Access Role</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-sm">
                {wardens.map((warden) => {
                  const initials = warden.name
                    ? warden.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                    : 'W';

                  return (
                    <tr key={warden.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-100 font-bold text-primary-700 text-sm">
                            {initials}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{warden.name}</div>
                            <div className="text-xs text-slate-500">Hostel Staff ID #{warden.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <Phone size={14} className="text-slate-400 shrink-0" />
                            <a href={`tel:${warden.phone}`} className="font-medium text-slate-900 hover:underline">
                              {warden.phone}
                            </a>
                            <button
                              type="button"
                              onClick={() => copyPhone(warden.id, warden.phone)}
                              title="Copy phone"
                              className="ml-1 text-slate-400 hover:text-slate-600 inline-flex items-center"
                              aria-label="Copy phone number"
                            >
                              {copiedId === warden.id ? (
                                <span className="text-[10px] font-semibold text-emerald-600">Copied!</span>
                              ) : (
                                <Copy size={13} />
                              )}
                            </button>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Mail size={13} className="text-slate-400 shrink-0" />
                            <a href={`mailto:${warden.email}`} className="hover:underline">
                              {warden.email}
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-full bg-secondary-100 px-3 py-1 text-xs font-semibold text-primary-700 border border-secondary-200">
                          {warden.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => setDeletingWarden(warden)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Warden Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Appoint Hostel Warden</h3>
                <p className="mt-1 text-xs text-slate-500">Create login credentials for your hostel's warden</p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-xs text-red-800">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateWarden} className="mt-5 space-y-4">
              <div>
                <label className="label" htmlFor="w-name">Warden Full Name *</label>
                <input
                  id="w-name"
                  type="text"
                  className="input"
                  placeholder="e.g. Ramesh Patil"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  disabled={modalSubmitting}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="w-email">Email Address (Login Username) *</label>
                <input
                  id="w-email"
                  type="email"
                  className="input"
                  placeholder="warden@yourhostel.com"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  disabled={modalSubmitting}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="w-phone">Mobile / Contact Number *</label>
                <input
                  id="w-phone"
                  type="tel"
                  className="input"
                  placeholder="+91 98765 43210"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  disabled={modalSubmitting}
                  required
                />
              </div>

              <div>
                <label className="label" htmlFor="w-password">Initial Password *</label>
                <input
                  id="w-password"
                  type="password"
                  className="input"
                  placeholder="••••••••"
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  disabled={modalSubmitting}
                  required
                />
              </div>

              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 leading-relaxed">
                The warden will have dashboard access to view and manage room status, inspect allocations, and assist hostel residents.
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={modalSubmitting}
                  onClick={() => setShowModal(false)}
                  className="btn-secondary px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSubmitting}
                  className="btn-primary px-5 py-2 text-sm"
                >
                  {modalSubmitting ? 'Creating...' : 'Appoint Warden'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingWarden && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertTriangle size={24} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Remove Warden</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to remove warden <strong>{deletingWarden.name}</strong> ({deletingWarden.email}) from your hostel?
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Their warden access credentials will be permanently deactivated.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={() => setDeletingWarden(null)}
                className="btn-secondary px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteSubmitting}
                onClick={() => void handleDeleteWarden()}
                className="btn-primary bg-red-600 hover:bg-red-700 px-4 py-2 text-sm"
              >
                {deleteSubmitting ? 'Removing...' : 'Confirm Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
