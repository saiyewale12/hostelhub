import { useCallback, useEffect, useRef, useState } from 'react';
import { FileText, ExternalLink, AlertCircle } from 'lucide-react';
import {
  ownerApplicationService,
  OWNER_CHANGE_FIELD_GROUPS,
  OWNER_CHANGE_FIELD_LABELS,
} from '../services/ownerApplicationService';
import type { OwnerApplication, OwnerApplicationStatus } from '../types';

const FILTERS: Array<OwnerApplicationStatus | 'ALL'> = ['ALL', 'SUBMITTED', 'OWNER_REPLIED', 'CHANGES_REQUESTED', 'DRAFT', 'APPROVED', 'REJECTED', 'SUSPENDED'];
const LABELS: Record<string, string> = { ALL: 'All', SUBMITTED: 'New submissions', OWNER_REPLIED: 'Owner replies', CHANGES_REQUESTED: 'Changes requested', DRAFT: 'Drafts', APPROVED: 'Approved', REJECTED: 'Rejected', SUSPENDED: 'Suspended' };

export default function SuperAdminOwnerApplicationsPage() {
  const [items, setItems] = useState<OwnerApplication[]>([]);
  const [selected, setSelected] = useState<OwnerApplication | null>(null);
  const [filter, setFilter] = useState<OwnerApplicationStatus | 'ALL'>('SUBMITTED');
  const [message, setMessage] = useState('');
  const [selectedChangeFields, setSelectedChangeFields] = useState<string[]>([]);
  const [photoUrls, setPhotoUrls] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [decisionError, setDecisionError] = useState('');
  const [notice, setNotice] = useState('');
  const noteRef = useRef<HTMLTextAreaElement | null>(null);

  const load = useCallback(async (overrideFilter?: OwnerApplicationStatus | 'ALL') => {
    setLoading(true); setError('');
    try {
      const activeFilter = overrideFilter ?? filter;
      const data = await ownerApplicationService.reviewQueue(activeFilter);
      setItems(data);
      setSelected((current) => data.find((item) => item.id === current?.id) ?? data[0] ?? null);
    } catch (err) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not load the owner request queue.');
    } finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    let active = true;
    const loadPhotos = async () => {
      if (!selected) { setPhotoUrls({}); return; }
      const loaded = await Promise.all(selected.photos.map(async (photo) => [photo.id, await ownerApplicationService.photoUrl(selected.id, photo.id)] as const));
      if (!active) { loaded.forEach(([, url]) => URL.revokeObjectURL(url)); return; }
      setPhotoUrls(Object.fromEntries(loaded));
    };
    void loadPhotos().catch(() => { if (active) setPhotoUrls({}); });
    return () => { active = false; Object.values(photoUrls).forEach(URL.revokeObjectURL); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id, selected?.photos.map((photo) => photo.id).join(',')]);

  useEffect(() => {
    setSelectedChangeFields(selected?.requestedFields ?? []);
    setDecisionError('');
  }, [selected?.id, selected?.requestedFields]);

  const toggleChangeField = (key: string) => {
    setDecisionError('');
    setSelectedChangeFields((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const decide = async (decision: 'APPROVE' | 'REQUEST_CHANGES' | 'REJECT' | 'SUSPEND') => {
    if (!selected) return;
    if (decision === 'REQUEST_CHANGES' && selectedChangeFields.length === 0) {
      setDecisionError('Select at least one field or document below that needs changes.');
      return;
    }
    if (!message.trim()) {
      setDecisionError('Please enter a decision note above before submitting your review.');
      noteRef.current?.focus();
      return;
    }
    setBusy(true); setError(''); setDecisionError(''); setNotice('');
    try {
      const updated = await ownerApplicationService.decide(
        selected.id,
        decision,
        message.trim(),
        decision === 'REQUEST_CHANGES' ? selectedChangeFields : undefined
      );
      setNotice(`Application #${updated.id} marked ${updated.status.toLowerCase().replace(/_/g, ' ')}.`);
      setMessage('');
      setSelectedChangeFields([]);
      const nextFilter = filter === 'ALL' ? 'ALL' : updated.status;
      setFilter(nextFilter);
      await load(nextFilter);
      setSelected(updated);
    } catch (err) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Could not record the review decision.';
      setDecisionError(msg);
      setError(msg);
    } finally { setBusy(false); }
  };

  const displayAddress = selected ? [selected.addressLine, selected.locality, selected.city, selected.state, selected.pinCode].filter(Boolean).join(', ') : '';
  const canReview = selected && ['SUBMITTED', 'PENDING', 'OWNER_REPLIED', 'DRAFT', 'CHANGES_REQUESTED'].includes(selected.status);
  const legalDocs = selected ? selected.photos.filter((p) => p.documentType === 'LEGAL_DOCUMENT') : [];
  const roomPhotos = selected ? selected.photos.filter((p) => p.documentType !== 'LEGAL_DOCUMENT') : [];

  return <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-wider text-primary-700">Super-admin workspace</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Owner onboarding requests</h1><p className="mt-2 text-slate-600">Review owner identity, legal details, property address, room photos, and response history.</p></div><button type="button" className="btn-secondary px-4 py-2" disabled={loading} onClick={() => void load()}>{loading ? 'Loading…' : 'Refresh queue'}</button></header>
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-wider text-primary-700">Super-admin workspace</p><h1 className="mt-1 text-3xl font-bold text-slate-900">Owner onboarding requests</h1><p className="mt-2 text-slate-600">Review owner identity, legal details, verification documents, property address, and response history.</p></div><button type="button" className="btn-secondary px-4 py-2" disabled={loading} onClick={() => void load()}>{loading ? 'Loading…' : 'Refresh queue'}</button></header>
    <div className="mt-5 flex flex-wrap gap-2" aria-label="Filter requests">{FILTERS.map((item) => <button key={item} type="button" onClick={() => setFilter(item)} aria-pressed={filter === item} className={`rounded-full border px-3 py-2 text-sm font-semibold ${filter === item ? 'border-primary-700 bg-primary-700 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>{LABELS[item]}</button>)}</div>
    {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">{error} <button onClick={() => void load()} className="ml-2 font-semibold underline">Retry</button></div>}
    {notice && <p role="status" className="mt-4 rounded-xl border border-green-300 bg-green-50 p-4 text-sm text-green-900">{notice}</p>}
    <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(260px,0.72fr)_minmax(0,1.7fr)]">
      <aside className="space-y-2" aria-label="Owner requests">
        {loading ? <div className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">Loading requests…</div> : items.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 bg-white p-7 text-center text-sm text-slate-600">No applications in this status.</div> : items.map((item) => <button key={item.id} type="button" onClick={() => { setSelected(item); setMessage(''); }} className={`w-full rounded-xl border p-4 text-left ${selected?.id === item.id ? 'border-primary-700 bg-primary-50' : 'border-slate-200 bg-white hover:border-primary-300'}`}><span className="flex items-center justify-between gap-2"><strong className="truncate text-slate-900">{item.propertyName || 'Unnamed property'}</strong><span className="shrink-0 rounded-full bg-sand-100 px-2 py-1 text-[11px] font-semibold">{LABELS[item.status] ?? item.status}</span></span><span className="mt-2 block text-sm text-slate-700">{item.personalName} · {item.city || 'Location incomplete'}</span><span className="mt-1 block text-xs text-slate-500">Updated {new Date(item.updatedAt).toLocaleDateString('en-IN')}</span></button>)}
      </aside>
      {!selected ? <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-600">Select a request to review its details.</section> : <section className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-primary-700">Application #{selected.id}</p><h2 className="mt-1 text-2xl font-bold text-slate-900">{selected.propertyName || 'Property application'}</h2><p className="mt-1 text-sm text-slate-600">Owner account: {selected.ownerEmail} · Status: {LABELS[selected.status] ?? selected.status}</p></div><span className="rounded-full border border-slate-300 bg-sand-50 px-3 py-1 text-sm font-semibold">{selected.status.replace(/_/g, ' ')}</span></div>
        <div className="grid gap-4 sm:grid-cols-2"><article className="rounded-xl bg-sand-50 p-4"><h3 className="font-bold text-slate-900">1 · Personal contact</h3><p className="mt-2 text-sm leading-6 text-slate-700">{selected.personalName}<br/>{selected.personalEmail}<br/>{selected.personalPhone}</p></article><article className="rounded-xl bg-sand-50 p-4"><h3 className="font-bold text-slate-900">2 · Legal information</h3><p className="mt-2 text-sm leading-6 text-slate-700">{selected.legalName}<br/>PAN: {selected.panNumber}<br/>Registration: {selected.businessRegistrationNumber || 'Not provided'}<br/>GSTIN: {selected.gstNumber || 'Not provided'}</p></article><article className="rounded-xl bg-sand-50 p-4 sm:col-span-2"><h3 className="font-bold text-slate-900">3 · Property address</h3><p className="mt-2 text-sm text-slate-700">{displayAddress}</p></article></div>
        <div>
          <h3 className="font-bold text-slate-900">4 · Legal verification documents ({legalDocs.length})</h3>
          {legalDocs.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No legal verification documents uploaded.</p>
          ) : (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {legalDocs.map((doc) => {
                const isPdf = doc.contentType === 'application/pdf' || doc.originalName.toLowerCase().endsWith('.pdf');
                const blobUrl = photoUrls[doc.id];
                return (
                  <div key={doc.id} className="overflow-hidden rounded-xl border border-slate-200 bg-sand-50/50 p-3 flex flex-col justify-between gap-2">
                    {isPdf ? (
                      <div className="flex items-center gap-3 py-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary-50 border border-primary-200 text-primary-700 shrink-0">
                          <FileText size={22} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{doc.originalName}</p>
                          <p className="text-[11px] text-slate-500">PDF Document · {(doc.sizeBytes / (1024 * 1024)).toFixed(2)} MB</p>
                        </div>
                      </div>
                    ) : (
                      <figure>
                        <img className="aspect-[4/3] w-full rounded-lg object-cover bg-white" src={blobUrl} alt={`Legal document: ${doc.originalName}`} loading="lazy" />
                        <figcaption className="mt-2 truncate text-xs font-semibold text-slate-800">
                          {doc.originalName} ({(doc.sizeBytes / (1024 * 1024)).toFixed(2)} MB)
                        </figcaption>
                      </figure>
                    )}
                    {blobUrl && (
                      <a
                        href={blobUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-700 hover:underline"
                      >
                        <ExternalLink size={13} />
                        <span>{isPdf ? 'Open / Download PDF' : 'View Full Image'}</span>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div><h3 className="font-bold text-slate-900">5 · Room photos ({roomPhotos.length})</h3>{roomPhotos.length === 0 ? <p className="mt-2 text-sm text-slate-600">No room photos uploaded.</p> : <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{roomPhotos.map((photo) => <figure key={photo.id} className="overflow-hidden rounded-xl border border-slate-200"><img className="aspect-[4/3] w-full object-cover" src={photoUrls[photo.id]} alt={`${selected.propertyName} room photo: ${photo.originalName}`} loading="lazy"/><figcaption className="truncate p-2 text-xs text-slate-700">{photo.originalName}</figcaption></figure>)}</div>}</div>
        <div><h3 className="font-bold text-slate-900">6 · Request / response history</h3>{selected.history.length === 0 ? <p className="mt-2 text-sm text-slate-600">No review activity recorded.</p> : <ol className="mt-3 space-y-3">{[...selected.history].reverse().map((entry) => <li key={entry.id} className="border-l-2 border-primary-300 pl-3"><p className="text-sm font-semibold text-slate-900">{entry.action.replace(/_/g, ' ')} · {entry.actorName} ({entry.actorRole})</p><p className="mt-1 text-sm text-slate-700">{entry.message}</p><time className="text-xs text-slate-500">{new Date(entry.createdAt).toLocaleString('en-IN')}</time></li>)}</ol>}</div>
        <div><h3 className="font-bold text-slate-900">5 · Request / response history</h3>{selected.history.length === 0 ? <p className="mt-2 text-sm text-slate-600">No review activity recorded.</p> : <ol className="mt-3 space-y-3">{[...selected.history].reverse().map((entry) => <li key={entry.id} className="border-l-2 border-primary-300 pl-3"><p className="text-sm font-semibold text-slate-900">{entry.action.replace(/_/g, ' ')} · {entry.actorName} ({entry.actorRole})</p><p className="mt-1 text-sm text-slate-700">{entry.message}</p><time className="text-xs text-slate-500">{new Date(entry.createdAt).toLocaleString('en-IN')}</time></li>)}</ol>}</div>
        {(canReview || selected?.status === 'APPROVED') && (
          <div className="border-t border-slate-200 pt-5 space-y-4">
            {selected.requestedFields && selected.requestedFields.length > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs">
                <p className="font-bold text-amber-900 mb-1.5">Currently Requested Changes:</p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.requestedFields.map((key) => (
                    <span key={key} className="rounded-full bg-white border border-amber-300 px-2.5 py-0.5 font-semibold text-amber-900">
                      {OWNER_CHANGE_FIELD_LABELS[key] ?? key}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {canReview && (
              <div>
                <p className="label">Fields / Documents Needing Changes <span className="text-xs font-normal text-slate-500">(required when clicking Request changes)</span></p>
                <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-slate-200 bg-sand-50/50 p-3.5">
                  {OWNER_CHANGE_FIELD_GROUPS.map((group) => (
                    <div key={group.group}>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">{group.group}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {group.fields.map((field) => {
                          const checked = selectedChangeFields.includes(field.key);
                          return (
                            <button
                              key={field.key}
                              type="button"
                              disabled={busy}
                              onClick={() => toggleChangeField(field.key)}
                              aria-pressed={checked}
                              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-all ${
                                checked
                                  ? 'border-primary-700 bg-primary-700 text-white shadow-2xs'
                                  : 'border-slate-300 bg-white text-slate-700 hover:border-primary-400'
                              }`}
                            >
                              {field.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="decision-note" className="label">Decision note for owner <span className="text-red-700">*</span></label>
              <textarea
                ref={noteRef}
                id="decision-note"
                className="input min-h-24"
                maxLength={2000}
                value={message}
                onChange={(event) => { setMessage(event.target.value); if (decisionError) setDecisionError(''); }}
                placeholder={canReview ? 'Explain approval, required corrections, or the rejection reason.' : 'Explain the reason for suspending this approved owner account.'}
              />
              {decisionError && <p role="alert" className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-700"><AlertCircle size={14} className="shrink-0" />{decisionError}</p>}
            </div>

            <div className="flex flex-wrap gap-3">
              {canReview && (
                <>
                  <button type="button" disabled={busy} className="btn-primary px-4 py-2" onClick={() => void decide('APPROVE')}>{busy ? 'Saving…' : 'Approve & onboard'}</button>
                  <button type="button" disabled={busy} className="btn-secondary px-4 py-2" onClick={() => void decide('REQUEST_CHANGES')}>Request changes</button>
                  <button type="button" disabled={busy} className="rounded-lg border border-red-300 bg-white px-4 py-2 font-semibold text-red-800 hover:bg-red-50" onClick={() => void decide('REJECT')}>Reject</button>
                </>
              )}
              <button type="button" disabled={busy} className="rounded-lg border border-amber-300 bg-white px-4 py-2 font-semibold text-amber-800 hover:bg-amber-50" onClick={() => void decide('SUSPEND')}>
                {busy && !canReview ? 'Saving…' : 'Suspend'}
              </button>
            </div>
          </div>
        )}
      </section>}
    </div>
  </main>;
}
