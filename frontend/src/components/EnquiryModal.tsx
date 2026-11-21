import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, CheckCircle2, AlertCircle, Building2, Calendar, Users, MessageSquare, Send, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import enquiryService from '../services/enquiryService';
import type { Enquiry } from '../types';
import CustomSelect from './CustomSelect';

export interface RoomEnquiryTarget {
  id: number;
  roomNumber: string;
  floor?: number;
  capacity: number;
  availableBeds: number;
  occupancyType?: string;
  rentAmount?: number;
  depositAmount?: number;
  depositBasis?: string;
  hostelId: number;
  hostelName: string;
  hostelAddress?: string;
  imageUrl?: string;
  amenities?: string;
  description?: string;
}

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  room: RoomEnquiryTarget | null;
  onSuccess?: (enquiry: Enquiry) => void;
}

export default function EnquiryModal({ isOpen, onClose, room, onSuccess }: EnquiryModalProps) {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [requestedBeds, setRequestedBeds] = useState(1);
  const [preferredMoveInDate, setPreferredMoveInDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdEnquiry, setCreatedEnquiry] = useState<Enquiry | null>(null);

  if (!isOpen || !room) return null;

  // 1. If not authenticated, prompt redirect
  if (!isAuthenticated || !user) {
    const handleRedirectLogin = () => {
      onClose();
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-100 text-primary-700 mb-4">
            <Building2 size={24} />
          </div>
          <h3 className="text-xl font-bold text-slate-900">Sign in to Enquire</h3>
          <p className="mt-2 text-sm text-slate-600">
            Please sign in with your student account to submit an accommodation enquiry for Room {room.roomNumber} at {room.hostelName}.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleRedirectLogin}
              className="btn-primary w-full py-2.5 font-semibold shadow-md"
            >
              Sign In to Continue &rarr;
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary w-full py-2 text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const maxBeds = Math.max(1, room.availableBeds || 1);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (requestedBeds > maxBeds) {
      setError(`Only ${maxBeds} bed(s) available in this room.`);
      return;
    }

    setSubmitting(true);
    try {
      const created = await enquiryService.createEnquiry({
        roomId: room.id,
        requestedBeds,
        preferredMoveInDate,
        message: message.trim() || undefined,
      });

      setCreatedEnquiry(created);
      onSuccess?.(created);
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Could not submit enquiry. Please verify details and try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoToMyEnquiries = () => {
    onClose();
    navigate('/student/enquiries');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl my-8 transition-all">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-700">Student Accommodation</span>
            <h2 className="text-xl font-bold text-slate-900">
              {createdEnquiry ? 'Enquiry Submitted!' : `Enquire for Room ${room.roomNumber}`}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        {/* Success View */}
        {createdEnquiry ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={32} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">Your Enquiry has been Sent!</h3>
              <p className="mt-1 text-xs text-slate-500">
                Reference ID: <span className="font-mono font-bold text-slate-800">{createdEnquiry.referenceNumber}</span>
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-left text-xs text-slate-700 space-y-2">
              <p>
                <strong>Property:</strong> {createdEnquiry.hostelName} (Room {createdEnquiry.roomNumber})
              </p>
              <p>
                <strong>Requested Capacity:</strong> {createdEnquiry.requestedBeds} bed(s) · Preferred Move-in: {createdEnquiry.preferredMoveInDate}
              </p>
              <p>
                <strong>Listed Rent:</strong> ₹{(createdEnquiry.listedRentAmount ?? 0).toLocaleString()}/month · Security Deposit: ₹{(createdEnquiry.listedDepositAmount ?? 0).toLocaleString()}
              </p>
              <p className="text-emerald-800 font-medium pt-1">
                The property owner has received your request and will review terms or respond in the discussion thread.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-3">
              <button
                type="button"
                onClick={handleGoToMyEnquiries}
                className="btn-primary flex-1 py-2.5 text-sm font-semibold shadow-md flex items-center justify-center gap-2"
              >
                <MessageSquare size={16} /> Open in &ldquo;My Enquiries&rdquo;
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary px-5 py-2.5 text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Form View */
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {/* Property Summary Card with Dynamic Room Photo, Amenities, and Details */}
            <div className="rounded-xl border border-secondary-200 bg-secondary-50/60 overflow-hidden">
              {room.imageUrl && (
                <div className="relative aspect-[21/9] w-full bg-slate-100 overflow-hidden border-b border-secondary-200/80">
                  <img
                    src={room.imageUrl}
                    alt={`Room ${room.roomNumber} photo`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm">
                    Room {room.roomNumber} &bull; Floor {room.floor ?? 1}
                  </div>
                  <div className="absolute bottom-2.5 right-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                    {room.availableBeds} bed(s) available
                  </div>
                </div>
              )}

              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{room.hostelName}</h4>
                    <p className="text-xs text-slate-600 mt-0.5">{room.hostelAddress || 'Address on file'}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-700">
                      <span className="rounded bg-white px-2 py-0.5 border border-slate-200">
                        Room {room.roomNumber} (Floor {room.floor ?? 1})
                      </span>
                      <span className="rounded bg-white px-2 py-0.5 border border-slate-200">
                        {room.occupancyType ? `${room.occupancyType} Sharing` : `${room.capacity} Beds`}
                      </span>
                      <span className="rounded bg-emerald-50 px-2 py-0.5 border border-emerald-200 text-emerald-800">
                        {room.availableBeds} bed(s) available
                      </span>
                    </div>
                  </div>

                  {room.rentAmount && room.rentAmount > 0 && (
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold text-slate-900">
                        ₹{room.rentAmount.toLocaleString()} <span className="text-[10px] text-slate-500 font-normal">/mo</span>
                      </div>
                      {room.depositAmount && room.depositAmount > 0 && (
                        <div className="text-[11px] text-slate-500">
                          Dep: ₹{room.depositAmount.toLocaleString()} ({room.depositBasis ?? 'PER_BED'})
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Dynamic Amenities from Room Listing */}
                {room.amenities && (
                  <div className="mt-3 pt-3 border-t border-secondary-200/60">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
                      Included Room Amenities
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {room.amenities.split(',').map((amenity, idx) => {
                        const clean = amenity.trim();
                        if (!clean) return null;
                        return (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 border border-slate-200 shadow-2xs"
                          >
                            <Sparkles size={11} className="text-primary-600" />
                            {clean}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Dynamic Room Description */}
                {room.description && (
                  <div className="mt-2.5 text-xs text-slate-600 italic bg-white/70 p-2.5 rounded-lg border border-slate-200/80">
                    &ldquo;{room.description}&rdquo;
                  </div>
                )}
              </div>
            </div>

            {/* Student Info preview */}
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 font-medium">Applicant:</span>{' '}
                <span className="font-semibold text-slate-800">{user.name}</span>
              </div>
              <div>
                <span className="text-slate-400 font-medium">Email:</span>{' '}
                <span className="font-semibold text-slate-800">{user.email}</span>
              </div>
            </div>

            {/* Inputs: Occupants & Move-in date */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Users size={14} className="text-primary-700" />
                    Number of Occupants (Beds) *
                  </span>
                </label>
                <CustomSelect
                  value={requestedBeds}
                  onChange={(val) => setRequestedBeds(Number(val))}
                  ariaLabel="Number of Occupants"
                  options={Array.from({ length: maxBeds }, (_, i) => i + 1).map((qty) => ({
                    value: qty,
                    label: `${qty} ${qty === 1 ? 'bed (Single applicant)' : `beds (${qty} applicants/group)`}`,
                  }))}
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Capacity requested will be verified with the owner.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Calendar size={14} className="text-primary-700" />
                    Preferred Move-in Date *
                  </span>
                </label>
                <input
                  type="date"
                  required
                  min={todayStr}
                  value={preferredMoveInDate}
                  onChange={(e) => setPreferredMoveInDate(e.target.value)}
                  className="input w-full bg-white text-sm"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Target date you plan to check in.
                </span>
              </div>
            </div>

            {/* Message to Owner */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                <span className="inline-flex items-center gap-1">
                  <MessageSquare size={14} className="text-primary-700" />
                  Message / Special Requests (Optional)
                </span>
              </label>
              <textarea
                rows={3}
                className="input w-full text-sm"
                placeholder="Ask about meal plans, amenities, move-in flexibility, or propose terms..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary px-5 py-2.5 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary px-6 py-2.5 text-sm font-semibold shadow-md flex items-center gap-2"
              >
                {submitting ? (
                  'Submitting...'
                ) : (
                  <>
                    <Send size={15} /> Submit Enquiry
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
