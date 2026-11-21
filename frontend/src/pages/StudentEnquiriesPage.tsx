import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Calendar,
  BedDouble,
  RefreshCw,
  Search,
} from 'lucide-react';
import enquiryService from '../services/enquiryService';
import EnquiryDiscussionThread from '../components/EnquiryDiscussionThread';
import CustomSelect from '../components/CustomSelect';
import type { Enquiry, EnquiryStatus } from '../types';

export default function StudentEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<number | null>(null);

  const loadEnquiries = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await enquiryService.getMyEnquiries();
      setEnquiries(data);
      if (data.length > 0 && selectedEnquiryId == null) {
        setSelectedEnquiryId(data[0].id);
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Could not load your enquiries. Please check your connection and sign in again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'My Enquiries | HostelHub';
    void loadEnquiries();
  }, []);

  const filteredEnquiries = useMemo(() => {
    let list = [...enquiries];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (e) =>
          e.referenceNumber.toLowerCase().includes(q) ||
          e.hostelName.toLowerCase().includes(q) ||
          (e.roomNumber && e.roomNumber.toLowerCase().includes(q))
      );
    }

    if (statusFilter !== 'ALL') {
      if (statusFilter === 'ACTIVE') {
        list = list.filter(
          (e) =>
            e.status !== 'ADMISSION_CONFIRMED' &&
            e.status !== 'FINALIZED' &&
            e.status !== 'CLOSED' &&
            e.status !== 'WITHDRAWN' &&
            e.status !== 'REJECTED'
        );
      } else if (statusFilter === 'FINALIZED') {
        list = list.filter(
          (e) => e.status === 'ADMISSION_CONFIRMED' || e.status === 'FINALIZED'
        );
      } else if (statusFilter === 'CLOSED') {
        list = list.filter(
          (e) => e.status === 'CLOSED' || e.status === 'WITHDRAWN' || e.status === 'REJECTED'
        );
      } else {
        list = list.filter((e) => e.status === statusFilter);
      }
    }

    return list;
  }, [enquiries, searchQuery, statusFilter]);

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
  const activeCount = enquiries.filter(
    (e) =>
      e.status !== 'ADMISSION_CONFIRMED' &&
      e.status !== 'FINALIZED' &&
      e.status !== 'CLOSED' &&
      e.status !== 'WITHDRAWN' &&
      e.status !== 'REJECTED'
  ).length;
  const confirmedCount = enquiries.filter(
    (e) => e.status === 'ADMISSION_CONFIRMED' || e.status === 'FINALIZED'
  ).length;

  const getStatusBadge = (status: EnquiryStatus) => {
    switch (status) {
      case 'NEW':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'UNDER_DISCUSSION':
      case 'IN_DISCUSSION':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'TERMS_PROPOSED':
      case 'AWAITING_STUDENT_ACCEPTANCE':
        return 'bg-amber-100 text-amber-800 border-amber-300 font-bold';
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
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">Student Portal</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">My Accommodation Enquiries</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your property enquiries, review custom owner rental proposals, and finalize room admissions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/rooms"
            className="btn-secondary px-4 py-2 text-xs font-semibold shadow-2xs"
          >
            Explore Rooms
          </Link>
          <button
            type="button"
            onClick={() => void loadEnquiries()}
            disabled={loading}
            className="btn-secondary px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 shadow-2xs"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Enquiries</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{totalCount}</p>
        </div>
        <div className="rounded-2xl border border-blue-200/80 bg-blue-50/50 p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Active Discussions</p>
          <p className="mt-2 text-2xl font-extrabold text-blue-700">{activeCount}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">Confirmed Stays</p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-700">{confirmedCount}</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search size={16} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="search"
            placeholder="Search by reference, hostel or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input pl-9 w-full text-xs sm:text-sm"
          />
        </div>

        <div className="w-full sm:w-60">
          <CustomSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(String(val))}
            ariaLabel="Filter enquiries by status"
            options={[
              { value: 'ALL', label: 'All Enquiries' },
              { value: 'ACTIVE', label: 'Active (In Negotiation)' },
              { value: 'FINALIZED', label: 'Finalized (Confirmed Stays)' },
              { value: 'CLOSED', label: 'Closed / Withdrawn / Declined' },
            ]}
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 flex justify-between items-center">
          <span>{error}</span>
          <button onClick={() => void loadEnquiries()} className="font-semibold underline ml-2">
            Retry
          </button>
        </div>
      )}

      {/* Main Two-Column View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List Column */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-semibold text-slate-500 px-1">
            Your Applications ({filteredEnquiries.length})
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-slate-500 bg-white rounded-2xl border border-slate-200">
              Loading your enquiries...
            </div>
          ) : filteredEnquiries.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-slate-500 text-sm space-y-3">
              <MessageSquare size={36} className="mx-auto text-slate-300" />
              <p className="font-medium text-slate-700">
                {enquiries.length === 0
                  ? 'You haven’t submitted any room enquiries yet.'
                  : 'No enquiries match your filter.'}
              </p>
              {enquiries.length === 0 && (
                <Link to="/rooms" className="btn-primary inline-flex px-4 py-2 text-xs font-semibold shadow-xs">
                  Browse Available Rooms &rarr;
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredEnquiries.map((enq) => {
                const isSelected = selectedEnquiryId === enq.id;
                const pendingProposal = enq.proposals?.find((p) => p.status === 'PENDING');
                const isConfirmed =
                  enq.status === 'ADMISSION_CONFIRMED' || enq.status === 'FINALIZED';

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
                          {enq.hostelName}
                        </h4>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${getStatusBadge(enq.status)}`}>
                        {enq.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <BedDouble size={13} className="text-primary-700" />
                        Room {enq.roomNumber} ({enq.requestedBeds} bed{enq.requestedBeds > 1 ? 's' : ''})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={13} className="text-slate-400" />
                        Target: {enq.preferredMoveInDate}
                      </span>
                    </div>

                    <div className="mt-2.5 text-xs text-slate-700 font-semibold flex items-center justify-between border-t border-slate-100 pt-2">
                      <span>
                        ₹{enq.finalAgreedRent ?? enq.proposedRentAmount ?? enq.listedRentAmount}/mo
                        <span className="text-[10px] font-normal text-slate-400 ml-1">
                          (Deposit: ₹{enq.finalAgreedDeposit ?? enq.proposedDepositAmount ?? enq.listedDepositAmount})
                        </span>
                      </span>

                      {isConfirmed ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Confirmed Stay!
                        </span>
                      ) : pendingProposal ? (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300 animate-pulse">
                          Review Terms &rarr;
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
            </div>
          )}
        </div>

        {/* Right Detail & Discussion Column */}
        <div className="lg:col-span-7">
          {selectedEnquiry ? (
            <EnquiryDiscussionThread
              enquiry={selectedEnquiry}
              onUpdate={handleEnquiryUpdated}
              isOwnerView={false}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-16 text-center text-slate-500 shadow-xs">
              <MessageSquare size={36} className="mx-auto mb-3 text-slate-300" />
              <h3 className="font-bold text-slate-800 text-base">Select an Enquiry</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                Select one of your enquiries from the list to view its negotiation details, respond to rental proposals, or chat with the property owner.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
