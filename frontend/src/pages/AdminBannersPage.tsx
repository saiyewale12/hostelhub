import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Star, Plus, X } from 'lucide-react';
import apiClient from '../services/apiClient';
import type { Banner } from '../types';
import heroBuilding from '../assets/hostel/hero-hostel-building.jpg';

interface BannerFormState {
  title: string;
  description: string;
  imageUrl: string;
  destinationUrl: string;
  displayOrder: number;
  active: boolean;
  startDate: string;
  endDate: string;
}

const PRESET_IMAGES = [
  {
    id: 'default',
    label: 'Default Living Room (Current)',
    url: 'DEFAULT_HERO',
    thumb: heroBuilding,
    desc: 'Original spacious hostel lounge with large windows and seating.',
  },
  {
    id: 'lounge',
    label: 'Modern Student Lounge',
    url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=300&q=80',
    desc: 'Contemporary common hall with student work pods.',
  },
  {
    id: 'study',
    label: 'Cozy Study Workspace',
    url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=300&q=80',
    desc: 'Bright quiet room with wooden study desk and natural light.',
  },
  {
    id: 'residence',
    label: 'Campus Greenery Residence',
    url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=300&q=80',
    desc: 'Architectural view of modern campus student hostel.',
  },
  {
    id: 'dorm',
    label: 'Contemporary Shared Room',
    url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1200&q=80',
    thumb: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=300&q=80',
    desc: 'Clean, comfortable twin sharing beds with individual lamps.',
  },
];

const emptyBanner: BannerFormState = {
  title: 'Find Your Perfect Stay for a Brighter Tomorrow',
  description: 'Explore hostels and rooms near your college, compare real availability, and find a place that feels right for your next chapter.',
  imageUrl: 'DEFAULT_HERO',
  destinationUrl: '#hostel-listings',
  displayOrder: 1,
  active: true,
  startDate: '',
  endDate: '',
};

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState<BannerFormState>(emptyBanner);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [successToast, setSuccessToast] = useState('');

  const loadBanners = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get<Banner[]>('/api/admin/banners');
      setBanners(data);
    } catch {
      setError('Could not load banners. Verify your account has Super Admin access.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBanners();
  }, [loadBanners]);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(''), 3500);
  };

  const startCreate = () => {
    setEditing(null);
    setForm(emptyBanner);
    setFormError('');
    setModalOpen(true);
  };

  const startEdit = (b: Banner) => {
    setEditing(b);
    setForm({
      title: b.title,
      description: b.description ?? '',
      imageUrl: b.imageUrl,
      destinationUrl: b.destinationUrl ?? '',
      displayOrder: b.displayOrder ?? 0,
      active: b.active,
      startDate: b.startDate ?? '',
      endDate: b.endDate ?? '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const saveBanner = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (editing) {
        await apiClient.put(`/api/admin/banners/${editing.id}`, form);
        showToast('Hero banner updated! Home screen will now display your changes.');
      } else {
        await apiClient.post('/api/admin/banners', form);
        showToast('New banner created successfully!');
      }
      setModalOpen(false);
      setEditing(null);
      await loadBanners();
    } catch (err: any) {
      setFormError(err.response?.data?.message ?? 'Failed to save banner.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (id: number) => {
    try {
      await apiClient.post(`/api/admin/banners/${id}/toggle`);
      await loadBanners();
      showToast('Banner active status updated.');
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Failed to toggle banner status.');
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!window.confirm(`Delete banner "${title}"? This cannot be undone.`)) return;
    try {
      await apiClient.delete(`/api/admin/banners/${id}`);
      await loadBanners();
      showToast('Banner deleted.');
    } catch (err: any) {
      alert(err.response?.data?.message ?? 'Failed to delete banner.');
    }
  };

  const getDisplayImage = (url: string) => {
    if (!url || url === 'DEFAULT_HERO' || url.includes('default-hero.jpg')) {
      return heroBuilding;
    }
    return url;
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xl animate-fade-in">
          <CheckCircle2 size={18} className="flex-shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">Company Administration</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">Hero Banner Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Control the Hero Banner on the public home screen using high-resolution cloud URLs and 1-click curated presets. No files clutter your project repository.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm shadow-sm"
        >
          <Plus size={16} strokeWidth={2} />
          Add New Banner
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-12 text-center text-slate-500">Loading hero banners...</p>
      ) : banners.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-600">
          No banners found. Click &ldquo;Add New Banner&rdquo; to create one.
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {banners.map((b) => {
            const isDefaultHero = b.displayOrder === 1 || b.title.includes('Find Your Perfect');
            const displaySrc = getDisplayImage(b.imageUrl);

            return (
              <div
                key={b.id}
                className={`rounded-2xl border ${
                  isDefaultHero ? 'border-primary-300 ring-2 ring-primary-100' : 'border-slate-200'
                } bg-white overflow-hidden shadow-sm flex flex-col justify-between hover:shadow-md transition`}
              >
                <div>
                  <div className="relative h-48 w-full bg-slate-100">
                    <img
                      src={displaySrc}
                      alt={b.title}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = heroBuilding;
                      }}
                    />
                    <div className="absolute top-3 right-3 flex gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow-sm ${
                          b.active ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-white/90'
                        }`}
                      >
                        {b.active ? 'Active on Home' : 'Inactive'}
                      </span>
                    </div>
                    {isDefaultHero && (
                      <span className="absolute bottom-3 left-3 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-primary-700 text-white shadow">
                        <Star size={11} className="fill-white" /> Primary Home Hero
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <h2 className="text-lg font-bold text-slate-900 line-clamp-2">{b.title}</h2>
                    {b.description && (
                      <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed">{b.description}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                      <span>Destination:</span>
                      <span className="font-semibold text-primary-700">{b.destinationUrl || '#hostel-listings'}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                      <span>Order:</span>
                      <span className="font-semibold text-slate-800">Priority #{b.displayOrder}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0 flex items-center justify-between border-t border-slate-100 mt-2">
                  <button
                    type="button"
                    onClick={() => void handleToggleActive(b.id)}
                    className={`text-xs font-semibold ${b.active ? 'text-amber-700' : 'text-emerald-700'} hover:underline`}
                  >
                    {b.active ? 'Pause / Deactivate' : 'Set as Active'}
                  </button>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => startEdit(b)}
                      className="btn-primary px-3 py-1 text-xs"
                    >
                      Edit Image &amp; Copy
                    </button>
                    {!isDefaultHero && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(b.id, b.title)}
                        className="text-xs font-semibold text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editing ? 'Edit Home Screen Hero Banner' : 'Create New Hero Banner'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pick a 1-click curated preset or paste any image URL (e.g. Unsplash, Cloudinary). No files stored in the repository.
                </p>
              </div>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveBanner} className="mt-4 space-y-4">
              {/* Image Preview */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hero Image Preview
                </label>
                <div className="relative h-48 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={getDisplayImage(form.imageUrl)}
                    alt="Hero banner preview"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = heroBuilding;
                    }}
                  />
                  {form.imageUrl === 'DEFAULT_HERO' && (
                    <span className="absolute bottom-3 left-3 bg-slate-900/70 text-white text-[11px] font-medium px-2.5 py-1 rounded-md backdrop-blur">
                      Default Living Room Image (Original)
                    </span>
                  )}
                </div>
              </div>

              {/* Curated Preset Picker */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  1-Click Curated Presets
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {PRESET_IMAGES.map((preset) => {
                    const isSelected = form.imageUrl === preset.url;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, imageUrl: preset.url }))}
                        className={`flex flex-col text-left p-2 rounded-xl border text-xs transition ${
                          isSelected
                            ? 'border-primary-600 bg-primary-50/70 ring-2 ring-primary-300'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <img
                          src={preset.thumb}
                          alt={preset.label}
                          className="h-20 w-full object-cover rounded-lg"
                        />
                        <span className="mt-2 font-bold text-slate-900 truncate">{preset.label}</span>
                        <span className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">{preset.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Direct Image URL input */}
              <label className="block text-xs font-semibold text-slate-700">
                Or Custom Cloud / Web Image URL
                <input
                  type="text"
                  className="input mt-1 w-full text-xs"
                  placeholder="https://images.unsplash.com/... or Cloudinary / CDN URL"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value.trim() })}
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Paste any image link from Unsplash, Cloudinary, AWS S3, or your CDN. Set to &ldquo;DEFAULT_HERO&rdquo; for the original living room image.
                </span>
              </label>

              {/* Headline */}
              <label className="block text-xs font-semibold text-slate-700">
                Hero Banner Headline *
                <input
                  required
                  className="input mt-1 w-full text-sm font-semibold"
                  placeholder="e.g. Find Your Perfect Stay for a Brighter Tomorrow"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>

              {/* Description */}
              <label className="block text-xs font-semibold text-slate-700">
                Description / Subtitle
                <textarea
                  rows={2}
                  className="input mt-1 w-full text-sm"
                  placeholder="e.g. Explore hostels and rooms near your college, compare real availability..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700">
                  CTA Destination Link
                  <input
                    className="input mt-1 w-full text-sm"
                    placeholder="#hostel-listings, /hostels, or /rooms"
                    value={form.destinationUrl}
                    onChange={(e) => setForm({ ...form, destinationUrl: e.target.value })}
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  Display Order Priority
                  <input
                    type="number"
                    min="1"
                    className="input mt-1 w-full text-sm"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                  />
                </label>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="activeHeroCheck"
                  className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                <label htmlFor="activeHeroCheck" className="text-xs font-semibold text-slate-700">
                  Active (show this banner on the home screen)
                </label>
              </div>

              {formError && (
                <p role="alert" className="text-sm text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  className="btn-secondary px-4 py-2 text-xs"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button disabled={saving} className="btn-primary px-5 py-2 text-xs shadow-sm">
                  {saving ? 'Saving...' : editing ? 'Save Hero Banner Changes' : 'Create Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
