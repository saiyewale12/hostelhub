import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Check,
  Plus,
  CheckCircle2,
  AlertCircle,
  Search,
  Phone,
  Copy,
  Mail,
  LogOut,
  AlertTriangle,
  FileText,
  Camera,
  ExternalLink,
  ShieldCheck,
  Eye,
  X,
} from 'lucide-react';
import apiClient from '../services/apiClient';
import CustomSelect from '../components/CustomSelect';

interface RoomAllocation {
  id: number;
  roomId: number;
  roomNumber: string;
  allocationType: 'WHOLE_ROOM' | 'BED';
  bedNumber?: number | null;
  occupantName: string;
  occupantEmail?: string | null;
  occupantPhone: string;
  userId?: number | null;
  checkInDate: string;
  checkOutDate?: string | null;
  status: 'ACTIVE' | 'CHECKED_OUT' | 'CANCELLED';
  agreedRentAmount: number;
  agreedDepositAmount: number;
  agreedDepositBasis: string;
  currency: string;
  depositPaid: boolean;
  notes?: string | null;
  passportPhotoUrl?: string | null;
  aadharCardUrl?: string | null;
  aadharNumber?: string | null;
  documentsSubmittedAt?: string | null;
  createdAt?: string;
}

export default function OwnerOccupantsPage() {
  const [allocations, setAllocations] = useState<RoomAllocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Filters
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'CHECKED_OUT'>('ALL');
  const [depositFilter, setDepositFilter] = useState<'ALL' | 'PAID' | 'PENDING'>('ALL');

  // Checkout modal
  const [checkingOutAllocation, setCheckingOutAllocation] = useState<RoomAllocation | null>(null);
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);

  // Document inspection modal
  const [inspectingAllocation, setInspectingAllocation] = useState<RoomAllocation | null>(null);

  // Copied phone indicator
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const fetchAllocations = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await apiClient.get<RoomAllocation[]>('/api/allocations');
      setAllocations(data);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to load room occupants.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAllocations();
  }, []);

  const copyPhone = (id: number, phone: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleDeposit = async (allocation: RoomAllocation) => {
    const nextState = !allocation.depositPaid;
    try {
      await apiClient.patch(`/api/allocations/${allocation.id}/deposit`, { paid: nextState });
      setAllocations((prev) =>
        prev.map((a) => (a.id === allocation.id ? { ...a, depositPaid: nextState } : a))
      );
      setNotice(`Updated deposit status for ${allocation.occupantName} to ${nextState ? 'Paid' : 'Pending'}.`);
      setTimeout(() => setNotice(null), 3500);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to update deposit status.');
    }
  };

  const handleConfirmCheckout = async () => {
    if (!checkingOutAllocation) return;
    try {
      setCheckoutSubmitting(true);
      await apiClient.post(`/api/allocations/${checkingOutAllocation.id}/checkout`);
      setNotice(`Successfully checked out ${checkingOutAllocation.occupantName} from Room ${checkingOutAllocation.roomNumber}.`);
      setCheckingOutAllocation(null);
      await fetchAllocations();
      setTimeout(() => setNotice(null), 3500);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to check out occupant.');
    } finally {
      setCheckoutSubmitting(false);
    }
  };

  // Filtered allocations
  const filtered = allocations.filter((a) => {
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.occupantName.toLowerCase().includes(q) ||
      a.occupantPhone.toLowerCase().includes(q) ||
      a.roomNumber.toLowerCase().includes(q) ||
      (a.occupantEmail && a.occupantEmail.toLowerCase().includes(q));

    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    const matchesDeposit =
      depositFilter === 'ALL' ||
      (depositFilter === 'PAID' && a.depositPaid) ||
      (depositFilter === 'PENDING' && !a.depositPaid);

    return matchesQuery && matchesStatus && matchesDeposit;
  });

  const totalOccupants = allocations.length;
  const activeResidents = allocations.filter((a) => a.status === 'ACTIVE').length;
  const checkedOutCount = allocations.filter((a) => a.status === 'CHECKED_OUT').length;
  const pendingDeposits = allocations.filter((a) => a.status === 'ACTIVE' && !a.depositPaid).length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">Property & Tenancy Operations</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Room Occupants & Residents</h1>
          <p className="mt-1 text-sm text-slate-500">
            Dedicated directory of all occupants assigned to your rooms, with room numbers, mobile contact, tenancy status, and rent terms.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/owner/rooms"
            className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 shadow-sm"
          >
            <Plus size={18} strokeWidth={2} />
            Allocate / Manage Rooms
          </Link>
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

      {/* Metrics Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Occupants', val: totalOccupants, color: 'text-slate-900' },
          { label: 'Active Residents', val: activeResidents, color: 'text-emerald-600' },
          { label: 'Checked Out', val: checkedOutCount, color: 'text-slate-600' },
          { label: 'Pending Deposits', val: pendingDeposits, color: pendingDeposits > 0 ? 'text-amber-600' : 'text-slate-500' },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{m.label}</p>
            <p className={`mt-2 text-2xl font-bold ${m.color}`}>{m.val}</p>
          </div>
        ))}
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
            <Search size={16} />
          </span>
          <input
            className="input pl-9 w-full"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, room number, or mobile number..."
            aria-label="Search occupants"
          />
        </div>

        <div className="w-full sm:w-60">
          <CustomSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as any)}
            ariaLabel="Filter by occupancy status"
            options={[
              { value: 'ALL', label: 'All occupancy statuses' },
              { value: 'ACTIVE', label: 'Active residents only' },
              { value: 'CHECKED_OUT', label: 'Checked out only' },
            ]}
          />
        </div>

        <div className="w-full sm:w-56">
          <CustomSelect
            value={depositFilter}
            onChange={(val) => setDepositFilter(val as any)}
            ariaLabel="Filter by deposit status"
            options={[
              { value: 'ALL', label: 'All deposit statuses' },
              { value: 'PAID', label: 'Deposit paid' },
              { value: 'PENDING', label: 'Deposit pending' },
            ]}
          />
        </div>

        {(query || statusFilter !== 'ALL' || depositFilter !== 'ALL') && (
          <button
            type="button"
            className="btn-secondary px-4 py-2 text-sm"
            onClick={() => {
              setQuery('');
              setStatusFilter('ALL');
              setDepositFilter('ALL');
            }}
          >
            Reset
          </button>
        )}
      </div>

      {/* Occupants List / Table */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        {loading ? (
          <div className="py-16 text-center">
            <svg className="mx-auto h-8 w-8 animate-spin text-primary-600" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="mt-3 text-sm text-slate-500">Loading room occupants...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary-100 text-primary-700">
              <Users size={28} strokeWidth={1.8} />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              {allocations.length === 0 ? 'No room occupants assigned yet' : 'No occupants match your search filters'}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {allocations.length === 0
                ? 'Allocate rooms or individual beds to students and residents from the Rooms dashboard.'
                : 'Try clearing the search query or reset the status filters.'}
            </p>
            {allocations.length === 0 && (
              <Link to="/owner/rooms" className="btn-primary mt-5 inline-flex px-5 py-2.5 text-sm">
                Go to Rooms & Allocations
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th scope="col" className="px-6 py-4">Occupant Name</th>
                  <th scope="col" className="px-6 py-4">Room & Slot</th>
                  <th scope="col" className="px-6 py-4">ID Documents</th>
                  <th scope="col" className="px-6 py-4">Mobile & Contact</th>
                  <th scope="col" className="px-6 py-4">Tenancy Period</th>
                  <th scope="col" className="px-6 py-4">Rent & Deposit</th>
                  <th scope="col" className="px-6 py-4">Status</th>
                  <th scope="col" className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-sm">
                {filtered.map((item) => {
                  const isActive = item.status === 'ACTIVE';
                  const initials = item.occupantName
                    ? item.occupantName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                    : 'OC';

                  return (
                    <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                      {/* Occupant Details */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {item.passportPhotoUrl ? (
                            <img
                              src={item.passportPhotoUrl}
                              alt={item.occupantName}
                              className="h-10 w-10 shrink-0 rounded-full object-cover border-2 border-primary-200 shadow-xs cursor-pointer hover:opacity-90"
                              onClick={() => setInspectingAllocation(item)}
                              title="Click to view full ID documents"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-100 font-bold text-primary-700 text-sm">
                              {initials}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-slate-900">{item.occupantName}</div>
                            {item.notes && (
                              <div className="text-xs text-slate-500 truncate max-w-[200px]" title={item.notes}>
                                Note: {item.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Room & Slot */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-bold text-primary-700 border border-primary-200/60">
                            Room {item.roomNumber}
                          </span>
                          <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                            {item.allocationType === 'WHOLE_ROOM' ? 'Whole Room' : `Bed #${item.bedNumber}`}
                          </span>
                        </div>
                      </td>

                      {/* ID Documents */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {item.passportPhotoUrl || item.aadharCardUrl ? (
                          <div className="space-y-1">
                            <button
                              type="button"
                              onClick={() => setInspectingAllocation(item)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-800 hover:bg-primary-100 transition shadow-xs"
                            >
                              <ShieldCheck size={13} className="text-emerald-600 shrink-0" />
                              <span>View Verified ID</span>
                            </button>
                            {item.aadharNumber ? (
                              <div className="font-mono text-[11px] text-slate-600">
                                UID: {item.aadharNumber}
                              </div>
                            ) : item.aadharCardUrl ? (
                              <div className="text-[11px] text-slate-500">
                                Aadhaar on file
                              </div>
                            ) : null}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500 italic">
                            Pending ID
                          </span>
                        )}
                      </td>

                      {/* Mobile & Email */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <Phone size={14} className="text-slate-400 shrink-0" />
                            <a
                              href={`tel:${item.occupantPhone}`}
                              className="font-medium text-slate-900 hover:text-primary-600 hover:underline"
                            >
                              {item.occupantPhone}
                            </a>
                            <button
                              type="button"
                              onClick={() => copyPhone(item.id, item.occupantPhone)}
                              title="Copy mobile number"
                              className="ml-1 text-slate-400 hover:text-slate-600 transition-colors inline-flex items-center"
                              aria-label="Copy mobile number"
                            >
                              {copiedId === item.id ? (
                                <span className="text-[10px] font-semibold text-emerald-600">Copied!</span>
                              ) : (
                                <Copy size={13} />
                              )}
                            </button>
                          </div>
                          {item.occupantEmail && (
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <Mail size={13} className="text-slate-400 shrink-0" />
                              <a href={`mailto:${item.occupantEmail}`} className="hover:underline truncate max-w-[180px]">
                                {item.occupantEmail}
                              </a>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Tenancy Period */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600">
                        <div>
                          <span className="font-semibold text-slate-800">In:</span>{' '}
                          {new Date(item.checkInDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        <div className="mt-0.5">
                          <span className="font-semibold text-slate-800">Out:</span>{' '}
                          {item.checkOutDate ? (
                            new Date(item.checkOutDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                          ) : (
                            <span className="text-emerald-700 font-medium">Ongoing</span>
                          )}
                        </div>
                      </td>

                      {/* Rent & Deposit */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-xs">
                          <span className="font-bold text-slate-900">₹{item.agreedRentAmount?.toLocaleString('en-IN') ?? '0'}</span>
                          <span className="text-slate-500"> /mo</span>
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="text-[11px] text-slate-500">
                            Dep: ₹{item.agreedDepositAmount?.toLocaleString('en-IN') ?? '0'}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleToggleDeposit(item)}
                            title={item.depositPaid ? 'Click to mark pending' : 'Click to mark paid'}
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                              item.depositPaid
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            }`}
                          >
                            {item.depositPaid ? (
                              <span className="inline-flex items-center gap-1">
                                <Check size={11} strokeWidth={2.5} /> Paid
                              </span>
                            ) : (
                              'Pending'
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isActive
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                          {isActive ? 'Active' : 'Checked Out'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-xs">
                        {isActive ? (
                          <button
                            type="button"
                            onClick={() => setCheckingOutAllocation(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                          >
                            <LogOut size={13} />
                            Check Out
                          </button>
                        ) : (
                          <span className="text-slate-400 text-xs italic">Completed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Checkout Confirmation Modal */}
      {checkingOutAllocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
              <AlertTriangle size={24} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Check Out Occupant</h3>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to check out <strong>{checkingOutAllocation.occupantName}</strong> from{' '}
              <strong>Room {checkingOutAllocation.roomNumber}</strong> ({checkingOutAllocation.allocationType === 'WHOLE_ROOM' ? 'Whole Room' : `Bed #${checkingOutAllocation.bedNumber}`})?
            </p>
            <p className="mt-1 text-xs text-slate-500">
              This will free up the occupied bed/room capacity in your inventory and record the checkout date as today.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={checkoutSubmitting}
                onClick={() => setCheckingOutAllocation(null)}
                className="btn-secondary px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={checkoutSubmitting}
                onClick={() => void handleConfirmCheckout()}
                className="btn-primary bg-red-600 hover:bg-red-700 px-4 py-2 text-sm"
              >
                {checkoutSubmitting ? 'Checking out...' : 'Confirm Checkout'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Inspection Modal */}
      {inspectingAllocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary-700">Tenant Verification Records</span>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck size={20} className="text-emerald-600" />
                  {inspectingAllocation.occupantName}&rsquo;s ID Documents
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectingAllocation(null)}
                className="text-slate-400 hover:text-slate-600 rounded-lg p-1 hover:bg-slate-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Resident Summary Strip */}
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-secondary-200 bg-secondary-50/60 p-3.5 text-xs">
              <div>
                <span className="text-slate-500 block">Allocated Room</span>
                <span className="font-bold text-slate-900 block mt-0.5">
                  Room {inspectingAllocation.roomNumber} ({inspectingAllocation.allocationType === 'WHOLE_ROOM' ? 'Whole Room' : `Bed #${inspectingAllocation.bedNumber}`})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Mobile Number</span>
                <span className="font-bold text-slate-900 block mt-0.5">{inspectingAllocation.occupantPhone}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Aadhaar Card UID</span>
                <span className="font-mono font-bold text-slate-900 block mt-0.5">
                  {inspectingAllocation.aadharNumber || 'Not specified'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Check-in Date</span>
                <span className="font-bold text-slate-900 block mt-0.5">
                  {new Date(inspectingAllocation.checkInDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>

            {/* Verification Documents View */}
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {/* Passport Photo */}
              <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 flex flex-col items-center text-center">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Camera size={14} className="text-primary-700" />
                  Passport Size Photograph
                </span>
                {inspectingAllocation.passportPhotoUrl ? (
                  <div className="w-full flex flex-col items-center">
                    <img
                      src={inspectingAllocation.passportPhotoUrl}
                      alt={`${inspectingAllocation.occupantName} passport`}
                      className="h-44 w-44 rounded-xl object-cover border-2 border-primary-200 shadow-sm"
                    />
                    <a
                      href={inspectingAllocation.passportPhotoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary mt-3 inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
                    >
                      <Eye size={12} /> View Full Photo <ExternalLink size={11} />
                    </a>
                  </div>
                ) : (
                  <div className="flex h-44 w-full items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400">
                    No passport photo on file
                  </div>
                )}
              </div>

              {/* Aadhaar Card Document */}
              <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 flex flex-col items-center text-center">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <FileText size={14} className="text-primary-700" />
                  Aadhaar Card Document
                </span>
                {inspectingAllocation.aadharCardUrl ? (
                  <div className="w-full flex flex-col items-center justify-between h-full">
                    {inspectingAllocation.aadharCardUrl.toLowerCase().endsWith('.pdf') ? (
                      <div className="flex h-44 w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4">
                        <FileText size={38} className="text-primary-700" />
                        <span className="mt-2 text-xs font-semibold text-slate-700">Aadhaar Card (PDF Document)</span>
                        <span className="text-[11px] text-slate-400 mt-0.5">Click below to view or print</span>
                      </div>
                    ) : (
                      <img
                        src={inspectingAllocation.aadharCardUrl}
                        alt="Aadhaar Card"
                        className="h-44 w-full rounded-xl object-contain border border-slate-200 bg-white shadow-xs"
                      />
                    )}
                    <a
                      href={inspectingAllocation.aadharCardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary mt-3 inline-flex items-center gap-1 px-4 py-1.5 text-xs font-bold shadow-xs"
                    >
                      <FileText size={13} /> Open Aadhaar Card <ExternalLink size={11} />
                    </a>
                  </div>
                ) : (
                  <div className="flex h-44 w-full items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400">
                    No Aadhaar document on file
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectingAllocation(null)}
                className="btn-secondary px-5 py-2 text-xs font-semibold"
              >
                Close Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
