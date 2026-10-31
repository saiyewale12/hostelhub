import { useCallback, useEffect, useState } from 'react';
import apiClient from '../services/apiClient';
import type { Room } from '../types';

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'PENDING' | 'ALL'>('PENDING');

  // Rejection modal
  const [rejectingRoom, setRejectingRoom] = useState<Room | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadRooms = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const url = filter === 'PENDING' ? '/api/admin/rooms/pending' : '/api/admin/rooms';
      const { data } = await apiClient.get<Room[]>(url);
      setRooms(data);
    } catch {
      setError('Could not load room submissions. Ensure your account has Administrator privileges.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    void loadRooms();
  }, [loadRooms]);

  const handleApprove = async (roomId: number) => {
    if (!window.confirm('Approve this room listing for public publishing by the owner?')) return;
    try {
      await apiClient.post(`/api/admin/rooms/${roomId}/approve`);
      await loadRooms();
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Failed to approve room.');
    }
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingRoom) return;
    setSubmitting(true);
    try {
      await apiClient.post(`/api/admin/rooms/${rejectingRoom.id}/reject`, {
        reason: rejectionReason.trim() || 'Room details do not meet platform listing standards.',
      });
      setRejectingRoom(null);
      setRejectionReason('');
      await loadRooms();
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Failed to reject room.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">Moderation & Compliance</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Room Listing Approvals</h1>
          <p className="mt-1 text-sm text-slate-600">
            Review room submissions from hostel & PG owners before they can be published live.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setFilter('PENDING')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                filter === 'PENDING' ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Pending Submissions
            </button>
            <button
              type="button"
              onClick={() => setFilter('ALL')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                filter === 'ALL' ? 'bg-primary-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Rooms
            </button>
          </div>
          <button
            type="button"
            className="btn-secondary px-3 py-1.5 text-xs"
            onClick={() => void loadRooms()}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-12 text-center text-slate-500">Loading submissions...</p>
      ) : rooms.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-600">
          {filter === 'PENDING'
            ? 'No pending room submissions awaiting review at this time.'
            : 'No rooms found in the system.'}
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room) => {
            const isApproved = room.approvalStatus === 'APPROVED';
            const isSubmitted = room.approvalStatus === 'SUBMITTED';
            const isRejected = room.approvalStatus === 'REJECTED';

            return (
              <div
                key={room.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Hostel #{room.hostelId}
                      </span>
                      <h2 className="text-xl font-bold text-slate-900">Room {room.roomNumber}</h2>
                      <p className="text-xs text-slate-500">Floor {room.floor}</p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        isApproved
                          ? 'bg-emerald-100 text-emerald-800'
                          : isSubmitted
                          ? 'bg-amber-100 text-amber-800'
                          : isRejected
                          ? 'bg-red-100 text-red-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {room.approvalStatus}
                    </span>
                  </div>

                  {room.imageUrl && (
                    <img
                      src={room.imageUrl}
                      alt={`Room ${room.roomNumber}`}
                      className="mt-3 h-36 w-full rounded-xl object-cover"
                    />
                  )}

                  <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Occupancy Type:</span>
                      <span className="font-semibold text-slate-900">{room.occupancyType ?? '2P'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Capacity:</span>
                      <span className="font-semibold text-slate-900">{room.capacity} beds</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Monthly Rent:</span>
                      <span className="font-semibold text-slate-900">₹{(room.rentAmount ?? 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Deposit:</span>
                      <span className="font-semibold text-slate-900">
                        ₹{(room.depositAmount ?? 0).toLocaleString()} ({room.depositBasis ?? 'PER_BED'})
                      </span>
                    </div>
                    {room.amenities && (
                      <div className="pt-1">
                        <span className="text-slate-500">Amenities:</span>
                        <p className="text-slate-800 font-medium">{room.amenities}</p>
                      </div>
                    )}
                    {room.description && (
                      <p className="text-slate-500 line-clamp-2 mt-1 italic">"{room.description}"</p>
                    )}
                    {isRejected && room.rejectionReason && (
                      <div className="mt-2 rounded-lg bg-red-50 p-2 text-red-700 text-[11px]">
                        <strong>Rejection Reason:</strong> {room.rejectionReason}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRejectingRoom(room);
                      setRejectionReason('');
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleApprove(room.id)}
                    className="px-4 py-1.5 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 shadow-sm transition"
                  >
                    Approve Room
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Modal */}
      {rejectingRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-900">
              Reject Room {rejectingRoom.roomNumber}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Please specify the reason for rejection so the owner can correct and resubmit.
            </p>
            <form onSubmit={handleReject} className="mt-4 space-y-4">
              <label className="block text-xs font-semibold text-slate-700">
                Rejection Reason *
                <textarea
                  required
                  rows={3}
                  className="input mt-1 w-full text-sm"
                  placeholder="e.g. Please provide clearer photos and verify bathroom amenities..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                />
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="btn-secondary px-4 py-2 text-xs"
                  onClick={() => setRejectingRoom(null)}
                >
                  Cancel
                </button>
                <button
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 shadow-sm"
                >
                  {submitting ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
