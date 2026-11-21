import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Building2,
  Calendar,
  Phone,
  Mail,
  Copy,
  ExternalLink,
  ShieldCheck,
  Camera,
  FileText,
  AlertCircle,
  Eye,
  Sparkles,
  MapPin,
  X,
} from 'lucide-react';
import allocationService from '../services/allocationService';
import type { RoomAllocation } from '../types';

export default function StudentAdmissionsPage() {
  const [allocations, setAllocations] = useState<RoomAllocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedPhoneId, setCopiedPhoneId] = useState<number | null>(null);
  const [inspectingDoc, setInspectingDoc] = useState<RoomAllocation | null>(null);

  const fetchAdmissions = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await allocationService.getMyAllocations();
      setAllocations(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not retrieve your admission records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchAdmissions();
  }, []);

  const copyPhone = (id: number, phone: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedPhoneId(id);
    setTimeout(() => setCopiedPhoneId(null), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">Resident Portal</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">My Admissions &amp; Allocated Rooms</h1>
        <p className="mt-2 text-sm text-slate-600">
          Official record of your confirmed hostel accommodations, room allocations, landlord contacts, and verified ID documents.
        </p>
      </div>

      {/* Error state */}
      {error && (
        <div className="mt-6 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => void fetchAdmissions()}
            className="text-xs font-bold text-red-700 underline hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="py-20 text-center">
          <svg className="mx-auto h-8 w-8 animate-spin text-primary-700" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p className="mt-3 text-sm text-slate-500">Loading your admissions and allocated rooms...</p>
        </div>
      ) : allocations.length === 0 ? (
        /* Empty State */
        <div className="mt-8 rounded-2xl border border-dashed border-secondary-300 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary-100 text-primary-800">
            <Home size={32} strokeWidth={1.8} />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">No Confirmed Admissions Yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            When you inquire for a room and accept the owner&rsquo;s proposed rental terms, your official admission and allocated room details will be registered here.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/rooms" className="btn-primary px-5 py-2.5 text-sm font-semibold shadow-sm">
              Explore Available Rooms
            </Link>
            <Link to="/student/enquiries" className="btn-secondary px-5 py-2.5 text-sm font-semibold">
              Check My Enquiries
            </Link>
          </div>
        </div>
      ) : (
        /* List of confirmed admissions */
        <div className="mt-8 space-y-8">
          {allocations.map((alloc) => {
            const isActive = alloc.status === 'ACTIVE';
            return (
              <div
                key={alloc.id}
                className="overflow-hidden rounded-2xl border border-secondary-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Status Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-secondary-100 bg-secondary-50/70 px-6 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-bold ${
                        isActive
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-600 border border-slate-300'
                      }`}
                    >
                      <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                      {isActive ? 'Confirmed & Active Tenancy' : 'Past Tenancy / Checked Out'}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      Admission Ref #{alloc.id}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Calendar size={14} className="text-primary-700" />
                    <span>Check-in: <strong>{new Date(alloc.checkInDate || alloc.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong></span>
                    {alloc.checkOutDate && (
                      <span> · Check-out: <strong>{new Date(alloc.checkOutDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong></span>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  <div className="grid gap-6 lg:grid-cols-3">
                    {/* Left: Hostel & Room Overview */}
                    <div className="lg:col-span-2 space-y-6">
                      <div>
                        <div className="flex items-center gap-2">
                          <Building2 size={20} className="text-primary-700" />
                          <h2 className="text-2xl font-bold text-slate-900">
                            {alloc.hostelName || 'Student Hostel Residence'}
                          </h2>
                        </div>
                        {alloc.hostelAddress && (
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <MapPin size={13} className="text-slate-400 shrink-0" />
                            {alloc.hostelAddress}
                          </p>
                        )}
                      </div>

                      {/* Room & Allocation Metrics */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="rounded-xl border border-secondary-200 bg-secondary-50/40 p-3.5">
                          <span className="text-xs font-medium text-slate-500">Allocated Room</span>
                          <p className="mt-1 text-base font-bold text-primary-900">Room {alloc.roomNumber}</p>
                          {alloc.roomFloor != null && (
                            <span className="text-[11px] text-slate-500">Floor {alloc.roomFloor}</span>
                          )}
                        </div>

                        <div className="rounded-xl border border-secondary-200 bg-secondary-50/40 p-3.5">
                          <span className="text-xs font-medium text-slate-500">Allocation Slot</span>
                          <p className="mt-1 text-base font-bold text-primary-900">
                            {alloc.allocationType === 'WHOLE_ROOM' ? 'Whole Room' : `Bed #${alloc.bedNumber}`}
                          </p>
                          <span className="text-[11px] text-slate-500">{alloc.occupancyType || 'Shared Room'}</span>
                        </div>

                        <div className="rounded-xl border border-secondary-200 bg-secondary-50/40 p-3.5">
                          <span className="text-xs font-medium text-slate-500">Agreed Rent</span>
                          <p className="mt-1 text-base font-bold text-emerald-700">
                            ₹{alloc.agreedRentAmount?.toLocaleString('en-IN')}
                            <span className="text-xs font-normal text-slate-500">/mo</span>
                          </p>
                          <span className="text-[11px] text-slate-500">Monthly</span>
                        </div>

                        <div className="rounded-xl border border-secondary-200 bg-secondary-50/40 p-3.5">
                          <span className="text-xs font-medium text-slate-500">Security Deposit</span>
                          <p className="mt-1 text-base font-bold text-slate-900">
                            ₹{alloc.agreedDepositAmount?.toLocaleString('en-IN')}
                          </p>
                          <span
                            className={`inline-block mt-0.5 rounded px-1.5 py-0.2 text-[10px] font-bold ${
                              alloc.depositPaid
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {alloc.depositPaid ? 'Deposit Paid' : 'Deposit Pending'}
                          </span>
                        </div>
                      </div>

                      {/* Room Amenities & Notes */}
                      {alloc.roomAmenities && (
                        <div>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Room Amenities Included</h4>
                          <div className="flex flex-wrap gap-1.5">
                            {alloc.roomAmenities.split(',').map((amenity, i) => (
                              <span
                                key={i}
                                className="inline-flex items-center gap-1 rounded-lg border border-secondary-200 bg-white px-2.5 py-1 text-xs text-slate-700 shadow-xs"
                              >
                                <Sparkles size={11} className="text-primary-700" />
                                {amenity.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {alloc.notes && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
                          <strong className="text-slate-900">Landlord Notes:</strong> {alloc.notes}
                        </div>
                      )}
                    </div>

                    {/* Right: Owner Contacts & ID Verification Card */}
                    <div className="space-y-4">
                      {/* Property Owner Contacts */}
                      <div className="rounded-2xl border border-secondary-200 bg-secondary-50/50 p-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-primary-700 flex items-center gap-1.5">
                          <Phone size={14} /> Property Owner Contact
                        </h3>
                        <p className="mt-2 text-sm font-bold text-slate-900">
                          {alloc.ownerName || 'Hostel Administrator'}
                        </p>
                        <div className="mt-3 space-y-2 text-xs">
                          {alloc.ownerPhone && (
                            <div className="flex items-center justify-between gap-2">
                              <a
                                href={`tel:${alloc.ownerPhone}`}
                                className="flex items-center gap-1.5 font-semibold text-primary-700 hover:underline"
                              >
                                <Phone size={13} />
                                {alloc.ownerPhone}
                              </a>
                              <button
                                type="button"
                                onClick={() => copyPhone(alloc.id, alloc.ownerPhone!)}
                                className="text-slate-400 hover:text-slate-600 inline-flex items-center text-[11px]"
                                title="Copy phone number"
                              >
                                {copiedPhoneId === alloc.id ? (
                                  <span className="text-emerald-600 font-bold">Copied!</span>
                                ) : (
                                  <Copy size={12} />
                                )}
                              </button>
                            </div>
                          )}

                          {alloc.ownerEmail && (
                            <a
                              href={`mailto:${alloc.ownerEmail}`}
                              className="flex items-center gap-1.5 text-slate-600 hover:underline hover:text-primary-700"
                            >
                              <Mail size={13} />
                              {alloc.ownerEmail}
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Verified ID Documents on Record */}
                      <div className="rounded-2xl border border-secondary-200 bg-white p-4 shadow-xs">
                        <div className="flex items-center justify-between border-b border-secondary-100 pb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                            <ShieldCheck size={14} className="text-emerald-600" />
                            ID Documents on File
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Verified
                          </span>
                        </div>

                        <div className="mt-3 space-y-3">
                          {/* Passport Photo */}
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              {alloc.passportPhotoUrl ? (
                                <img
                                  src={alloc.passportPhotoUrl}
                                  alt="My Passport"
                                  className="h-10 w-10 rounded-lg object-cover border border-secondary-200 shadow-xs"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-lg bg-secondary-100 flex items-center justify-center text-primary-800">
                                  <Camera size={16} />
                                </div>
                              )}
                              <div>
                                <span className="font-semibold text-slate-800 block">Passport Photo</span>
                                <span className="text-[11px] text-slate-400">Photo identification</span>
                              </div>
                            </div>
                            {alloc.passportPhotoUrl && (
                              <a
                                href={alloc.passportPhotoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline"
                              >
                                View <ExternalLink size={10} />
                              </a>
                            )}
                          </div>

                          {/* Aadhaar Card */}
                          <div className="flex items-center justify-between text-xs pt-1 border-t border-secondary-100">
                            <div className="flex items-center gap-2">
                              <div className="h-10 w-10 rounded-lg bg-secondary-100 flex items-center justify-center text-primary-800">
                                <FileText size={16} />
                              </div>
                              <div>
                                <span className="font-semibold text-slate-800 block">Aadhaar Card</span>
                                <span className="font-mono text-[11px] text-slate-600">
                                  {alloc.aadharNumber ? alloc.aadharNumber : 'Document verified'}
                                </span>
                              </div>
                            </div>
                            {alloc.aadharCardUrl && (
                              <a
                                href={alloc.aadharCardUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline"
                              >
                                View <ExternalLink size={10} />
                              </a>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => setInspectingDoc(alloc)}
                            className="btn-secondary w-full py-1.5 text-xs font-semibold text-center mt-2"
                          >
                            Inspect Full Documents
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Document Inspection Modal */}
      {inspectingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary-700">Tenancy Verification Records</span>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck size={20} className="text-emerald-600" />
                  Your Verification Documents on File
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectingDoc(null)}
                className="text-slate-400 hover:text-slate-600 rounded-lg p-1 hover:bg-slate-100 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-secondary-200 bg-secondary-50/50 p-3 text-xs text-slate-700">
              <p>
                <strong>Hostel:</strong> {inspectingDoc.hostelName || 'Hostel Residence'} · <strong>Room:</strong> Room {inspectingDoc.roomNumber} ({inspectingDoc.allocationType === 'WHOLE_ROOM' ? 'Whole Room' : `Bed #${inspectingDoc.bedNumber}`})
              </p>
              {inspectingDoc.aadharNumber && (
                <p className="mt-1 font-mono">
                  <strong>Aadhaar Number:</strong> {inspectingDoc.aadharNumber}
                </p>
              )}
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {/* Passport Photo */}
              <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 flex flex-col items-center text-center">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Camera size={14} className="text-primary-700" />
                  Passport Size Photograph
                </span>
                {inspectingDoc.passportPhotoUrl ? (
                  <div className="w-full flex flex-col items-center">
                    <img
                      src={inspectingDoc.passportPhotoUrl}
                      alt="My Passport"
                      className="h-44 w-44 rounded-xl object-cover border-2 border-primary-200 shadow-sm"
                    />
                    <a
                      href={inspectingDoc.passportPhotoUrl}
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
                {inspectingDoc.aadharCardUrl ? (
                  <div className="w-full flex flex-col items-center justify-between h-full">
                    {inspectingDoc.aadharCardUrl.toLowerCase().endsWith('.pdf') ? (
                      <div className="flex h-44 w-full flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4">
                        <FileText size={38} className="text-primary-700" />
                        <span className="mt-2 text-xs font-semibold text-slate-700">Aadhaar Card (PDF Document)</span>
                        <span className="text-[11px] text-slate-400 mt-0.5">Click below to open in new tab</span>
                      </div>
                    ) : (
                      <img
                        src={inspectingDoc.aadharCardUrl}
                        alt="Aadhaar Card"
                        className="h-44 w-full rounded-xl object-contain border border-slate-200 bg-white shadow-xs"
                      />
                    )}
                    <a
                      href={inspectingDoc.aadharCardUrl}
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
                onClick={() => setInspectingDoc(null)}
                className="btn-secondary px-5 py-2 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
