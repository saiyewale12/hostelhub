import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import apiClient from '../services/apiClient';
import type { PlatformReview, ReviewStatus } from '../types';
import CustomSelect from '../components/CustomSelect';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<PlatformReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'ALL' | ReviewStatus>('PENDING');

  // Response modal
  const [selectedReview, setSelectedReview] = useState<PlatformReview | null>(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [targetStatus, setTargetStatus] = useState<ReviewStatus>('APPROVED');
  const [submitting, setSubmitting] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get<PlatformReview[]>('/api/admin/reviews');
      setReviews(data);
    } catch {
      setError('Could not load reviews. Ensure you are signed in as an Administrator.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const handleModerateQuick = async (id: number, status: ReviewStatus) => {
    try {
      await apiClient.post(`/api/admin/reviews/${id}/moderate`, { status });
      await loadReviews();
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Failed to update review status.');
    }
  };

  const handleModerateWithResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReview) return;
    setSubmitting(true);
    try {
      await apiClient.post(`/api/admin/reviews/${selectedReview.id}/moderate`, {
        status: targetStatus,
        adminResponse: adminResponse.trim(),
      });
      setSelectedReview(null);
      setAdminResponse('');
      await loadReviews();
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Failed to save review moderation.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredReviews = reviews.filter(
    (r) => filter === 'ALL' || r.status === filter
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">Platform Feedback</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Platform Reviews Moderation</h1>
          <p className="mt-1 text-sm text-slate-600">
            Moderate student and owner feedback about the HostelHub platform and publish official responses.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(['PENDING', 'APPROVED', 'REJECTED', 'HIDDEN', 'ALL'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                filter === status
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
          <button
            type="button"
            className="btn-secondary px-3 py-1.5 text-xs ml-2"
            onClick={() => void loadReviews()}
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
        <p className="py-12 text-center text-slate-500">Loading reviews...</p>
      ) : filteredReviews.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-600">
          No platform reviews match the &ldquo;{filter}&rdquo; status filter.
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {filteredReviews.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 text-base">{r.authorName}</span>
                    <div className="flex items-center gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={13}
                          className={star <= r.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-slate-500">({r.rating} / 5)</span>
                  </div>
                  {r.createdAt && (
                    <p className="text-xs text-slate-400 mt-0.5">
                      Submitted on {new Date(r.createdAt).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      r.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : r.status === 'PENDING'
                        ? 'bg-amber-100 text-amber-800'
                        : r.status === 'REJECTED'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              </div>

              <p className="mt-3 text-sm text-slate-700 leading-relaxed italic bg-slate-50/70 p-3.5 rounded-xl border border-slate-100">
                &ldquo;{r.feedback}&rdquo;
              </p>

              {r.adminResponse && (
                <div className="mt-3 rounded-xl border border-primary-100 bg-primary-50/50 p-3 text-xs text-primary-900">
                  <span className="font-bold">HostelHub Admin Response:</span> {r.adminResponse}
                </div>
              )}

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2 flex-wrap">
                {r.status !== 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => void handleModerateQuick(r.id, 'APPROVED')}
                    className="px-3 py-1 text-xs font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  >
                    Quick Approve
                  </button>
                )}
                {r.status !== 'REJECTED' && (
                  <button
                    type="button"
                    onClick={() => void handleModerateQuick(r.id, 'REJECTED')}
                    className="px-3 py-1 text-xs font-semibold rounded bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                  >
                    Reject
                  </button>
                )}
                {r.status !== 'HIDDEN' && (
                  <button
                    type="button"
                    onClick={() => void handleModerateQuick(r.id, 'HIDDEN')}
                    className="px-3 py-1 text-xs font-semibold rounded bg-slate-100 text-slate-700 hover:bg-slate-200"
                  >
                    Hide
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedReview(r);
                    setAdminResponse(r.adminResponse ?? '');
                    setTargetStatus(r.status === 'PENDING' ? 'APPROVED' : r.status);
                  }}
                  className="px-3 py-1 text-xs font-semibold rounded bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100"
                >
                  Respond / Full Moderate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Response / Moderate Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-slate-900">
              Moderate Review from {selectedReview.authorName}
            </h2>
            <p className="mt-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200 italic">
              &ldquo;{selectedReview.feedback}&rdquo;
            </p>

            <form onSubmit={handleModerateWithResponse} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Moderation Status
                </label>
                <CustomSelect
                  value={targetStatus}
                  onChange={(val) => setTargetStatus(val as ReviewStatus)}
                  options={[
                    { value: 'APPROVED', label: 'APPROVED (Visible to Public)' },
                    { value: 'REJECTED', label: 'REJECTED (Rejected / Private)' },
                    { value: 'HIDDEN', label: 'HIDDEN (Hidden from Public)' },
                    { value: 'PENDING', label: 'PENDING (In Review)' },
                  ]}
                />
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                Official Admin Response
                <textarea
                  rows={3}
                  className="input mt-1 w-full text-sm"
                  placeholder="Thank you for your feedback! We are thrilled that HostelHub made your PG discovery seamless..."
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                />
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  className="btn-secondary px-4 py-2 text-xs"
                  onClick={() => setSelectedReview(null)}
                >
                  Cancel
                </button>
                <button disabled={submitting} className="btn-primary px-5 py-2 text-xs">
                  {submitting ? 'Saving...' : 'Save Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
