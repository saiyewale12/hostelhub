import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Building2, CheckCircle2, ExternalLink, ImagePlus, Save } from 'lucide-react';
import {
  hostelService,
  parseHostelAmenities,
  resolveHostelImageUrl,
  type HostelProfile,
} from '../services/hostelService';

const COMMON_AMENITIES = [
  'High-Speed Wi-Fi',
  '24/7 Security & CCTV',
  'Dining / Mess',
  'Laundry Service',
  'Power Backup',
  'RO Drinking Water',
  'Study Area',
  'Parking',
];

const PROPERTY_TYPES = [
  'Boys Hostel',
  'Girls Hostel',
  'Co-ed Hostel & PG',
  'PG / Paying Guest',
  'Student Residence',
];

export default function OwnerPropertyPage() {
  const [hostel, setHostel] = useState<HostelProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [name, setName] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [amenities, setAmenities] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const populateForm = (data: HostelProfile) => {
    setHostel(data);
    setName(data.name ?? '');
    setPropertyType(data.propertyType ?? '');
    setEmail(data.email ?? '');
    setPhone(data.phone ?? '');
    setAddress(data.address ?? '');
    setDescription(data.description ?? '');
    setAmenities(data.amenities ?? '');
    setImageUrl(data.imageUrl ?? '');
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await hostelService.getMyHostel();
        if (active) populateForm(data);
      } catch (err: any) {
        if (active) {
          setError(err?.response?.data?.message ?? 'Could not load your hostel profile.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const selectedAmenities = parseHostelAmenities(amenities);

  const toggleAmenity = (label: string) => {
    const exists = selectedAmenities.some((item) => item.toLowerCase() === label.toLowerCase());
    const next = exists
      ? selectedAmenities.filter((item) => item.toLowerCase() !== label.toLowerCase())
      : [...selectedAmenities, label];
    setAmenities(next.join(', '));
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const updated = await hostelService.updateMyHostel({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        propertyType: propertyType.trim() || undefined,
        description: description.trim() || undefined,
        amenities: amenities.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
      });
      populateForm(updated);
      setNotice('Property profile saved. Public hostel listings now reflect your updated details.');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Could not save property profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    setUploadingImage(true);
    setError('');
    setNotice('');
    try {
      const updated = await hostelService.uploadMyHostelImage(file);
      populateForm(updated);
      setNotice('Cover photo uploaded and linked to your public hostel listing.');
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Could not upload property cover photo.');
    } finally {
      setUploadingImage(false);
    }
  };

  const previewImageUrl = resolveHostelImageUrl(imageUrl);

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
          Loading your hostel profile…
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-700">Owner workspace</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">My Hostel Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage the public details, contact info, amenities, and cover photo shown on Hostels discovery pages.
          </p>
        </div>
        {hostel && (
          <Link
            to={`/hostels/${hostel.id}`}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold"
          >
            <ExternalLink size={14} />
            <span>View Public Listing</span>
          </Link>
        )}
      </header>

      {error && (
        <div role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div role="status" className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="mt-6 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {/* Cover Photo */}
        <div className="space-y-3 border-b border-slate-100 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Property Cover Photo</h2>
              <p className="text-xs text-slate-500">Shown on the Hostels directory card and Hostel Details hero.</p>
            </div>
            <label className="btn-secondary inline-flex cursor-pointer items-center gap-2 px-3.5 py-2 text-xs font-semibold">
              <ImagePlus size={15} />
              <span>{uploadingImage ? 'Uploading…' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploadingImage}
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-[220px_1fr] items-start">
            <div className="aspect-[16/10] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center">
              {previewImageUrl ? (
                <img src={previewImageUrl} alt={name || 'Hostel cover'} className="h-full w-full object-cover" />
              ) : (
                <div className="flex flex-col items-center gap-1 text-slate-400 text-xs">
                  <Building2 size={24} />
                  <span>No photo uploaded</span>
                </div>
              )}
            </div>
            <div>
              <label htmlFor="hostel-image-url" className="label">Image URL (optional if uploaded)</label>
              <input
                id="hostel-image-url"
                type="text"
                className="input"
                maxLength={500}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or /api/discovery/hostels/images/..."
              />
            </div>
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="hostel-name" className="label">Hostel / Property Name <span className="text-red-700">*</span></label>
            <input
              id="hostel-name"
              type="text"
              required
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="hostel-type" className="label">Property Category</label>
            <select
              id="hostel-type"
              className="input"
              value={PROPERTY_TYPES.includes(propertyType) ? propertyType : ''}
              onChange={(e) => setPropertyType(e.target.value)}
            >
              <option value="">Not specified</option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="hostel-email" className="label">Public Contact Email <span className="text-red-700">*</span></label>
            <input
              id="hostel-email"
              type="email"
              required
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="hostel-phone" className="label">Public Contact Phone <span className="text-red-700">*</span></label>
            <input
              id="hostel-phone"
              type="text"
              required
              className="input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="hostel-address" className="label">Property Address <span className="text-red-700">*</span></label>
            <input
              id="hostel-address"
              type="text"
              required
              className="input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="hostel-description" className="label">About This Property</label>
            <textarea
              id="hostel-description"
              className="input min-h-24"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your hostel, house rules, nearby landmarks, or meal/transport highlights."
            />
          </div>
        </div>

        {/* Amenities */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div>
            <p className="label">Amenities &amp; Facilities</p>
            <p className="text-xs text-slate-500">Only amenities you select or enter here will appear on your public listing.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {COMMON_AMENITIES.map((item) => {
              const active = selectedAmenities.some((s) => s.toLowerCase() === item.toLowerCase());
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleAmenity(item)}
                  aria-pressed={active}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-primary-700 bg-primary-700 text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-primary-400'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <div>
            <label htmlFor="hostel-amenities" className="label">Comma-separated amenities</label>
            <input
              id="hostel-amenities"
              type="text"
              className="input"
              value={amenities}
              onChange={(e) => setAmenities(e.target.value)}
              placeholder="e.g. High-Speed Wi-Fi, 24/7 Security & CCTV, Dining / Mess"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <Save size={16} />
            <span>{saving ? 'Saving…' : 'Save Property Profile'}</span>
          </button>
        </div>
      </form>
    </main>
  );
}

