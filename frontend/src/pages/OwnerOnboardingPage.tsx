import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ImagePlus, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ownerApplicationService } from '../services/ownerApplicationService';
import type { OwnerApplication, OwnerApplicationPayload } from '../types';

const EMPTY: OwnerApplicationPayload = {
  personalName: '', personalEmail: '', personalPhone: '', legalName: '', panNumber: '', businessRegistrationNumber: '', gstNumber: '',
  propertyName: '', addressLine: '', locality: '', city: '', state: '', pinCode: '',
};
const STEP_TITLES = ['Personal details', 'Legal information', 'Property address', 'Room photos', 'Review & submit'];
const EDITABLE = new Set(['DRAFT', 'CHANGES_REQUESTED']);
const STATUS_LABEL: Record<string, string> = {
  PENDING: 'Pending review',
  SUSPENDED: 'Suspended',
  DRAFT: 'Draft', SUBMITTED: 'Under review', CHANGES_REQUESTED: 'Changes requested', REJECTED: 'Rejected — reply available', OWNER_REPLIED: 'Reply sent — review pending', APPROVED: 'Approved',
};
const payloadFrom = (application: OwnerApplication): OwnerApplicationPayload => ({
  personalName: application.personalName, personalEmail: application.personalEmail, personalPhone: application.personalPhone,
  legalName: application.legalName, panNumber: application.panNumber, businessRegistrationNumber: application.businessRegistrationNumber, gstNumber: application.gstNumber,
  propertyName: application.propertyName, addressLine: application.addressLine, locality: application.locality, city: application.city, state: application.state, pinCode: application.pinCode,
});

export default function OwnerOnboardingPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<OwnerApplication[]>([]);
  const [selected, setSelected] = useState<OwnerApplication | null>(null);
  const [form, setForm] = useState<OwnerApplicationPayload>(EMPTY);
  const [step, setStep] = useState(0);
  const [reply, setReply] = useState('');
  const [photoUrls, setPhotoUrls] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const canEdit = Boolean(selected && EDITABLE.has(selected.status));
  const canManagePhotos = Boolean(selected && (EDITABLE.has(selected.status) || selected.status === 'SUBMITTED'));
  const canStartAnother = !applications.some((app) => !['APPROVED', 'REJECTED'].includes(app.status));

  const refresh = useCallback(async (selectId?: number) => {
    setLoading(true);
    setError('');
    try {
      const result = await ownerApplicationService.mine();
      setApplications(result);
      const choice = result.find((item) => item.id === selectId)
        ?? result.find((item) => EDITABLE.has(item.status))
        ?? result[0]
        ?? null;
      setSelected(choice);
      setForm(choice ? payloadFrom(choice) : EMPTY);
      setStep(0);
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not load your applications. Sign in with an owner account and try again.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  useEffect(() => {
    let active = true;
    const loadPreviews = async () => {
      if (!selected) { setPhotoUrls({}); return; }
      const pairs = await Promise.all(selected.photos.map(async (photo) => [photo.id, await ownerApplicationService.photoUrl(selected.id, photo.id)] as const));
      if (!active) { pairs.forEach(([, url]) => URL.revokeObjectURL(url)); return; }
      setPhotoUrls(Object.fromEntries(pairs));
    };
    void loadPreviews().catch(() => { if (active) setPhotoUrls({}); });
    return () => { active = false; Object.values(photoUrls).forEach(URL.revokeObjectURL); };
    // Photo preview URLs are tied to selected application/photo metadata.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id, selected?.photos.map((photo) => photo.id).join(',')]);

  const change = (key: keyof OwnerApplicationPayload, value: string) => setForm((previous) => ({ ...previous, [key]: value }));
  const save = async () => {
    if (!selected) return null;
    setBusy(true); setError(''); setNotice('');
    try {
      const updated = await ownerApplicationService.save(selected.id, form);
      setSelected(updated);
      setApplications((previous) => previous.map((item) => item.id === updated.id ? updated : item));
      return updated;
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not save this step. Check the highlighted fields and try again.');
      return null;
    } finally { setBusy(false); }
  };

  const createDraft = async () => {
    setBusy(true); setError('');
    try {
      const created = await ownerApplicationService.create();
      setApplications((previous) => [created, ...previous]);
      setSelected(created); setForm(payloadFrom(created)); setStep(0);
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not start an application.');
    } finally { setBusy(false); }
  };

  const nextStep = async () => {
    if (!selected) return;
    const requiredByStep: Array<Array<keyof OwnerApplicationPayload>> = [
      ['personalName', 'personalEmail', 'personalPhone'],
      ['legalName', 'panNumber'],
      ['propertyName', 'addressLine', 'city', 'state', 'pinCode'],
      [],
    ];
    const missing = requiredByStep[step]?.find((field) => !form[field].trim());
    if (missing) { setError('Complete the required fields in this step before continuing.'); return; }
    if (step === 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.personalEmail)) { setError('Enter a valid contact email.'); return; }
    if (step === 0 && !/^[+]?[0-9 -]{10,16}$/.test(form.personalPhone)) { setError('Enter a valid contact phone number.'); return; }
    if (step === 1 && !/^[A-Za-z]{5}[0-9]{4}[A-Za-z]$/.test(form.panNumber)) { setError('Enter a valid PAN number.'); return; }
    if (step === 1 && form.gstNumber && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(form.gstNumber.toUpperCase())) { setError('Enter a valid GSTIN or leave it blank.'); return; }
    if (step === 2 && !/^[1-9][0-9]{5}$/.test(form.pinCode)) { setError('Enter a valid 6-digit PIN code.'); return; }
    if (step === 3 && selected.photos.length === 0) { setError('Upload at least one room photo before continuing.'); return; }
    setError('');
    const saved = await save();
    if (saved) setStep((current) => Math.min(STEP_TITLES.length - 1, current + 1));
  };
  const previousStep = () => setStep((current) => Math.max(0, current - 1));

  const uploadPhotos = async (files: FileList | null) => {
    if (!selected || !files?.length) return;
    setBusy(true); setError(''); setNotice('');
    try {
      let updated = selected;
      for (const file of Array.from(files)) updated = await ownerApplicationService.uploadPhoto(selected.id, file);
      setSelected(updated);
      setApplications((previous) => previous.map((item) => item.id === updated.id ? updated : item));
      setNotice('Room photos uploaded and saved to your application.');
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not upload one or more photos. JPEG, PNG, or WebP up to 10 MB each are supported.');
    } finally { setBusy(false); }
  };

  const removePhoto = async (photoId: number) => {
    if (!selected || !window.confirm('Remove this room photo from the application?')) return;
    setBusy(true); setError('');
    try {
      await ownerApplicationService.deletePhoto(selected.id, photoId);
      const updated = await ownerApplicationService.getMine(selected.id);
      setSelected(updated);
      setApplications((previous) => previous.map((item) => item.id === updated.id ? updated : item));
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not remove this photo.');
    } finally { setBusy(false); }
  };

  const submit = async () => {
    if (!selected) return;
    const saved = await save();
    if (!saved) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const updated = await ownerApplicationService.submit(saved.id);
      setSelected(updated); setApplications((previous) => previous.map((item) => item.id === updated.id ? updated : item));
      setNotice('Application submitted. The super-admin team can now review it.');
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Application could not be submitted. Complete all steps and upload at least one room photo.');
    } finally { setBusy(false); }
  };

  const sendReply = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const updated = await ownerApplicationService.reply(selected.id, reply);
      setSelected(updated); setApplications((previous) => previous.map((item) => item.id === updated.id ? updated : item));
      setReply(''); setNotice('Your response was sent to the super-admin review queue.');
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not send your response.');
    } finally { setBusy(false); }
  };

  const setField = (name: keyof OwnerApplicationPayload, label: string, type = 'text', required = true, hint?: string) => (
    <label key={name} className="block text-sm font-medium text-slate-800">{label}{required && <span className="ml-1 text-red-700" aria-label="required">*</span>}
      <input className="input mt-1" type={type} required={required} value={form[name]} onChange={(event) => change(name, event.target.value)} disabled={!canEdit || busy} />
      {hint && <span className="mt-1 block text-xs font-normal text-slate-600">{hint}</span>}
    </label>
  );

  const stepContent = useMemo(() => {
    if (!selected) return null;
    if (step === 0) return <div className="grid gap-5 sm:grid-cols-2">{setField('personalName', 'Full name')}{setField('personalEmail', 'Contact email', 'email')}{setField('personalPhone', 'Indian mobile number', 'tel', true, 'Include +91 if entering the country code.')}</div>;
    if (step === 1) return <div className="grid gap-5 sm:grid-cols-2">{setField('legalName', 'Legal name / entity name')}{setField('panNumber', 'PAN', 'text', true, 'PAN is sensitive business information; enter only for a real application.')}{setField('businessRegistrationNumber', 'Business registration number', 'text', false)}{setField('gstNumber', 'GSTIN (if registered)', 'text', false)}</div>;
    if (step === 2) return <div className="grid gap-5 sm:grid-cols-2">{setField('propertyName', 'Property / hostel name')}{setField('addressLine', 'Street address')}{setField('locality', 'Locality / area', 'text', false)}{setField('city', 'City')}{setField('state', 'State')}{setField('pinCode', 'PIN code', 'text', true, 'Six digits')}</div>;
    if (step === 3) return <div><p className="mb-4 text-sm leading-6 text-slate-600">Upload room photographs for the application review. Images are private to you and the super-admin reviewer until a public listing image API is introduced.</p>
      {canManagePhotos && <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-sand-50 p-6 text-center hover:border-primary-600"><ImagePlus size={28} className="text-primary-600 mb-1.5" /><span className="font-semibold text-primary-700">Choose room photos</span><span className="mt-1 text-xs text-slate-600">JPEG, PNG or WebP · max 10 MB each · up to 12 photos</span><input className="sr-only" type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => { void uploadPhotos(event.target.files); event.currentTarget.value = ''; }} /></label>}
      {selected.photos.length === 0 ? <p className="mt-5 rounded-lg border border-amber-300 bg-white p-4 text-sm text-amber-950">At least one room photo is recommended for faster verification.</p> : <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">{selected.photos.map((photo) => <figure key={photo.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><img src={photoUrls[photo.id]} alt={photo.originalName} className="aspect-[4/3] w-full object-cover" loading="lazy"/><figcaption className="flex items-center justify-between gap-2 p-2 text-xs"><span className="truncate">{photo.originalName}</span>{canManagePhotos && <button className="font-semibold text-red-700" type="button" disabled={busy} onClick={() => void removePhoto(photo.id)}>Remove</button>}</figcaption></figure>)}</div>}
    </div>;
    return <div className="space-y-5"><div className="rounded-xl bg-sand-50 p-5 text-sm leading-7"><h3 className="font-bold text-slate-900">Check your application</h3><p><strong>Applicant:</strong> {form.personalName} · {form.personalEmail} · {form.personalPhone}</p><p><strong>Legal entity:</strong> {form.legalName} · PAN {form.panNumber}</p><p><strong>Property:</strong> {form.propertyName}</p><p><strong>Address:</strong> {[form.addressLine, form.locality, form.city, form.state, form.pinCode].filter(Boolean).join(', ')}</p><p><strong>Room photos:</strong> {selected.photos.length}</p></div><p className="text-sm text-slate-600">Submitting sends this application to the super-admin queue. They may approve, request changes with a message, or reject it. Rejected applications can receive one owner reply for further review.</p></div>;
  }, [selected, step, form, canEdit, canManagePhotos, busy, photoUrls]);

  if (loading) return <div className="mx-auto max-w-5xl p-8 text-center text-slate-600">Loading owner applications…</div>;

  return <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6 lg:px-8">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-wider text-primary-700">Owner workspace</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Property onboarding</h1><p className="mt-2 text-slate-600">Submit property details for super-admin review and follow the decision history.</p></div>{canStartAnother && <button type="button" disabled={busy} className="btn-primary px-4 py-2.5" onClick={() => void createDraft()}>Start an application</button>}</header>
    {error && <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">{error} <button className="ml-2 font-semibold underline" onClick={() => void refresh(selected?.id)}>Retry</button></div>}
    {notice && <p role="status" className="mt-5 rounded-xl border border-green-300 bg-green-50 p-4 text-sm text-green-900">{notice}</p>}
    {applications.length > 1 && <div className="mt-6 flex flex-wrap gap-2" aria-label="Your applications">{applications.map((application) => <button key={application.id} type="button" onClick={() => { setSelected(application); setForm(payloadFrom(application)); setStep(0); }} className={`rounded-full border px-4 py-2 text-sm font-semibold ${selected?.id === application.id ? 'border-primary-700 bg-primary-700 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>Application #{application.id} · {STATUS_LABEL[application.status]}</button>)}</div>}
    {!selected ? <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><h2 className="text-xl font-bold text-slate-900">No property applications yet</h2><p className="mt-2 text-slate-600">Start the five-step form to submit a property for review.</p></div> : <>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3"><div><span className="text-sm text-slate-600">Application #{selected.id}</span><h2 className="text-xl font-bold text-slate-900">{selected.propertyName || 'New property application'}</h2></div><span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm font-semibold text-slate-800">{STATUS_LABEL[selected.status]}</span></div>
      {selected.status === 'SUBMITTED' && (
        <div role="status" className="mt-4 rounded-xl border border-primary-200 bg-primary-50/70 p-4">
          <h3 className="font-bold text-primary-900">Submitted for Admin Verification</h3>
          <p className="mt-1 text-sm text-slate-700">Your onboarding application is now visible on the Super Admin verification page. Once approved, sign in again to access all Owner Portal features (Rooms, Enquiries, Occupants, and Wardens).</p>
        </div>
      )}
      {selected.status === 'APPROVED' && user?.role === 'PENDING_OWNER' && (
        <div role="status" className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-emerald-950">Property approved! Your Owner Portal is ready</h3>
            <p className="mt-1 text-sm text-emerald-800">Sign out and sign back in to refresh your session and access Rooms, Enquiries, Occupants, and Wardens.</p>
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
            className="btn-primary px-4 py-2 text-xs font-bold shrink-0"
          >
            Refresh Session (Sign in)
          </button>
        </div>
      )}
      {selected.status === 'CHANGES_REQUESTED' && <div role="status" className="mt-4 rounded-xl border border-amber-300 bg-white p-4"><h3 className="font-bold text-amber-950">Changes requested by the super-admin</h3>{selected.history.filter((item) => item.action === 'REQUEST_CHANGES').slice(-1).map((item) => <p key={item.id} className="mt-2 text-sm text-slate-700">{item.message}</p>)}<p className="mt-2 text-sm text-slate-600">Update the relevant steps and submit again.</p></div>}
      {selected.status === 'REJECTED' && <form onSubmit={sendReply} className="mt-4 rounded-xl border border-red-200 bg-white p-4"><h3 className="font-bold text-red-900">Application rejected — reply to continue the review</h3>{selected.history.filter((item) => item.action === 'REJECT').slice(-1).map((item) => <p key={item.id} className="mt-2 text-sm text-slate-700">{item.message}</p>)}<label className="label mt-4" htmlFor="owner-reply">Your reply</label><textarea id="owner-reply" className="input min-h-24" required maxLength={2000} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Explain the clarification or correction for the review team."/><button className="btn-primary mt-3 px-4 py-2" disabled={busy}>{busy ? 'Sending…' : 'Send reply to Super Admin'}</button></form>}
      <ol className="mt-6 grid grid-cols-5 gap-2" aria-label="Application steps">{STEP_TITLES.map((title, index) => <li key={title}><button type="button" disabled={!canEdit && selected.status !== 'APPROVED' && selected.status !== 'SUBMITTED'} onClick={() => setStep(index)} className={`h-full w-full rounded-lg border p-2 text-left text-xs sm:p-3 sm:text-sm ${step === index ? 'border-primary-700 bg-primary-700 text-white' : 'border-slate-200 bg-white text-slate-700'}`}><span className="block text-[10px] font-bold uppercase sm:text-xs">Step {index + 1}</span><span className="mt-1 block leading-tight">{title}</span></button></li>)}</ol>
      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7" aria-labelledby="step-title"><h2 id="step-title" className="mb-5 text-xl font-bold text-slate-900">{STEP_TITLES[step]}</h2>{stepContent}
        {canEdit && <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-5">{step > 0 ? <button className="btn-secondary px-5 py-2.5" type="button" onClick={previousStep} disabled={busy}>Back</button> : <span/>}{step < STEP_TITLES.length - 1 ? <button className="btn-primary px-5 py-2.5" type="button" onClick={() => void nextStep()} disabled={busy}>{busy ? 'Saving…' : 'Save and continue'}</button> : <button className="btn-primary px-5 py-2.5" type="button" onClick={() => void submit()} disabled={busy || selected.photos.length === 0}>{busy ? 'Submitting…' : selected.status === 'CHANGES_REQUESTED' ? 'Resubmit for review' : 'Submit application'}</button>}</div>}
      </section>
      {selected.history.length > 0 && <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-bold text-slate-900">Review and response history</h2><ol className="mt-4 space-y-4">{[...selected.history].reverse().map((item) => <li key={item.id} className="border-l-2 border-primary-300 pl-4"><p className="font-semibold text-slate-900">{item.action.replace(/_/g, ' ')} <span className="font-normal text-slate-500">· {item.actorName} ({item.actorRole})</span></p><p className="mt-1 text-sm text-slate-700">{item.message}</p><time className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleString('en-IN')}</time></li>)}</ol></section>}
      </>}
    <p className="mt-6 text-sm text-slate-600"><Link to="/owner" className="inline-flex items-center gap-1.5 font-semibold text-primary-700 hover:underline"><ArrowLeft size={15} /> Back to owner dashboard</Link></p>
  </main>;
}
