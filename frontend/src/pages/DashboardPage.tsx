import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import allocationService from '../services/allocationService';
import enquiryService from '../services/enquiryService';
import {
  ownerApplicationService,
  LEGAL_DOC_SUPPORTED_PLACEHOLDER,
  OWNER_CHANGE_FIELD_LABELS,
  validateLegalDocumentFile,
} from '../services/ownerApplicationService';
import type { Room, User, RoomAllocation, Enquiry, OwnerApplication, OwnerApplicationPayload } from '../types';
import {
  Home,
  MessageSquare,
  IndianRupee,
  ShieldCheck,
  Building2,
  Search,
  ArrowRight,
  MapPin,
  Phone,
  Sparkles,
} from 'lucide-react';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const isStudent = user?.role === 'STUDENT' || user?.role === 'USER';
  const isPendingOwner = user?.role === 'PENDING_OWNER';
  const isVerifiedOwner = user?.role === 'OWNER' || user?.role === 'ROOM_OWNER';

  // Owner/Warden state
  const [roomCount, setRoomCount] = useState<number | null>(null);
  const [availableBeds, setAvailableBeds] = useState<number | null>(null);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [ownerApplications, setOwnerApplications] = useState<OwnerApplication[]>([]);
  const [resubmitBusy, setResubmitBusy] = useState(false);
  const [resubmitMessage, setResubmitMessage] = useState('');
  const [resubmitError, setResubmitError] = useState('');
  const [replyText, setReplyText] = useState('');
  const [changeForm, setChangeForm] = useState<OwnerApplicationPayload | null>(null);

  // Student state
  const [studentAllocations, setStudentAllocations] = useState<RoomAllocation[]>([]);
  const [studentEnquiries, setStudentEnquiries] = useState<Enquiry[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const basePath = isVerifiedOwner || isPendingOwner ? '/owner' : user?.role === 'WARDEN' ? '/warden' : '/student';
  const canViewUsers = isVerifiedOwner;
  const canManageRooms = isVerifiedOwner || user?.role === 'WARDEN';

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      setError('');
      try {
        if (isPendingOwner) {
          const apps = await ownerApplicationService.mine();
          if (active) {
            setOwnerApplications(apps);
            const first = apps[0];
            if (first) {
              setChangeForm({
                personalName: first.personalName,
                personalEmail: first.personalEmail,
                personalPhone: first.personalPhone,
                legalName: first.legalName,
                panNumber: first.panNumber,
                businessRegistrationNumber: first.businessRegistrationNumber,
                gstNumber: first.gstNumber,
                propertyName: first.propertyName,
                addressLine: first.addressLine,
                locality: first.locality,
                city: first.city,
                state: first.state,
                pinCode: first.pinCode,
              });
            }
          }
        } else if (isStudent) {
          const [allocRes, enqRes] = await Promise.allSettled([
            allocationService.getMyAllocations(),
            enquiryService.getMyEnquiries(),
          ]);

          if (!active) return;
          if (allocRes.status === 'fulfilled') {
            setStudentAllocations(allocRes.value);
          }
          if (enqRes.status === 'fulfilled') {
            setStudentEnquiries(enqRes.value);
          }
          if (allocRes.status === 'rejected' && enqRes.status === 'rejected') {
            setError('Could not load your student dashboard information.');
          }
        } else {
          const roomRequest = apiClient.get<Room[]>('/api/rooms');
          const userRequest = canViewUsers ? apiClient.get<User[]>('/api/users') : Promise.resolve(null);
          const [roomResult, userResult] = await Promise.allSettled([roomRequest, userRequest]);

          if (!active) return;
          if (roomResult.status === 'fulfilled') {
            setRoomCount(roomResult.value.data.length);
            setAvailableBeds(
              roomResult.value.data.reduce(
                (total, room) => total + Math.max(0, room.capacity - room.occupiedBeds),
                0
              )
            );
          }
          if (userResult.status === 'fulfilled' && userResult.value) {
            setUserCount(userResult.value.data.length);
          }
          if (roomResult.status === 'rejected' && (!canViewUsers || userResult.status === 'rejected')) {
            setError('Workspace data is unavailable. Your account may not have a hostel assignment or access.');
          }
        }
      } catch (err: any) {
        if (active) setError('An unexpected error occurred while loading dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadData();
    return () => {
      active = false;
    };
  }, [isPendingOwner, isStudent, canViewUsers]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <svg className="mx-auto h-8 w-8 animate-spin text-primary-700" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-3 text-sm text-slate-500">Loading your workspace...</p>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // PENDING OWNER VERIFICATION STATUS VIEW
  // ───────────────────────────────────────────────────────────────────────────
  if (isPendingOwner) {
    const latestApp = ownerApplications[0];
    const isApproved = latestApp?.status === 'APPROVED';
    const statusText = latestApp
      ? latestApp.status === 'SUBMITTED' || latestApp.status === 'PENDING' || latestApp.status === 'OWNER_REPLIED' || latestApp.status === 'DRAFT'
        ? 'Pending Verification — Under Super Admin Review'
        : latestApp.status === 'CHANGES_REQUESTED'
          ? 'Changes Requested by Super Admin'
          : latestApp.status === 'APPROVED'
            ? 'Approved — Sign out & sign back in to access your Owner Portal'
            : latestApp.status.replace(/_/g, ' ')
      : 'Application Submitted';

    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="border-b border-secondary-200 pb-5">
          <p className="text-xs font-bold uppercase tracking-wider text-primary-700">Owner Verification Workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Welcome, {user?.name || 'Property Owner'}</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your registration details have been sent to the Super Admin team for verification.
          </p>
        </div>

        <div className="rounded-2xl border border-secondary-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700 shrink-0">
                <Building2 size={22} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Verification Status</p>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  {latestApp?.propertyName || 'Your Hostel Property'}
                </h2>
                <p className={`text-sm font-semibold mt-1 ${isApproved ? 'text-emerald-700' : 'text-primary-700'}`}>
                  {statusText}
                </p>
              </div>
            </div>

            {isApproved && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  window.location.href = '/login';
                }}
                className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold"
              >
                <span>Sign in as Verified Owner</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>

          {latestApp && (
            <div className="grid gap-4 sm:grid-cols-2 rounded-xl bg-sand-50 border border-secondary-200 p-4 text-xs text-slate-700">
              <div>
                <p className="font-bold text-slate-900 mb-1">Submitted Owner &amp; Legal Info</p>
                <p>{latestApp.personalName} · {latestApp.personalPhone}</p>
                <p>Legal Entity: {latestApp.legalName || 'Provided'}</p>
                <p>PAN: {latestApp.panNumber || 'Provided'}</p>
                <p className="mt-1 font-medium text-slate-800">
                  Legal Documents Attached: {latestApp.photos.filter((p) => p.documentType === 'LEGAL_DOCUMENT').length}
                </p>
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-1">Submitted Property Location</p>
                <p>{latestApp.propertyName}</p>
                <p>
                  {[latestApp.addressLine, latestApp.locality, latestApp.city, latestApp.state, latestApp.pinCode]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
            </div>
          )}

          {latestApp?.status === 'CHANGES_REQUESTED' && (() => {
            const requestedFields = latestApp.requestedFields ?? [];
            const requestedTextFields = requestedFields.filter(
              (f): f is keyof OwnerApplicationPayload => f !== 'legalDocuments' && f !== 'roomPhotos'
            );
            const needsLegalDocs = requestedFields.length === 0 || requestedFields.includes('legalDocuments');
            const needsRoomPhotos = requestedFields.includes('roomPhotos');
            const activeForm: OwnerApplicationPayload = changeForm ?? {
              personalName: latestApp.personalName,
              personalEmail: latestApp.personalEmail,
              personalPhone: latestApp.personalPhone,
              legalName: latestApp.legalName,
              panNumber: latestApp.panNumber,
              businessRegistrationNumber: latestApp.businessRegistrationNumber,
              gstNumber: latestApp.gstNumber,
              propertyName: latestApp.propertyName,
              addressLine: latestApp.addressLine,
              locality: latestApp.locality,
              city: latestApp.city,
              state: latestApp.state,
              pinCode: latestApp.pinCode,
            };

            return (
              <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4 space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-900">Action Required from Super Admin</p>
                  {latestApp.history
                    .filter((h) => h.action === 'REQUEST_CHANGES')
                    .slice(-1)
                    .map((h) => (
                      <p key={h.id} className="mt-1 text-sm font-medium text-amber-950">{h.message}</p>
                    ))}
                  {requestedFields.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {requestedFields.map((key) => (
                        <span key={key} className="rounded-full bg-white border border-amber-300 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                          {OWNER_CHANGE_FIELD_LABELS[key] ?? key}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {requestedTextFields.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2 pt-2 border-t border-amber-200/80">
                    {requestedTextFields.map((fieldKey) => (
                      <div key={fieldKey}>
                        <label className="label text-xs" htmlFor={`change-${fieldKey}`}>
                          {OWNER_CHANGE_FIELD_LABELS[fieldKey] ?? fieldKey}
                        </label>
                        <input
                          id={`change-${fieldKey}`}
                          type={fieldKey === 'personalEmail' ? 'email' : fieldKey === 'personalPhone' ? 'tel' : 'text'}
                          maxLength={fieldKey === 'panNumber' ? 10 : fieldKey === 'gstNumber' ? 15 : fieldKey === 'pinCode' ? 6 : undefined}
                          className={`input text-xs ${fieldKey === 'panNumber' || fieldKey === 'gstNumber' ? 'uppercase' : ''}`}
                          value={activeForm[fieldKey] ?? ''}
                          disabled={resubmitBusy}
                          onChange={(e) => {
                            const val = fieldKey === 'panNumber' || fieldKey === 'gstNumber'
                              ? e.target.value.toUpperCase()
                              : e.target.value;
                            setChangeForm({ ...activeForm, [fieldKey]: val });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {needsLegalDocs && (
                  <div className="space-y-2 pt-2 border-t border-amber-200/80">
                    <p className="text-xs font-bold text-slate-900">Upload updated legal documents (PDF or Image, max 5 MB)</p>
                    <p className="text-[11px] text-slate-600">{LEGAL_DOC_SUPPORTED_PLACEHOLDER}</p>
                    <input
                      type="file"
                      accept=".pdf,application/pdf,image/jpeg,image/png,image/webp"
                      disabled={resubmitBusy}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.currentTarget.value = '';
                        if (!file) return;
                        const errMsg = validateLegalDocumentFile(file);
                        if (errMsg) {
                          setResubmitError(errMsg);
                          return;
                        }
                        setResubmitBusy(true);
                        setResubmitError('');
                        setResubmitMessage('');
                        try {
                          const updated = await ownerApplicationService.uploadPhoto(latestApp.id, file, 'LEGAL_DOCUMENT');
                          setOwnerApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
                          setResubmitMessage(`Uploaded "${file.name}". Click "Save & Resubmit" when ready.`);
                        } catch (err: any) {
                          setResubmitError(err.response?.data?.message ?? 'Could not upload document.');
                        } finally {
                          setResubmitBusy(false);
                        }
                      }}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-primary-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-primary-800"
                    />
                  </div>
                )}

                {needsRoomPhotos && (
                  <div className="space-y-2 pt-2 border-t border-amber-200/80">
                    <p className="text-xs font-bold text-slate-900">Upload updated room photos (JPG, PNG, WebP)</p>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={resubmitBusy}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.currentTarget.value = '';
                        if (!file) return;
                        setResubmitBusy(true);
                        setResubmitError('');
                        setResubmitMessage('');
                        try {
                          const updated = await ownerApplicationService.uploadPhoto(latestApp.id, file, 'ROOM_PHOTO');
                          setOwnerApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
                          setResubmitMessage(`Uploaded room photo "${file.name}". Click "Save & Resubmit" when ready.`);
                        } catch (err: any) {
                          setResubmitError(err.response?.data?.message ?? 'Could not upload room photo.');
                        } finally {
                          setResubmitBusy(false);
                        }
                      }}
                      className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-primary-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-primary-800"
                    />
                  </div>
                )}

                {resubmitError && <p className="text-xs font-semibold text-red-700">{resubmitError}</p>}
                {resubmitMessage && <p className="text-xs font-semibold text-emerald-700">{resubmitMessage}</p>}
                <button
                  type="button"
                  disabled={resubmitBusy}
                  onClick={async () => {
                    if (requestedTextFields.includes('panNumber') && !/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/.test(activeForm.panNumber.trim())) {
                      setResubmitError('Enter a valid 10-character PAN number (e.g. ABCDE1234F).');
                      return;
                    }
                    if (requestedTextFields.includes('pinCode') && !/^[1-9][0-9]{5}$/.test(activeForm.pinCode.trim())) {
                      setResubmitError('Enter a valid 6-digit PIN code.');
                      return;
                    }
                    setResubmitBusy(true);
                    setResubmitError('');
                    try {
                      if (requestedTextFields.length > 0) {
                        await ownerApplicationService.save(latestApp.id, activeForm);
                      }
                      const updated = await ownerApplicationService.submit(latestApp.id);
                      setOwnerApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
                      setResubmitMessage('Requested changes submitted to Super Admin for verification!');
                    } catch (err: any) {
                      setResubmitError(err.response?.data?.message ?? 'Could not resubmit application.');
                    } finally {
                      setResubmitBusy(false);
                    }
                  }}
                  className="btn-primary px-4 py-2 text-xs font-bold"
                >
                  {resubmitBusy ? 'Resubmitting…' : 'Save & Resubmit Requested Changes'}
                </button>
              </div>
            );
          })()}

          {latestApp?.status === 'REJECTED' && (
            <div className="rounded-xl border border-red-200 bg-red-50/60 p-4 space-y-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-red-900">Application Rejected</p>
                {latestApp.history
                  .filter((h) => h.action === 'REJECT')
                  .slice(-1)
                  .map((h) => (
                    <p key={h.id} className="mt-1 text-sm text-red-950">{h.message}</p>
                  ))}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a clarification reply for the Super Admin..."
                  className="input flex-1 text-xs"
                  disabled={resubmitBusy}
                />
                <button
                  type="button"
                  disabled={resubmitBusy || !replyText.trim()}
                  onClick={async () => {
                    setResubmitBusy(true);
                    setResubmitError('');
                    try {
                      const updated = await ownerApplicationService.reply(latestApp.id, replyText.trim());
                      setOwnerApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
                      setReplyText('');
                    } catch (err: any) {
                      setResubmitError(err.response?.data?.message ?? 'Could not send reply.');
                    } finally {
                      setResubmitBusy(false);
                    }
                  }}
                  className="btn-primary px-4 py-2 text-xs font-bold shrink-0"
                >
                  Send Reply
                </button>
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600 space-y-1">
            <p className="font-semibold text-slate-800">What happens next?</p>
            <p>
              Once the Super Admin reviews and approves your property, your account role is automatically upgraded to{' '}
              <strong>Owner</strong>. Log back in after approval to unlock Rooms, Enquiries, Occupants, and Wardens.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // STUDENT DASHBOARD VIEW
  // ───────────────────────────────────────────────────────────────────────────
  if (isStudent) {
    const activeAllocation = studentAllocations.find((a) => a.status === 'ACTIVE') || studentAllocations[0];
    const pendingProposalsCount = studentEnquiries.filter(
      (e) => e.status === 'TERMS_PROPOSED' || e.status === 'AWAITING_STUDENT_ACCEPTANCE'
    ).length;
    const hasDocsOnFile =
      activeAllocation?.passportPhotoUrl ||
      studentEnquiries.some((e) => e.passportPhotoUrl);

    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        {/* Student Welcome Header */}
        <div className="border-b border-slate-200 pb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">Student Resident Portal</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            Welcome, {user?.name || 'Student'}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Track your room enquiries, review owner rental offers, manage your confirmed hostel admissions, and view verified ID documents.
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 flex items-center justify-between">
            <span>{error}</span>
            <button className="font-semibold underline text-amber-900" onClick={() => window.location.reload()}>Retry</button>
          </div>
        )}

        {/* Student Metrics Strip */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Active Admission */}
          <Link
            to="/student/admissions"
            className="rounded-2xl border border-secondary-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Allocated Room</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary-100 text-primary-800">
                <Home size={18} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {activeAllocation ? `Room ${activeAllocation.roomNumber}` : 'Not Allocated'}
            </p>
            <p className="mt-1 text-xs text-slate-500 truncate">
              {activeAllocation ? `${activeAllocation.hostelName || 'Hostel'} · ₹${activeAllocation.agreedRentAmount?.toLocaleString('en-IN')}/mo` : 'No active accommodation'}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary-700">
              {activeAllocation ? 'View Allocation Details →' : 'Explore Rooms →'}
            </span>
          </Link>

          {/* Enquiries Count */}
          <Link
            to="/student/enquiries"
            className="rounded-2xl border border-secondary-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">My Enquiries</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary-100 text-primary-800">
                <MessageSquare size={18} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {studentEnquiries.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Active chats &amp; discussions
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary-700">
              Manage Enquiries →
            </span>
          </Link>

          {/* Rental Proposals */}
          <Link
            to="/student/enquiries"
            className={`rounded-2xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${pendingProposalsCount > 0
              ? 'border-amber-300 bg-amber-50/60'
              : 'border-secondary-200 bg-white'
              }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Offers</span>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${pendingProposalsCount > 0 ? 'bg-amber-200 text-amber-900' : 'bg-secondary-100 text-primary-800'}`}>
                <IndianRupee size={18} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {pendingProposalsCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {pendingProposalsCount > 0 ? 'Action required: Review offer!' : 'No pending offers'}
            </p>
            <span className={`mt-3 inline-flex items-center gap-1 text-xs font-bold ${pendingProposalsCount > 0 ? 'text-amber-800' : 'text-primary-700'}`}>
              {pendingProposalsCount > 0 ? 'Review & Accept Offer →' : 'View Offers →'}
            </span>
          </Link>

          {/* ID Documents Status */}
          <Link
            to="/student/admissions"
            className="rounded-2xl border border-secondary-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">ID Verification</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary-100 text-primary-800">
                <ShieldCheck size={18} />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {hasDocsOnFile ? 'On File' : 'Ready'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {hasDocsOnFile ? 'Passport photo & Aadhaar' : 'Submitted on admission'}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary-700">
              Check ID Documents →
            </span>
          </Link>
        </div>

        {/* Active Accommodation Banner (or Explore Banner if not yet staying) */}
        {activeAllocation ? (
          <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-200/70 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-300 px-3 py-0.5 text-xs font-bold text-emerald-800">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  Active Accommodation
                </span>
                <span className="text-xs font-semibold text-emerald-900">
                  Admission Ref #{activeAllocation.id}
                </span>
              </div>
              <Link
                to="/student/admissions"
                className="btn-primary inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold shadow-xs bg-emerald-700 hover:bg-emerald-800"
              >
                View Full Room &amp; Landlord Details <ArrowRight size={13} />
              </Link>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              <div>
                <span className="text-slate-500 block">Hostel Residence</span>
                <strong className="text-sm text-slate-900 block mt-0.5">{activeAllocation.hostelName || 'Hostel'}</strong>
                {activeAllocation.hostelAddress && (
                  <span className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1">
                    <MapPin size={11} className="shrink-0" /> {activeAllocation.hostelAddress}
                  </span>
                )}
              </div>

              <div>
                <span className="text-slate-500 block">Room &amp; Slot</span>
                <strong className="text-sm text-primary-900 block mt-0.5">
                  Room {activeAllocation.roomNumber} ({activeAllocation.allocationType === 'WHOLE_ROOM' ? 'Whole Room' : `Bed #${activeAllocation.bedNumber}`})
                </strong>
                <span className="text-[11px] text-slate-500">Floor {activeAllocation.roomFloor ?? 1} · {activeAllocation.occupancyType || 'Standard'}</span>
              </div>

              <div>
                <span className="text-slate-500 block">Agreed Rent &amp; Deposit</span>
                <strong className="text-sm text-emerald-800 block mt-0.5">
                  ₹{activeAllocation.agreedRentAmount?.toLocaleString('en-IN')}/mo
                </strong>
                <span className="text-[11px] text-slate-500">
                  Deposit: ₹{activeAllocation.agreedDepositAmount?.toLocaleString('en-IN')} ({activeAllocation.depositPaid ? 'Paid' : 'Pending'})
                </span>
              </div>

              <div>
                <span className="text-slate-500 block">Property Landlord</span>
                <strong className="text-sm text-slate-900 block mt-0.5">{activeAllocation.ownerName || 'Hostel Owner'}</strong>
                {activeAllocation.ownerPhone && (
                  <a href={`tel:${activeAllocation.ownerPhone}`} className="text-[11px] text-primary-700 font-semibold hover:underline flex items-center gap-1 mt-0.5">
                    <Phone size={10} /> {activeAllocation.ownerPhone}
                  </a>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-secondary-300 bg-secondary-50/60 p-6 shadow-xs flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary-200 px-2.5 py-0.5 text-xs font-bold text-primary-800">
                <Sparkles size={13} /> Find Your Ideal Living Space
              </span>
              <h3 className="text-lg font-bold text-slate-900">Looking for student accommodation?</h3>
              <p className="text-xs text-slate-600 max-w-xl">
                Browse verified student hostels and rooms with transparent pricing, zero surprise fees, and direct owner discussions. Once your booking is accepted, your allocated room will be displayed here.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link to="/rooms" className="btn-primary px-5 py-2.5 text-xs font-bold shadow-sm">
                Explore Available Rooms
              </Link>
              <Link to="/hostels" className="btn-secondary px-4 py-2.5 text-xs font-semibold">
                Browse Hostels
              </Link>
            </div>
          </div>
        )}

        {/* Quick Actions Grid */}
        <div>
          <h2 className="text-base font-bold text-slate-900 mb-4">Quick Student Actions</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/rooms"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-primary-300 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700 mb-3">
                <Search size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Search Rooms</h3>
              <p className="text-xs text-slate-500 mt-1">
                Filter by price, occupancy type, amenities, and proximity.
              </p>
            </Link>

            <Link
              to="/hostels"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-primary-300 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700 mb-3">
                <Building2 size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Explore Hostels</h3>
              <p className="text-xs text-slate-500 mt-1">
                View verified student hostels, warden contacts, and security policies.
              </p>
            </Link>

            <Link
              to="/student/enquiries"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-primary-300 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700 mb-3">
                <MessageSquare size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-900">My Enquiries</h3>
              <p className="text-xs text-slate-500 mt-1">
                Chat with owners, negotiate rent, and submit ID verification documents.
              </p>
            </Link>

            <Link
              to="/student/admissions"
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-primary-300 hover:shadow-md"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-700 mb-3">
                <Home size={20} />
              </div>
              <h3 className="text-sm font-bold text-slate-900">My Admission &amp; Room</h3>
              <p className="text-xs text-slate-500 mt-1">
                View room slot, landlord contact, deposit status, and ID documents on record.
              </p>
            </Link>
          </div>
        </div>

        {/* Recent Enquiries Preview (if any) */}
        {studentEnquiries.length > 0 && (
          <div className="rounded-2xl border border-secondary-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between border-b border-secondary-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">Recent Enquiry Threads</h2>
              <Link to="/student/enquiries" className="text-xs font-bold text-primary-700 hover:underline">
                View All ({studentEnquiries.length}) →
              </Link>
            </div>
            <div className="mt-4 divide-y divide-slate-100">
              {studentEnquiries.slice(0, 3).map((enq) => (
                <div key={enq.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{enq.hostelName}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        Room {enq.roomNumber}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Move-in: {enq.preferredMoveInDate} · {enq.requestedBeds} bed(s) · Ref: {enq.referenceNumber}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-secondary-100 px-2.5 py-0.5 text-[11px] font-bold text-primary-800">
                      {enq.status.replace(/_/g, ' ')}
                    </span>
                    <Link
                      to="/student/enquiries"
                      className="btn-secondary px-3 py-1 text-xs font-semibold"
                    >
                      Open Chat
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────────────────
  // OWNER / WARDEN DASHBOARD VIEW
  // ───────────────────────────────────────────────────────────────────────────
  const metrics: Array<[string, number | null, string]> = [
    ['Rooms in your workspace', roomCount, canManageRooms ? `${basePath}/rooms` : '/rooms'],
    ['Available beds in your hostel', availableBeds, canManageRooms ? `${basePath}/rooms` : '/rooms'],
    ...(userCount === null ? [] : [['Users in your hostel scope', userCount, `${basePath}/users`] as [string, number | null, string]]),
  ];
  const roleLabel = user?.role === 'WARDEN' ? 'Warden' : 'Owner';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">{roleLabel} Operations Workspace</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Welcome, {user?.name || 'back'}</h1>
        <p className="mt-2 text-sm text-slate-600">
          Manage your rooms, inspect occupants, review incoming tenant enquiries, and configure your property listings.
        </p>
      </div>

      {error && (
        <div role="alert" className="mb-6 rounded-xl border border-amber-300 bg-white p-4 text-sm text-amber-950">
          {error}{' '}
          <button className="font-semibold underline" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(([label, value, to]) => (
          <Link
            key={label}
            to={to}
            className="rounded-2xl border border-secondary-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">{value ?? '—'}</p>
            <span className="mt-4 inline-block text-xs font-bold text-primary-700">
              {canManageRooms ? 'Open rooms & allocations →' : 'View room information →'}
            </span>
          </Link>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-secondary-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">Quick Property Management</h2>
        <p className="mt-1 text-xs leading-5 text-slate-600">
          Access your daily hostel management tools, allocate vacant beds to students, track resident rent deposits, and manage property wardens.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {canManageRooms && (
            <Link className="btn-primary px-4 py-2 text-xs font-bold" to={`${basePath}/rooms`}>
              Manage Rooms &amp; Vacancies
            </Link>
          )}
          <Link className="btn-secondary px-4 py-2 text-xs font-semibold" to={`${basePath}/enquiries`}>
            Tenant Enquiries &amp; Proposals
          </Link>
          <Link className="btn-secondary px-4 py-2 text-xs font-semibold" to={`${basePath}/occupants`}>
            Room Occupants &amp; ID Proofs
          </Link>
          {canViewUsers && (
            <Link className="btn-secondary px-4 py-2 text-xs font-semibold" to={`${basePath}/users`}>
              Hostel Users
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
