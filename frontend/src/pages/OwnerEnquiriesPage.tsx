import { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Search,
  MessageSquare,
  BedDouble,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import apiClient from '../services/apiClient';
import enquiryService from '../services/enquiryService';
import EnquiryDiscussionThread from '../components/EnquiryDiscussionThread';
import type { Enquiry, Room, EnquiryStatus } from '../types';

export default function OwnerEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [query, setQuery] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState<number | 'ALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'UPDATED' | 'CREATED' | 'MOVE_IN'>('UPDATED');

  // Selected enquiry for detail view
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<number | null>(null);

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [enqRes, roomRes] = await Promise.all([
        enquiryService.getOwnerEnquiries({
          roomId: selectedRoomId === 'ALL' ? undefined : selectedRoomId,
          status: statusFilter === 'ALL' ? undefined : statusFilter,
          search: query.trim() || undefined,
        }),
        apiClient.get<Room[]>('/api/rooms').then((r) => r.data).catch(() => [] as Room[]),
      ]);

      setEnquiries(enqRes);
      setRooms(roomRes);

      // Auto-select first enquiry if none selected and list is not empty
      if (enqRes.length > 0 && selectedEnquiryId == null) {
        setSelectedEnquiryId(enqRes[0].id);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Could not load enquiries. Please check your network and permissions.'
      );
    } finally {
      setLoading(false);
    }
  }, [selectedRoomId, statusFilter, query]);

  useEffect(() => {
    document.title = 'Owner Enquiries | HostelHub';
    void loadData();
  }, [loadData]);

  // Client-side filtering & sorting
  const filteredEnquiries = useMemo(() => {
    let list = [...enquiries];

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (e) =>
          e.referenceNumber.toLowerCase().includes(q) ||
          e.studentName.toLowerCase().includes(q) ||
          (e.studentEmail && e.studentEmail.toLowerCase().includes(q)) ||
          (e.studentPhone && e.studentPhone.toLowerCase().includes(q)) ||
          (e.roomNumber && e.roomNumber.toLowerCase().includes(q))
      );
    }

    if (selectedRoomId !== 'ALL') {
      list = list.filter((e) => e.roomId === selectedRoomId);
    }

    if (statusFilter !== 'ALL') {
      list = list.filter((e) => {
        if (statusFilter === 'IN_DISCUSSION') {
          return e.status === 'UNDER_DISCUSSION' || e.status === 'IN_DISCUSSION';
        }
        if (statusFilter === 'ACCEPTED') {
          return e.status === 'AWAITING_OWNER_CONFIRMATION' || e.status === 'ACCEPTED';
        }
        if (statusFilter === 'FINALIZED') {
          return e.status === 'ADMISSION_CONFIRMED' || e.status === 'FINALIZED';
        }
        return e.status === statusFilter;
      });
    }

    list.sort((a, b) => {
      if (sortBy === 'CREATED') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      if (sortBy === 'MOVE_IN') {
        return new Date(a.preferredMoveInDate).getTime() - new Date(b.preferredMoveInDate).getTime();
      }
      return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
    });

    return list;
  }, [enquiries, query, selectedRoomId, statusFilter, sortBy]);

  // Active enquiry object
  const selectedEnquiry = useMemo(() => {
    if (!selectedEnquiryId) return null;
    return enquiries.find((e) => e.id === selectedEnquiryId) || null;
  }, [enquiries, selectedEnquiryId]);

  const handleEnquiryUpdated = (updated: Enquiry) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === updated.id ? updated : e))
    );
  };

  // Metrics
  const totalCount = enquiries.length;
  const newCount = enquiries.filter((e) => e.status === 'NEW').length;
  const awaitingConfirmCount = enquiries.filter(
    (e) => e.status === 'AWAITING_OWNER_CONFIRMATION' || e.status === 'ACCEPTED'
  ).length;
  const confirmedCount = enquiries.filter(
    (e) => e.status === 'ADMISSION_CONFIRMED' || e.status === 'FINALIZED'
  ).length;

  // Pagination slice
  const totalPages = Math.max(1, Math.ceil(filteredEnquiries.length / pageSize));
  const paginatedList = filteredEnquiries.slice((page - 1) * pageSize, page * pageSize);

  const getStatusBadge = (status: EnquiryStatus) => {
    switch (status) {
      case 'NEW':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'UNDER_DISCUSSION':
      case 'IN_DISCUSSION':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'TERMS_PROPOSED':
      case 'AWAITING_STUDENT_ACCEPTANCE':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'ACCEPTED':
      case 'AWAITING_OWNER_CONFIRMATION':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold';
      case 'ADMISSION_CONFIRMED':
      case 'FINALIZED':
        return 'bg-emerald-600 text-white border-emerald-700 font-bold';
      case 'REJECTED':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'WITHDRAWN':
        return 'bg-slate-200 text-slate-700 border-slate-300';
      case 'CLOSED':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">
            Property Inquiries &amp; Admissions
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Student Enquiries &amp; Admissions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review student room enquiries, negotiate custom rent &amp; deposit terms, and finalize confirmed tenancies.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          disabled={loading}
          className="btn-secondary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Enquiries', val: totalCount, color: 'text-slate-900', bg: 'bg-white' },
          { label: 'New / Awaiting Review', val: newCount, color: 'text-blue-700', bg: 'bg-blue-50/50' },
          { label: 'Ready to Confirm', val: awaitingConfirmCount, color: 'text-emerald-700', bg: 'bg-emerald-50/50' },
          { label: 'Finalized Admissions', val: confirmedCount, color: 'text-primary-700', bg: 'bg-primary-50/40' },
        ].map((m) => (
          <div key={m.label} className={`rounded-2xl border border-slate-200/80 p-5 shadow-xs ${m.bg}`}>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{m.label}</p>
            <p className={`mt-2 text-2xl font-extrabold ${m.color}`}>{m.val}</p>
          </div>
        ))}
      </div>

      {/* Filter / Search Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs space-y-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="search"
              placeholder="Search reference, student, room..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              className="input pl-9 w-full text-xs sm:text-sm"
            />
          </div>

          {/* Filter by Room */}
          <div>
            <select
              value={selectedRoomId}
              onChange={(e) => {
                setSelectedRoomId(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value));
                setPage(1);
              }}
              className="input w-full bg-white text-xs sm:text-sm font-medium"
            >
              <option value="ALL">All Rooms</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Room {r.roomNumber} (Floor {r.floor})
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Status */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="input w-full bg-white text-xs sm:text-sm font-medium"
            >
              <option value="ALL">All Statuses</option>
              <option value="NEW">NEW (Awaiting review)</option>
              <option value="IN_DISCUSSION">IN_DISCUSSION</option>
              <option value="AWAITING_STUDENT_ACCEPTANCE">AWAITING_STUDENT_ACCEPTANCE</option>
              <option value="ACCEPTED">ACCEPTED (Ready to finalize)</option>
              <option value="ADMISSION_CONFIRMED">FINALIZED (Allocated)</option>
              <option value="REJECTED">REJECTED</option>
              <option value="CLOSED">CLOSED</option>
              <option value="WITHDRAWN">WITHDRAWN</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="input w-full bg-white text-xs sm:text-sm font-medium"
            >
              <option value="UPDATED">Sort: Recently Active</option>
              <option value="CREATED">Sort: Submission Date</option>
              <option value="MOVE_IN">Sort: Preferred Move-in</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => void loadData()} className="font-semibold underline ml-2">
            Retry
          </button>
        </div>
      )}

      {/* Main Two-Column Master-Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Enquiries List (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 px-1">
            <span>Enquiries ({filteredEnquiries.length})</span>
            {filteredEnquiries.length > pageSize && (
              <span>
                Page {page} of {totalPages}
              </span>
            )}
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500 bg-white rounded-2xl border border-slate-200">
              Loading enquiries...
            </div>
          ) : paginatedList.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-slate-500 text-sm">
              <MessageSquare size={32} className="mx-auto mb-2 text-slate-300" />
              {enquiries.length === 0
                ? 'No enquiries received for your property yet.'
                : 'No enquiries match your selected filters.'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {paginatedList.map((enq) => {
                const isSelected = selectedEnquiryId === enq.id;
                const hasPendingProposal = enq.proposals?.some((p) => p.status === 'PENDING');
                const isAwaitingOwner =
                  enq.status === 'AWAITING_OWNER_CONFIRMATION' || enq.status === 'ACCEPTED';

                return (
                  <div
                    key={enq.id}
                    onClick={() => setSelectedEnquiryId(enq.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? 'border-primary-600 bg-primary-50/30 ring-2 ring-primary-600/20 shadow-md'
                        : 'border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] font-bold text-slate-700">
                          {enq.referenceNumber}
                        </span>
                        <h4 className="font-bold text-slate-900 text-sm mt-0.5">
                          {enq.studentName}
                        </h4>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadge(enq.status)}`}>
                        {enq.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <BedDouble size={13} className="text-primary-700" />
                        Room {enq.roomNumber} ({enq.requestedBeds} bed{enq.requestedBeds > 1 ? 's' : ''})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={13} className="text-slate-400" />
                        Move-in: {enq.preferredMoveInDate}
                      </span>
                    </div>

                    <div className="mt-2 text-xs text-slate-700 font-semibold flex items-center justify-between border-t border-slate-100 pt-2">
                      <span>
                        ₹{enq.finalAgreedRent ?? enq.proposedRentAmount ?? enq.listedRentAmount}/mo
                        <span className="text-[10px] font-normal text-slate-400 ml-1">
                          (Deposit: ₹{enq.finalAgreedDeposit ?? enq.proposedDepositAmount ?? enq.listedDepositAmount})
                        </span>
                      </span>

                      {isAwaitingOwner ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Ready to Confirm!
                        </span>
                      ) : hasPendingProposal ? (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Proposal Pending
                        </span>
                      ) : null}
                    </div>

                    {enq.lastMessagePreview && (
                      <p className="mt-2 text-[11px] text-slate-500 line-clamp-1 italic bg-slate-50 p-1.5 rounded">
                        &ldquo;{enq.lastMessagePreview}&rdquo;
                      </p>
                    )}
                  </div>
                );
              })}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2 px-1 text-xs">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="btn-secondary px-3 py-1.5 rounded-lg disabled:opacity-50"
                  >
                    &larr; Prev
                  </button>
                  <span className="text-slate-600">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="btn-secondary px-3 py-1.5 rounded-lg disabled:opacity-50"
                  >
                    Next &rarr;
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Active Enquiry Details & Messaging (7 cols on lg) */}
        <div className="lg:col-span-7">
          {selectedEnquiry ? (
            <EnquiryDiscussionThread
              enquiry={selectedEnquiry}
              onUpdate={handleEnquiryUpdated}
              isOwnerView={true}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-16 text-center text-slate-500 shadow-xs">
              <MessageSquare size={36} className="mx-auto mb-3 text-slate-300" />
              <h3 className="font-bold text-slate-800 text-base">Select an Enquiry</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                Choose an enquiry from the list to view its complete accommodation history, proposal negotiations, and live student discussion.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
