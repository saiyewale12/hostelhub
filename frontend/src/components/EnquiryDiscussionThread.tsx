import { useState, useRef, useEffect, type FormEvent, type ChangeEvent } from 'react';
import {
  Send,
  RefreshCw,
  CheckCircle2,
  IndianRupee,
  Calendar,
  BedDouble,
  UserCheck,
  Camera,
  FileText,
  Eye,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import enquiryService from '../services/enquiryService';
import type { Enquiry, RentalProposalPayload, EnquiryStatus } from '../types';

interface EnquiryDiscussionThreadProps {
  enquiry: Enquiry;
  onUpdate: (updated: Enquiry) => void;
  isOwnerView: boolean;
  onCloseView?: () => void;
}

export default function EnquiryDiscussionThread({
  enquiry,
  onUpdate,
  isOwnerView,
  onCloseView,
}: EnquiryDiscussionThreadProps) {
  const { user } = useAuth();
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Proposal Form Modal (Owner)
  const [proposalModalOpen, setProposalModalOpen] = useState(false);
  const [propRent, setPropRent] = useState(enquiry.proposedRentAmount ?? enquiry.listedRentAmount ?? 6000);
  const [propDeposit, setPropDeposit] = useState(enquiry.proposedDepositAmount ?? enquiry.listedDepositAmount ?? 10000);
  const [propMoveIn, setPropMoveIn] = useState(enquiry.preferredMoveInDate || new Date().toISOString().split('T')[0]);
  const [propBeds, setPropBeds] = useState(enquiry.requestedBeds || 1);
  const [propTerms, setPropTerms] = useState('Standard hostel rules apply. Electricity & Wi-Fi included.');
  const [propSubmitting, setPropSubmitting] = useState(false);

  // Admission Confirmation Modal (Owner)
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [depositPaid, setDepositPaid] = useState(false);
  const [confirmNotes, setConfirmNotes] = useState('');
  const [confirming, setConfirming] = useState(false);

  // Student Reject Proposal Modal
  const [declinePropModalOpen, setDeclinePropModalOpen] = useState(false);
  const [selectedProposalId, setSelectedProposalId] = useState<number | null>(null);
  const [declineNotes, setDeclineNotes] = useState('');
  const [declining, setDeclining] = useState(false);

  // Student Accept Proposal & ID Verification Modal
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [acceptingProposalId, setAcceptingProposalId] = useState<number | null>(null);
  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [aadharFile, setAadharFile] = useState<File | null>(null);
  const [aadharNumberInput, setAadharNumberInput] = useState(enquiry.aadharNumber || '');
  const [passportPreview, setPassportPreview] = useState<string | null>(enquiry.passportPhotoUrl || null);
  const [aadharPreview, setAadharPreview] = useState<string | null>(enquiry.aadharCardUrl || null);
  const [aadharFileName, setAadharFileName] = useState<string | null>(null);
  const [submittingAcceptance, setSubmittingAcceptance] = useState(false);
  const [docUploadError, setDocUploadError] = useState<string | null>(null);

  // Status Action Modal (Reject / Withdraw / Close)
  const [statusModalType, setStatusModalType] = useState<'REJECT' | 'WITHDRAW' | 'CLOSE' | null>(null);
  const [statusReason, setStatusReason] = useState('');
  const [statusSubmitting, setStatusSubmitting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [enquiry.messages]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setActionError(null);
    try {
      const updated = await enquiryService.getEnquiry(enquiry.id);
      onUpdate(updated);
    } catch (err: any) {
      setActionError('Could not refresh enquiry data.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setSending(true);
    setActionError(null);

    try {
      await enquiryService.sendMessage(enquiry.id, replyText.trim());
      setReplyText('');
      const updated = await enquiryService.getEnquiry(enquiry.id);
      onUpdate(updated);
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  // Owner submits new proposal
  const handleSubmitProposal = async (e: FormEvent) => {
    e.preventDefault();
    setPropSubmitting(true);
    setActionError(null);

    try {
      const payload: RentalProposalPayload = {
        monthlyRent: Number(propRent),
        securityDeposit: Number(propDeposit),
        proposedMoveInDate: propMoveIn,
        requestedBeds: Number(propBeds),
        termsAndConditions: propTerms.trim() || undefined,
      };

      await enquiryService.createProposal(enquiry.id, payload);
      setProposalModalOpen(false);
      const updated = await enquiryService.getEnquiry(enquiry.id);
      onUpdate(updated);
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to submit proposal.');
    } finally {
      setPropSubmitting(false);
    }
  };

  const openAcceptModal = (proposalId: number) => {
    setAcceptingProposalId(proposalId);
    setAadharNumberInput(enquiry.aadharNumber || '');
    setDocUploadError(null);
    setAcceptModalOpen(true);
  };

  const handlePassportChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPassportFile(file);
      setPassportPreview(URL.createObjectURL(file));
      setDocUploadError(null);
    }
  };

  const handleAadharChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAadharFile(file);
      setAadharFileName(file.name);
      if (file.type.startsWith('image/')) {
        setAadharPreview(URL.createObjectURL(file));
      } else {
        setAadharPreview(null);
      }
      setDocUploadError(null);
    }
  };

  const handleAcceptWithDocsSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!acceptingProposalId) return;
    setDocUploadError(null);

    let passportUrl = enquiry.passportPhotoUrl;
    let aadharUrl = enquiry.aadharCardUrl;

    if (!passportUrl && !passportFile) {
      setDocUploadError('Please select a passport-size photograph (JPG, PNG, or WebP).');
      return;
    }
    if (!aadharUrl && !aadharFile) {
      setDocUploadError('Please select your Aadhaar card document (PDF or image).');
      return;
    }

    setSubmittingAcceptance(true);
    try {
      if (passportFile) {
        const pRes = await enquiryService.uploadDocument(passportFile);
        passportUrl = pRes.documentUrl;
      }
      if (aadharFile) {
        const aRes = await enquiryService.uploadDocument(aadharFile);
        aadharUrl = aRes.documentUrl;
      }

      const updated = await enquiryService.respondToProposal(
        enquiry.id,
        acceptingProposalId,
        'ACCEPT',
        undefined,
        {
          passportPhotoUrl: passportUrl,
          aadharCardUrl: aadharUrl,
          aadharNumber: aadharNumberInput.trim() || undefined,
        }
      );

      setAcceptModalOpen(false);
      onUpdate(updated);
    } catch (err: any) {
      setDocUploadError(err.response?.data?.message || 'Failed to submit verification documents and accept terms.');
    } finally {
      setSubmittingAcceptance(false);
    }
  };

  // Student declines proposal with notes
  const handleDeclineProposalSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProposalId) return;
    setDeclining(true);
    setActionError(null);

    try {
      const updated = await enquiryService.respondToProposal(
        enquiry.id,
        selectedProposalId,
        'REJECT',
        declineNotes.trim() || undefined
      );
      setDeclinePropModalOpen(false);
      setSelectedProposalId(null);
      setDeclineNotes('');
      onUpdate(updated);
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to submit response.');
    } finally {
      setDeclining(false);
    }
  };

  // Owner confirms final admission
  const handleConfirmAdmissionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setConfirming(true);
    setActionError(null);

    try {
      const updated = await enquiryService.confirmAdmission(enquiry.id, {
        depositPaid,
        notes: confirmNotes.trim() || undefined,
      });
      setConfirmModalOpen(false);
      onUpdate(updated);
    } catch (err: any) {
      setActionError(
        err.response?.data?.message || 'Failed to finalize admission. Verify current room capacity.'
      );
    } finally {
      setConfirming(false);
    }
  };

  // Status changes: Reject, Withdraw, Close
  const handleStatusSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!statusModalType) return;
    setStatusSubmitting(true);
    setActionError(null);

    try {
      let updated: Enquiry;
      if (statusModalType === 'REJECT') {
        updated = await enquiryService.rejectEnquiry(enquiry.id, statusReason);
      } else if (statusModalType === 'WITHDRAW') {
        updated = await enquiryService.withdrawEnquiry(enquiry.id, statusReason);
      } else {
        updated = await enquiryService.closeEnquiry(enquiry.id, statusReason);
      }
      setStatusModalType(null);
      setStatusReason('');
      onUpdate(updated);
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Status transition failed.');
    } finally {
      setStatusSubmitting(false);
    }
  };

  const isConfirmed =
    enquiry.status === 'ADMISSION_CONFIRMED' || enquiry.status === 'FINALIZED';
  const isAwaitingConfirmation =
    enquiry.status === 'AWAITING_OWNER_CONFIRMATION' || enquiry.status === 'ACCEPTED';
  const isClosed =
    enquiry.status === 'CLOSED' || enquiry.status === 'WITHDRAWN' || enquiry.status === 'REJECTED';

  const pendingProposal = enquiry.proposals?.find((p) => p.status === 'PENDING');

  const getStatusBadge = (status: EnquiryStatus) => {
    switch (status) {
      case 'NEW':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'UNDER_DISCUSSION':
      case 'IN_DISCUSSION':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'TERMS_PROPOSED':
      case 'AWAITING_STUDENT_ACCEPTANCE':
        return 'bg-amber-50 text-amber-800 border-amber-300';
      case 'ACCEPTED':
      case 'AWAITING_OWNER_CONFIRMATION':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold';
      case 'ADMISSION_CONFIRMED':
      case 'FINALIZED':
        return 'bg-emerald-600 text-white border-emerald-700 font-bold';
      case 'REJECTED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'WITHDRAWN':
        return 'bg-slate-100 text-slate-600 border-slate-300';
      case 'CLOSED':
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      {/* Top Banner / Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-sand-50/70 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold text-slate-700 bg-white px-2.5 py-0.5 rounded-md border border-slate-200 shadow-2xs">
              {enquiry.referenceNumber}
            </span>
            <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${getStatusBadge(enquiry.status)}`}>
              {enquiry.status.replace(/_/g, ' ')}
            </span>
            {isConfirmed && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <CheckCircle2 size={13} /> Admission Confirmed
              </span>
            )}
          </div>
          <h3 className="mt-1.5 text-lg font-bold text-slate-900 truncate">
            Room {enquiry.roomNumber} · {enquiry.hostelName}
          </h3>
          <p className="text-xs text-slate-500">
            {isOwnerView ? (
              <>Applicant: <strong className="text-slate-800">{enquiry.studentName}</strong> ({enquiry.studentEmail || 'No email'} · {enquiry.studentPhone || 'No phone'})</>
            ) : (
              <>Hostel: {enquiry.hostelAddress || 'HostelHub Certified Property'}</>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-1 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 px-3 py-1.5 rounded-lg shadow-2xs transition"
            title="Refresh discussion"
          >
            <RefreshCw size={13} className={refreshing ? 'animate-spin text-primary-700' : ''} />
            <span>Refresh</span>
          </button>
          {onCloseView && (
            <button
              type="button"
              onClick={onCloseView}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              &times;
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-2 text-xs text-rose-700 flex items-center justify-between">
          <span>{actionError}</span>
          <button onClick={() => setActionError(null)} className="font-bold ml-2">
            &times;
          </button>
        </div>
      )}

      {/* Overview Terms Strip */}
      <div className="p-4 bg-slate-50 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div>
          <span className="text-slate-500 block">Requested Beds</span>
          <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
            <BedDouble size={14} className="text-primary-700" />
            {enquiry.requestedBeds} bed(s) ({enquiry.occupancyType ?? 'Standard'})
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">Move-in Date</span>
          <span className="font-bold text-slate-900 flex items-center gap-1 mt-0.5">
            <Calendar size={14} className="text-primary-700" />
            {enquiry.preferredMoveInDate}
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">Rent / Deposit</span>
          <span className="font-bold text-slate-900 mt-0.5 block">
            {enquiry.finalAgreedRent ? (
              <span className="text-emerald-700 font-extrabold">₹{enquiry.finalAgreedRent}/mo</span>
            ) : enquiry.proposedRentAmount ? (
              <span className="text-amber-700 font-bold">₹{enquiry.proposedRentAmount}/mo</span>
            ) : (
              <span>₹{enquiry.listedRentAmount}/mo</span>
            )}{' '}
            <span className="text-[10px] text-slate-400 font-normal">
              (Dep: ₹{enquiry.finalAgreedDeposit ?? enquiry.proposedDepositAmount ?? enquiry.listedDepositAmount})
            </span>
          </span>
        </div>
        <div>
          <span className="text-slate-500 block">Room Vacancy</span>
          <span className="font-bold text-slate-900 mt-0.5 block">
            {enquiry.roomAvailableVacancies != null ? (
              <span className={enquiry.roomAvailableVacancies > 0 ? 'text-emerald-700' : 'text-rose-600'}>
                {enquiry.roomAvailableVacancies} vacant of {enquiry.roomCapacity ?? 2}
              </span>
            ) : (
              'Verified'
            )}
          </span>
        </div>
      </div>

      {/* ID Verification Documents Strip (If Submitted by Student) */}
      {(enquiry.passportPhotoUrl || enquiry.aadharCardUrl) && (
        <div className="mx-4 my-3 p-3.5 rounded-xl border border-secondary-300 bg-secondary-50/70 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            {enquiry.passportPhotoUrl ? (
              <img
                src={enquiry.passportPhotoUrl}
                alt="Student Passport"
                className="h-11 w-11 rounded-full object-cover border-2 border-secondary-300 shadow-xs shrink-0"
              />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary-200 text-primary-800 shrink-0">
                <Camera size={18} />
              </div>
            )}
            <div>
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-emerald-600" />
                ID Verification Documents Submitted
              </span>
              <p className="text-[11px] text-slate-600 mt-0.5">
                {enquiry.aadharNumber ? (
                  <span className="font-mono font-semibold text-slate-800">Aadhaar: {enquiry.aadharNumber}</span>
                ) : (
                  'Aadhaar document verified'
                )}
                {enquiry.documentsSubmittedAt && (
                  <span className="text-slate-400">
                    {' '}· Submitted {new Date(enquiry.documentsSubmittedAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {enquiry.passportPhotoUrl && (
              <a
                href={enquiry.passportPhotoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition"
              >
                <Eye size={13} /> View Photo
              </a>
            )}
            {enquiry.aadharCardUrl && (
              <a
                href={enquiry.aadharCardUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-primary-300 bg-primary-50 px-2.5 py-1.5 text-xs font-bold text-primary-800 hover:bg-primary-100 shadow-xs transition"
              >
                <FileText size={13} className="text-primary-700" />
                Inspect Aadhaar <ExternalLink size={11} />
              </a>
            )}
          </div>
        </div>
      )}

      {/* Active Proposal Alert / Action Card */}
      {pendingProposal && (
        <div className="mx-4 my-3 p-4 rounded-xl border border-amber-300 bg-amber-50/70 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/60 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-900">
                Proposal v{pendingProposal.version}
              </span>
              <span className="text-xs text-amber-900 font-semibold">
                Offered by {pendingProposal.proposedByUserName}
              </span>
            </div>
            <span className="text-[11px] text-amber-800">
              Move-in: {pendingProposal.proposedMoveInDate} · {pendingProposal.requestedBeds} bed(s)
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-amber-950">
            <div>
              <span className="text-amber-800/80 block text-[11px]">Proposed Monthly Rent:</span>
              <span className="font-bold text-sm">₹{pendingProposal.monthlyRent.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-amber-800/80 block text-[11px]">Security Deposit:</span>
              <span className="font-bold text-sm">₹{pendingProposal.securityDeposit.toLocaleString()}</span>
            </div>
            {pendingProposal.termsAndConditions && (
              <div className="col-span-2 sm:col-span-1 text-[11px] text-amber-800 italic">
                &ldquo;{pendingProposal.termsAndConditions}&rdquo;
              </div>
            )}
          </div>

          {/* Student Actions for Proposal */}
          {!isOwnerView && !isClosed && (
            <div className="mt-3.5 pt-3 border-t border-amber-200/80 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedProposalId(pendingProposal.id);
                  setDeclinePropModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-lg border border-rose-300 bg-white text-xs font-semibold text-rose-700 hover:bg-rose-50 transition"
              >
                Request Changes / Decline
              </button>
              <button
                type="button"
                onClick={() => openAcceptModal(pendingProposal.id)}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition flex items-center gap-1.5"
              >
                <CheckCircle2 size={14} /> Accept Proposed Terms
              </button>
            </div>
          )}

          {isOwnerView && (
            <div className="mt-2 text-[11px] text-amber-800 font-medium italic">
              Awaiting student review and acceptance of these proposed terms.
            </div>
          )}
        </div>
      )}

      {/* Confirmed Tenancy Banner */}
      {isConfirmed && enquiry.allocationId && (
        <div className="mx-4 my-3 p-3.5 rounded-xl border border-emerald-300 bg-emerald-50 text-xs text-emerald-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
            <div>
              <span className="font-bold">Accommodation Finalized &amp; Room Allocated!</span>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                Allocation Reference #{enquiry.allocationId} · Agreed Rent: ₹{enquiry.finalAgreedRent}/mo · Deposit: ₹{enquiry.finalAgreedDeposit}
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-md">
            Active Tenancy
          </span>
        </div>
      )}

      {/* Owner Action Prompt when Student Accepted */}
      {isOwnerView && isAwaitingConfirmation && !isConfirmed && (
        <div className="mx-4 my-3 p-4 rounded-xl border border-emerald-300 bg-emerald-50/90 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <span className="font-bold text-sm text-emerald-900 flex items-center gap-1.5">
              <CheckCircle2 size={16} className="text-emerald-600" />
              Student Accepted Terms!
            </span>
            <p className="text-xs text-emerald-800 mt-0.5">
              Agreed Rent: ₹{enquiry.finalAgreedRent}/mo · Deposit: ₹{enquiry.finalAgreedDeposit}. Ready to finalize admission and deduct capacity.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmModalOpen(true)}
            className="btn-primary py-2 px-4 text-xs font-bold shadow-md shrink-0 flex items-center gap-1.5"
          >
            <UserCheck size={14} /> Confirm Admission &amp; Allocate
          </button>
        </div>
      )}

      {/* Conversation Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/40 min-h-[220px]">
        {enquiry.messages.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No messages yet. Start the conversation below.
          </div>
        ) : (
          enquiry.messages.map((m) => {
            const isSystem = m.messageType === 'SYSTEM';
            const isProposalMsg = m.messageType === 'PROPOSAL';
            const isMe = user?.id != null && m.senderId === user.id;

            if (isSystem) {
              return (
                <div key={m.id} className="flex justify-center my-2">
                  <span className="text-[11px] text-slate-500 bg-slate-200/70 border border-slate-300/60 rounded-full px-3 py-1 text-center max-w-md shadow-2xs">
                    {m.content}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className="flex items-center gap-1.5 mb-1 text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-700">{m.senderName}</span>
                  <span className="rounded bg-slate-100 px-1 py-0.2 text-[9px] font-bold text-slate-600">
                    {m.senderRole}
                  </span>
                  <span>·</span>
                  <span>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div
                  className={`rounded-2xl px-4 py-2.5 max-w-sm sm:max-w-md text-xs leading-relaxed shadow-2xs ${
                    isMe
                      ? 'bg-primary-600 text-white rounded-br-xs'
                      : isProposalMsg
                      ? 'bg-amber-100 text-amber-950 border border-amber-300 rounded-bl-xs font-medium'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Bottom Action Controls */}
      <div className="p-3 sm:p-4 bg-white border-t border-slate-200 space-y-2.5">
        {/* Reply Box */}
        {!isClosed ? (
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <input
              type="text"
              className="input flex-1 text-xs sm:text-sm py-2.5"
              placeholder={isOwnerView ? 'Reply to student...' : 'Ask the owner a question or propose terms...'}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !replyText.trim()}
              className="btn-primary px-4 py-2.5 text-xs font-semibold shrink-0 flex items-center gap-1.5 shadow-sm"
            >
              {sending ? 'Sending...' : <><Send size={14} /> Send</>}
            </button>
          </form>
        ) : (
          <div className="p-2.5 text-center text-xs text-slate-500 bg-slate-100 rounded-xl border border-slate-200">
            This enquiry is <span className="font-semibold">{enquiry.status}</span>. New messages cannot be sent.
          </div>
        )}

        {/* Toolbar of Secondary Workflow Actions */}
        {!isClosed && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              {isOwnerView && !isConfirmed && (
                <>
                  <button
                    type="button"
                    onClick={() => setProposalModalOpen(true)}
                    className="px-2.5 py-1.5 rounded-lg border border-primary-300 bg-primary-50 text-primary-800 hover:bg-primary-100 font-semibold transition flex items-center gap-1"
                  >
                    <IndianRupee size={13} /> Propose Terms
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setStatusModalType('REJECT');
                      setStatusReason('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold transition"
                  >
                    Decline Enquiry
                  </button>
                </>
              )}

              {!isOwnerView && !isConfirmed && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusModalType('WITHDRAW');
                    setStatusReason('');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 font-semibold transition"
                >
                  Withdraw Enquiry
                </button>
              )}

              {!isConfirmed && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusModalType('CLOSE');
                    setStatusReason('');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 font-medium transition"
                >
                  Close Enquiry
                </button>
              )}
            </div>

            <span className="text-[11px] text-slate-400">
              Updated: {new Date(enquiry.updatedAt || enquiry.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        )}
      </div>

      {/* ─── OWNER PROPOSAL MODAL ─────────────────────────────────────────── */}
      {proposalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary-700">Rent Negotiation</span>
                <h3 className="text-lg font-bold text-slate-900">Propose Rental Terms</h3>
              </div>
              <button
                type="button"
                onClick={() => setProposalModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmitProposal} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Monthly Rent (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={100}
                    className="input w-full text-sm"
                    value={propRent}
                    onChange={(e) => setPropRent(Number(e.target.value))}
                  />
                  <span className="text-[10px] text-slate-400">Listed: ₹{enquiry.listedRentAmount}</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Security Deposit (INR) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={100}
                    className="input w-full text-sm"
                    value={propDeposit}
                    onChange={(e) => setPropDeposit(Number(e.target.value))}
                  />
                  <span className="text-[10px] text-slate-400">Listed: ₹{enquiry.listedDepositAmount}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Requested Beds *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={enquiry.roomCapacity || 4}
                    className="input w-full text-sm"
                    value={propBeds}
                    onChange={(e) => setPropBeds(Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Proposed Move-in Date *
                  </label>
                  <input
                    type="date"
                    required
                    className="input w-full text-sm"
                    value={propMoveIn}
                    onChange={(e) => setPropMoveIn(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Terms &amp; Special Inclusions
                </label>
                <textarea
                  rows={3}
                  className="input w-full text-xs"
                  placeholder="e.g. Rent includes water & electricity; meal plan optional ₹2500/mo..."
                  value={propTerms}
                  onChange={(e) => setPropTerms(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setProposalModalOpen(false)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={propSubmitting}
                  className="btn-primary px-5 py-2 text-xs font-bold shadow-sm"
                >
                  {propSubmitting ? 'Sending Proposal...' : 'Send Proposal to Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── OWNER CONFIRM ADMISSION MODAL ─────────────────────────────────── */}
      {confirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Atomic Room Allocation</span>
                <h3 className="text-lg font-bold text-slate-900">Finalize Student Admission</h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleConfirmAdmissionSubmit} className="mt-4 space-y-4">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-slate-800 space-y-1.5">
                <p>
                  <strong>Student:</strong> {enquiry.studentName} ({enquiry.studentEmail})
                </p>
                <p>
                  <strong>Allocating:</strong> Room {enquiry.roomNumber} ({enquiry.requestedBeds} bed(s)) · Check-in: {enquiry.preferredMoveInDate}
                </p>
                <p>
                  <strong>Confirmed Agreed Rent:</strong> ₹{enquiry.finalAgreedRent}/mo · Deposit: ₹{enquiry.finalAgreedDeposit}
                </p>
                <p className="text-[11px] text-emerald-800 font-semibold pt-1 flex items-center gap-1">
                  <CheckCircle2 size={13} className="text-emerald-700 shrink-0" />
                  Vacancies will be atomically deducted and assigned immediately upon confirmation.
                </p>
              </div>

              {/* Student Submitted Verification Documents for Owner Review */}
              <div className="rounded-xl border border-secondary-300 bg-secondary-50/70 p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-primary-900 flex items-center gap-1.5">
                    <ShieldCheck size={16} className="text-emerald-600" />
                    Student ID Verification Documents
                  </span>
                  {enquiry.aadharNumber && (
                    <span className="font-mono text-[11px] font-semibold text-slate-700 bg-white px-2 py-0.5 rounded border border-secondary-200">
                      Aadhaar: {enquiry.aadharNumber}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  {enquiry.passportPhotoUrl ? (
                    <div className="flex items-center gap-2">
                      <img
                        src={enquiry.passportPhotoUrl}
                        alt="Student Passport"
                        className="h-14 w-14 rounded-lg object-cover border border-secondary-300 shadow-xs"
                      />
                      <a
                        href={enquiry.passportPhotoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-primary-700 hover:underline inline-flex items-center gap-1"
                      >
                        Inspect Photo <ExternalLink size={11} />
                      </a>
                    </div>
                  ) : (
                    <span className="text-amber-700 italic">No photo attached</span>
                  )}

                  {enquiry.aadharCardUrl && (
                    <a
                      href={enquiry.aadharCardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-primary-300 bg-white px-3 py-1.5 text-xs font-bold text-primary-800 hover:bg-primary-50 shadow-xs transition"
                    >
                      <FileText size={14} className="text-primary-700" />
                      Inspect Aadhaar Document <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="depositPaidCheck"
                  checked={depositPaid}
                  onChange={(e) => setDepositPaid(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="depositPaidCheck" className="text-xs font-semibold text-slate-800">
                  Security deposit has been collected / paid upfront
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tenancy Allocation Notes (Optional)
                </label>
                <input
                  type="text"
                  className="input w-full text-xs"
                  placeholder="e.g. Key handed over, ID proof verified..."
                  value={confirmNotes}
                  onChange={(e) => setConfirmNotes(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setConfirmModalOpen(false)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={confirming}
                  className="btn-primary px-5 py-2 text-xs font-bold shadow-sm bg-emerald-600 hover:bg-emerald-700"
                >
                  {confirming ? 'Finalizing Admission...' : 'Confirm & Commit Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── STUDENT DECLINE PROPOSAL MODAL ───────────────────────────────── */}
      {declinePropModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl my-8">
            <h3 className="text-base font-bold text-slate-900">Request Changes to Proposal</h3>
            <p className="text-xs text-slate-500 mt-1">
              Let the owner know what terms you would prefer (e.g. rent adjustment, deposit terms, or check-in date).
            </p>

            <form onSubmit={handleDeclineProposalSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason / Counter-proposal Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  className="input w-full text-xs"
                  placeholder="e.g. Could we do ₹6000/month if I stay for 12 months? Or flexible move-in date..."
                  value={declineNotes}
                  onChange={(e) => setDeclineNotes(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeclinePropModalOpen(false)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={declining}
                  className="btn-primary px-4 py-2 text-xs font-semibold"
                >
                  {declining ? 'Submitting...' : 'Send Changes Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── STUDENT ACCEPT PROPOSAL & ID UPLOAD MODAL ────────────────────── */}
      {acceptModalOpen && pendingProposal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Verification & Acceptance</span>
                <h3 className="text-lg font-bold text-slate-900">Accept Admission & Submit ID Documents</h3>
              </div>
              <button
                type="button"
                onClick={() => setAcceptModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAcceptWithDocsSubmit} className="mt-4 space-y-4">
              <div className="rounded-xl border border-secondary-200 bg-secondary-50/50 p-3 text-xs text-slate-800">
                <p className="font-semibold text-primary-900">
                  Agreed Terms: ₹{pendingProposal.monthlyRent.toLocaleString('en-IN')}/month rent · ₹{pendingProposal.securityDeposit.toLocaleString('en-IN')} security deposit
                </p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Before confirming, please provide 1 passport-size photograph and 1 Aadhaar card document. These will be kept on file with the hostel owner for tenant verification.
                </p>
              </div>

              {docUploadError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  {docUploadError}
                </div>
              )}

              {/* Passport Photo Upload */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  1. Passport Size Photograph * <span className="text-[11px] font-normal text-slate-500">(JPG, PNG, WebP — max 10MB)</span>
                </label>
                <div className="flex items-center gap-3">
                  {passportPreview ? (
                    <img
                      src={passportPreview}
                      alt="Passport preview"
                      className="h-16 w-16 rounded-xl object-cover border-2 border-primary-200 shadow-xs shrink-0"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400">
                      <Camera size={22} />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      id="passportPhotoInput"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePassportChange}
                      className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer"
                    />
                    {enquiry.passportPhotoUrl && !passportFile && (
                      <p className="mt-1 text-[11px] text-emerald-600 font-medium">
                        ✓ Existing photo on file. Choose a new file to replace.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Aadhaar Card Document Upload */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  2. Aadhaar Card Document * <span className="text-[11px] font-normal text-slate-500">(PDF, JPG, PNG — max 10MB)</span>
                </label>
                <div className="flex items-center gap-3">
                  {aadharPreview ? (
                    <img
                      src={aadharPreview}
                      alt="Aadhaar preview"
                      className="h-16 w-16 rounded-xl object-cover border-2 border-primary-200 shadow-xs shrink-0"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-400">
                      <FileText size={22} />
                    </div>
                  )}
                  <div className="flex-1">
                    <input
                      type="file"
                      id="aadharCardInput"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      onChange={handleAadharChange}
                      className="text-xs text-slate-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 cursor-pointer"
                    />
                    {aadharFileName && (
                      <p className="mt-1 text-[11px] text-slate-600 font-mono">
                        Selected: {aadharFileName}
                      </p>
                    )}
                    {enquiry.aadharCardUrl && !aadharFile && (
                      <p className="mt-1 text-[11px] text-emerald-600 font-medium">
                        ✓ Existing Aadhaar on file. Choose a new file to replace.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Aadhaar Number Input */}
              <div>
                <label htmlFor="aadharNumberInput" className="block text-xs font-semibold text-slate-700 mb-1">
                  3. Aadhaar Card Number <span className="text-[11px] font-normal text-slate-500">(12 digits)</span>
                </label>
                <input
                  type="text"
                  id="aadharNumberInput"
                  maxLength={16}
                  placeholder="e.g. 1234 5678 9012"
                  value={aadharNumberInput}
                  onChange={(e) => setAadharNumberInput(e.target.value)}
                  className="input w-full text-sm font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  disabled={submittingAcceptance}
                  onClick={() => setAcceptModalOpen(false)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingAcceptance}
                  className="btn-primary px-5 py-2 text-xs font-bold shadow-sm bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1.5"
                >
                  <CheckCircle2 size={14} />
                  {submittingAcceptance ? 'Uploading & Accepting...' : 'Upload ID & Accept Terms'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── STATUS ACTION MODAL (Reject / Withdraw / Close) ───────────────── */}
      {statusModalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl my-8">
            <h3 className="text-base font-bold text-slate-900">
              {statusModalType === 'REJECT'
                ? 'Decline Enquiry'
                : statusModalType === 'WITHDRAW'
                ? 'Withdraw Your Enquiry'
                : 'Close Enquiry'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {statusModalType === 'REJECT'
                ? 'Decline this enquiry if the applicant does not match your property requirements.'
                : statusModalType === 'WITHDRAW'
                ? 'Are you sure you want to withdraw? You will be able to submit a new enquiry later if needed.'
                : 'Closing this enquiry ends the negotiation thread without an active room allocation.'}
            </p>

            <form onSubmit={handleStatusSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reason (Optional)
                </label>
                <input
                  type="text"
                  className="input w-full text-xs"
                  placeholder="Provide a short note or explanation..."
                  value={statusReason}
                  onChange={(e) => setStatusReason(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setStatusModalType(null)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={statusSubmitting}
                  className={`btn-primary px-4 py-2 text-xs font-semibold ${
                    statusModalType === 'REJECT' ? 'bg-rose-600 hover:bg-rose-700' : ''
                  }`}
                >
                  {statusSubmitting ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
