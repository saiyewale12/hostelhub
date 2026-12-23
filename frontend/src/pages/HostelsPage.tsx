import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ctaStudent from '../assets/hostelpage/student-cta.jpg';
import apiClient from '../services/apiClient';
import {
  CheckCircle2,
  Mail,
  MapPin,
  Star,
  Check,
  Building2,
  GraduationCap,
  Search,
  AlertCircle,
  SearchX,
  ShieldCheck,
  Heart,
  X,
} from 'lucide-react';

import hostelPhotoOne from '../assets/hostelpage/hostel-card-1.jpg';
import hostelsHeroPhoto from '../assets/hostelpage/hero-building-photo.jpg';
import {
  parseHostelAmenities,
  resolveHostelImageUrl,
  type HostelProfile,
} from '../services/hostelService';

function cleanAddress(address?: string): string {
  if (!address) return 'Location not provided';
  const cleaned = address
    .replace(/State:\s*/gi, '')
    .replace(/Dis:\s*/gi, '')
    .replace(/Tal:\s*/gi, '')
    .replace(/City:\s*/gi, '')
    .replace(/pincode\s*:\s*/gi, '');
  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  const uniqueParts: string[] = [];
  for (const part of parts) {
    if (!uniqueParts.some((u) => u.toLowerCase() === part.toLowerCase())) {
      uniqueParts.push(part);
    }
  }
  return uniqueParts.join(', ') || address;
}

type HostelListing = HostelProfile;
const heroHighlights = [
  { label: 'Browse real listings', icon: CheckCircle2 },
  { label: 'Contact hostel owners', icon: Mail },
  { label: 'Explore locations', icon: MapPin },
  { label: 'Student focused', icon: Star },
];

export default function HostelsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [hostels, setHostels] = useState<HostelListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(searchParams.get('search') ?? '');
  const [favoriteIds, setFavoriteIds] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem('hostelhub:favorites') ?? '[]') as number[]; } catch { return []; }
  });
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const loadHostels = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await apiClient.get<HostelListing[]>('/api/discovery/hostels');
      setHostels(data);
    } catch (err: any) {
      setHostels([]);
      setError('We could not load hostel listings. Check your connection and try again.');
    } finally { setLoading(false); }
  };

  useEffect(() => {
    document.title = 'Find Hostels | HostelHub';
    const metaDescription = document.querySelector('meta[name="description"]');
    metaDescription?.setAttribute('content', 'Browse HostelHub hostel listings and contact properties directly.');
    void loadHostels();
  }, []);
  useEffect(() => { setQuery(searchParams.get('search') ?? ''); }, [searchParams]);
  useEffect(() => { localStorage.setItem('hostelhub:favorites', JSON.stringify(favoriteIds)); }, [favoriteIds]);

  const filteredHostels = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return hostels.filter((hostel) => {
      const matchesText = !normalizedQuery || `${hostel.name} ${hostel.address}`.toLowerCase().includes(normalizedQuery);
      return matchesText && (!favoritesOnly || favoriteIds.includes(hostel.id));
    });
  }, [favoriteIds, favoritesOnly, hostels, query]);

  const toggleFavorite = (id: number) => setFavoriteIds((current) =>
    current.includes(id) ? current.filter((favoriteId) => favoriteId !== id) : [...current, id]
  );
  const updateSearch = (value: string) => {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set('search', value.trim()); else next.delete('search');
    setSearchParams(next, { replace: true });
  };

  return <div className="hostel-discovery-page">
    <section className="hostel-discovery-hero"><div className="hostel-discovery-shell"><div className="hostel-discovery-grid">
      <div className="hostel-copy-block">
        <span className="hostel-trust-pill">
          <span className="hostel-trust-dot inline-flex items-center justify-center">
            <Check size={11} strokeWidth={2.5} />
          </span>
          Hostel discovery
        </span>
        <h1>Find a <span>Hostel</span> for your student life</h1>
        <p>Browse available property listings and contact hostel teams directly. Listing details shown here come from HostelHub’s live API.</p>
        <div className="hostel-trust-grid">
          {heroHighlights.map((item) => {
            const IconComponent = item.icon;
            return (
              <div key={item.label} className="hostel-trust-item">
                <span className="inline-flex items-center justify-center">
                  <IconComponent size={16} className="text-primary-600" />
                </span>
                <small>{item.label}</small>
              </div>
            );
          })}
        </div>
      </div>
      <div className="hostel-visual-block relative w-full max-w-[620px] mx-auto">
        <div className="relative overflow-hidden rounded-[28px] shadow-xl border border-white/60 bg-white/40">
          <img
            src={hostelsHeroPhoto}
            alt="Modern verified student hostel campus and residence"
            loading="eager"
            onError={(e) => {
              (e.target as HTMLImageElement).src = hostelPhotoOne;
            }}
            className="w-full h-[320px] sm:h-[400px] object-cover rounded-[24px] transition-transform duration-700 hover:scale-[1.02]"
          />
          {/* Aside Floating Verified Badge */}
          <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[420px] flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-[#D9C9AA] shadow-xl pointer-events-none">
            <span className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#FDF2F4] border border-[#F4DCDD] text-[#7F011F] shrink-0">
              <GraduationCap size={22} strokeWidth={2.2} />
            </span>
            <div className="flex flex-col">
              <strong className="text-sm sm:text-base font-bold text-[#2D1720]">Explore Verified Student Hostels</strong>
              <span className="text-xs sm:text-sm font-semibold text-[#7F011F]">Direct owner contact &bull; Zero platform booking fees</span>
            </div>
          </div>
        </div>
      </div>
    </div></div></section>

    {/* ── Search & Filter Panel ───────────────────────────── */}
    <div className="hostel-filter-panel mt-6 sm:mt-8 mb-6">
      <form
        className="hostels-filter-card bg-white rounded-2xl border border-[#D9C9AA] shadow-xl p-4 sm:p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full"
        onSubmit={(event) => {
          event.preventDefault();
          document.getElementById('featured-hostels')?.scrollIntoView({ behavior: 'smooth' });
        }}
      >
        <div className="relative flex-1 flex items-center">
          <span className="absolute left-4 text-[#7F011F] pointer-events-none" aria-hidden="true">
            <Search size={19} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(event) => updateSearch(event.target.value)}
            placeholder="Search by hostel name, area, or city address..."
            aria-label="Search by hostel name or address"
            className="w-full pl-11 pr-10 py-3.5 bg-[#FAF5EB] hover:bg-white focus:bg-white rounded-xl border border-[#D9C9AA] focus:border-[#7F011F] focus:ring-2 focus:ring-[#7F011F]/15 text-[#2D1720] placeholder-[#66545A]/70 text-sm font-medium transition-all outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateSearch('')}
              className="absolute right-3.5 p-1 text-slate-400 hover:text-[#7F011F] transition"
              aria-label="Clear search text"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <label className={`flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl border transition-colors cursor-pointer select-none text-xs sm:text-sm ${
          favoritesOnly
            ? 'bg-[#FDF2F4] border-[#7F011F]/30 text-[#7F011F] font-bold'
            : 'bg-[#FAF5EB] border-[#D9C9AA]/70 text-[#2D1720] font-medium hover:border-[#D9C9AA]'
        }`}>
          <input
            type="checkbox"
            checked={favoritesOnly}
            onChange={(event) => setFavoritesOnly(event.target.checked)}
            className="sr-only"
          />
          <Heart size={15} className={favoritesOnly ? 'text-[#7F011F] fill-[#7F011F]' : 'text-slate-400'} />
          <span className="whitespace-nowrap">Favorites only</span>
        </label>

        <button
          type="submit"
          className="px-6 py-3.5 bg-[#7F011F] hover:bg-[#650019] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <Search size={16} />
          <span>Search Hostels</span>
        </button>

        {(query || favoritesOnly) && (
          <button
            type="button"
            onClick={() => {
              updateSearch('');
              setFavoritesOnly(false);
            }}
            className="text-xs font-bold text-[#7F011F] hover:bg-[#FDF2F4] px-3 py-2 rounded-lg border border-[#7F011F]/20 hover:border-[#7F011F]/40 transition text-center"
          >
            Clear
          </button>
        )}
      </form>
    </div>

    <section className="hostel-listing-section" id="featured-hostels">
      <div className="hostel-listing-header">
        <div><p className="hostel-kicker">Live listings</p><h2>Available Hostels</h2></div>
        <span className="hostel-view-all-link">{filteredHostels.length} listings</span>
      </div>
      <p className="hostel-subtitle">Address and contact details are provided by each hostel listing.</p>
      {loading ? (
        <div className="hostel-card-grid">{[1, 2, 3, 4].map((item) => <div key={item} className="hostel-card skeleton-card" aria-label="Loading hostel cards" />)}</div>
      ) : error ? (
        <div className="hostel-state-card">
          <div className="hostel-state-icon inline-flex items-center justify-center text-amber-600">
            <AlertCircle size={28} />
          </div>
          <h3>Hostel listings unavailable</h3>
          <p>{error}</p>
          <button type="button" className="hostel-state-button mt-4" onClick={() => void loadHostels()}>Retry</button>
        </div>
      ) : filteredHostels.length === 0 ? (
        <div className="hostel-state-card hostel-empty-state">
          <div className="hostel-state-icon inline-flex items-center justify-center text-primary-600">
            <SearchX size={28} />
          </div>
          <h3>{hostels.length ? 'No matching hostels' : 'No hostel listings yet'}</h3>
          <p>{hostels.length ? 'Try another name or address, or turn off the favorites filter.' : 'When properties are added to HostelHub, they will appear here.'}</p>
          {(query || favoritesOnly) && (
            <button type="button" className="hostel-state-button" onClick={() => { updateSearch(''); setFavoritesOnly(false); }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="hostel-card-grid">
          {filteredHostels.map((hostel) => {
            const isFavorite = favoriteIds.includes(hostel.id);
            const coverSrc = resolveHostelImageUrl(hostel.imageUrl);
            const amenities = parseHostelAmenities(hostel.amenities);
            return (
              <article
                key={hostel.id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary-300/80"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  {coverSrc ? (
                    <img
                      src={coverSrc}
                      alt={`Photo of ${hostel.name}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-sand-100 to-secondary-100 text-primary-700/70">
                      <Building2 size={36} strokeWidth={1.6} />
                      <span className="text-xs font-semibold tracking-wide text-slate-600">{hostel.name}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent pointer-events-none" />

                  <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-emerald-700 shadow-sm border border-emerald-100">
                    <ShieldCheck size={13} className="text-emerald-600" />
                    Verified Hostel
                  </div>

                  <button
                    type="button"
                    className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all shadow-sm ${
                      isFavorite
                        ? 'bg-rose-50 text-rose-600 border border-rose-200 scale-105'
                        : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white border border-white/60'
                    }`}
                    onClick={() => toggleFavorite(hostel.id)}
                    aria-pressed={isFavorite}
                    aria-label={isFavorite ? `Remove ${hostel.name} from favorites` : `Add ${hostel.name} to favorites`}
                  >
                    <Heart size={16} className={isFavorite ? 'fill-rose-600 text-rose-600' : 'text-slate-400'} />
                  </button>
                </div>

                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    {hostel.propertyType && (
                      <span className="mb-2 inline-block rounded-md bg-primary-50 border border-primary-200/70 px-2 py-0.5 text-[11px] font-bold text-primary-800">
                        {hostel.propertyType}
                      </span>
                    )}
                    <h3 className="font-bold text-lg text-slate-900 group-hover:text-primary-700 transition-colors line-clamp-1">
                      {hostel.name}
                    </h3>

                    <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-600">
                      <MapPin size={15} className="text-primary-600 shrink-0 mt-0.5" />
                      <span className="line-clamp-2 leading-relaxed">
                        {cleanAddress(hostel.address)}
                      </span>
                    </div>

                    {hostel.description && (
                      <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {hostel.description}
                      </p>
                    )}

                    {amenities.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-600">
                        {amenities.slice(0, 4).map((amenity) => (
                          <span key={amenity} className="rounded-md bg-secondary-50 border border-secondary-200/60 px-2 py-0.5 text-slate-700">
                            {amenity}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-primary-700">
                      {hostel.phone || 'Verified Stay'}
                    </span>
                    <Link
                      to={`/hostels/${hostel.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-700 hover:shadow"
                    >
                      View Details &amp; Enquire &rarr;
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>

    <section className="hostel-cta-band"><div className="hostel-cta-illustration"><img src={ctaStudent} alt="Student exploring accommodation" /></div><div className="hostel-cta-copy"><h3>Better Stays, Brighter Futures</h3><p>Looking for a place to stay? Browse live listings. Hostel owner? Sign in to discuss adding your property with HostelHub.</p><div className="hostel-cta-actions"><Link to="/login" className="hostel-cta-primary">Owner Sign in</Link><Link to="/features" className="hostel-cta-secondary">Learn More</Link></div><div className="hostel-benefits-row">{['Search live listings', 'Contact hostels directly', 'Save favorites'].map((benefit) => <span key={benefit}>{benefit}</span>)}</div></div></section>

    <footer className="hostel-footer-shell"><div className="hostel-footer-grid"><div><div className="hostel-brand-mark"><span className="hostel-brand-icon inline-flex items-center justify-center"><Building2 size={18} /></span><span>HostelHub</span></div><p className="hostel-footer-copy">Explore hostel listings and contact properties directly.</p></div><div><h4>Quick Links</h4><ul><li><Link to="/">Home</Link></li><li><Link to="/about">About</Link></li><li><Link to="/hostels">Hostels</Link></li><li><Link to="/rooms">Rooms</Link></li></ul></div><div><h4>Support</h4><ul><li><Link to="/features">Features</Link></li><li><Link to="/login">Sign in</Link></li><li><a href="mailto:hello@hostelhub.com">Contact</a></li></ul></div><div><h4>Contact</h4><ul><li><a href="mailto:hello@hostelhub.com">hello@hostelhub.com</a></li><li><a href="tel:+919876543210">+91 98765 43210</a></li><li>Pune, India</li></ul></div></div><div className="hostel-footer-bottom"><div className="hostel-footer-links"><Link to="/features">Help &amp; policies</Link></div><div className="hostel-socials"><a href="https://www.facebook.com/" aria-label="Facebook">f</a><a href="https://www.instagram.com/" aria-label="Instagram">◎</a><a href="https://www.linkedin.com/" aria-label="LinkedIn">in</a></div></div></footer>
  </div>;
}
