import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import type { Banner, PlatformReview } from '../types';
import {
  Search,
  MapPin,
  Building2,
  BedDouble,
  Heart,
  Star,
  ShieldCheck,
  CheckCircle2,
  X,
  MessageSquare,
  ArrowRight,
  Utensils,
  Wifi,
} from 'lucide-react';
import EnquiryModal, { type RoomEnquiryTarget } from '../components/EnquiryModal';
import CustomSelect from '../components/CustomSelect';

import heroBuilding from '../assets/hostel/hero-hostel-building.jpg';
import hostelPhotoOne from '../assets/hostelpage/hostel-card-1.jpg';
import hostelPhotoTwo from '../assets/hostelpage/hostel-card-2.jpg';
import hostelPhotoThree from '../assets/hostelpage/hostel-card-3.jpg';
import hostelPhotoFour from '../assets/hostelpage/hostel-card-4.jpg';
import roomSinglePhoto from '../assets/hostel/room-single.jpg';
import roomSharedPhoto from '../assets/hostel/room-shared.jpg';
import roomPremiumPhoto from '../assets/hostel/room-premium.jpg';
import roomDeluxePhoto from '../assets/hostel/room-deluxe.jpg';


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

type HostelListing = { id: number; name: string; address: string };
type RoomListing = {
  id: number;
  roomNumber: string;
  floor: number;
  capacity: number;
  occupiedBeds: number;
  availableBeds: number;
  hostelId: number;
  hostelName: string;
  hostelAddress: string;
  occupancyType?: string;
  rentAmount?: number;
  depositAmount?: number;
  currency?: string;
  depositBasis?: string;
  amenities?: string;
  description?: string;
  imageUrl?: string;
};
type StayMode = 'ALL' | 'HOSTELS' | 'ROOMS';
type RoomKind = 'ALL' | 'SINGLE' | 'SHARED';

const HOSTEL_PHOTOS = [hostelPhotoOne, hostelPhotoTwo, hostelPhotoThree, hostelPhotoFour];
const ROOM_PHOTOS = [roomSinglePhoto, roomSharedPhoto, roomPremiumPhoto, roomDeluxePhoto];

const cityName = (address: string) => {
  const parts = address.split(',').map((part) => part.trim()).filter(Boolean);
  const states = new Set(['maharashtra', 'karnataka', 'delhi', 'telangana', 'tamil nadu', 'rajasthan', 'west bengal', 'kerala', 'gujarat', 'uttar pradesh', 'madhya pradesh', 'andhra pradesh', 'punjab', 'haryana', 'bihar', 'odisha']);
  const city = [...parts].reverse().find((part) => !states.has(part.toLocaleLowerCase()));
  return city || address;
};

const loadFavorites = (): number[] => {
  try {
    const saved = JSON.parse(localStorage.getItem('hostelhub:favorites') ?? '[]') as unknown;
    return Array.isArray(saved) ? saved.filter((id): id is number => Number.isInteger(id)) : [];
  } catch {
    return [];
  }
};



function SkeletonCards({ count = 4 }: { count?: number }) {
  return (
    <div className="discovery-card-grid" aria-label="Loading stays" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="discovery-skeleton" key={index}>
          <div className="discovery-skeleton-image" />
          <div className="discovery-skeleton-line wide" />
          <div className="discovery-skeleton-line" />
          <div className="discovery-skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const [hostels, setHostels] = useState<HostelListing[]>([]);
  const [rooms, setRooms] = useState<RoomListing[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [reviews, setReviews] = useState<PlatformReview[]>([]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);

  const [hostelsLoading, setHostelsLoading] = useState(true);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [hostelError, setHostelError] = useState(false);
  const [roomError, setRoomError] = useState(false);

  const [query, setQuery] = useState('');
  const [city, setCity] = useState('ALL');
  const [stayMode, setStayMode] = useState<StayMode>('ALL');
  const [roomKind, setRoomKind] = useState<RoomKind>('ALL');
  const [favorites, setFavorites] = useState<number[]>(loadFavorites);
  const [selectedRoom, setSelectedRoom] = useState<RoomListing | null>(null);
  const [enquiryTargetRoom, setEnquiryTargetRoom] = useState<RoomEnquiryTarget | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMessage, setNewsletterMessage] = useState('');

  // Review modal
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [userFeedback, setUserFeedback] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const loadDiscovery = useCallback(async (silent = false) => {
    if (!silent) {
      setHostelsLoading(true);
      setRoomsLoading(true);
      setHostelError(false);
      setRoomError(false);
    }

    const [hostelResult, roomResult, bannerResult, reviewResult] = await Promise.allSettled([
      apiClient.get<HostelListing[]>('/api/discovery/hostels'),
      apiClient.get<RoomListing[]>('/api/discovery/rooms'),
      apiClient.get<Banner[]>('/api/discovery/banners'),
      apiClient.get<PlatformReview[]>('/api/reviews/public'),
    ]);

    if (hostelResult.status === 'fulfilled') setHostels(hostelResult.value.data);
    else if (!silent) setHostelError(true);

    if (roomResult.status === 'fulfilled') {
      setRooms((roomResult.value.data || []).filter((room) => room.availableBeds > 0));
    } else if (!silent) {
      setRoomError(true);
    }

    if (bannerResult.status === 'fulfilled') setBanners(bannerResult.value.data);
    if (reviewResult.status === 'fulfilled') setReviews(reviewResult.value.data);

    if (!silent) {
      setHostelsLoading(false);
      setRoomsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDiscovery();
    const refreshSilently = () => {
      if (document.visibilityState === 'visible') {
        void loadDiscovery(true);
      }
    };
    window.addEventListener('focus', refreshSilently);
    document.addEventListener('visibilitychange', refreshSilently);
    return () => {
      window.removeEventListener('focus', refreshSilently);
      document.removeEventListener('visibilitychange', refreshSilently);
    };
  }, [loadDiscovery]);

  useEffect(() => {
    document.title = 'HostelHub | Find Verified Hostels & PG Rooms';
    const description =
      'Find verified student hostels and PG rooms with HostelHub. Real-time availability, clear deposit terms, and authentic platform reviews.';
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.append(meta);
    }
    meta.content = description;
  }, []);

  useEffect(() => {
    localStorage.setItem('hostelhub:favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (!selectedRoom) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedRoom(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedRoom]);

  // Banner auto-rotation
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [banners.length]);

  const cities = useMemo(() => [...new Set(hostels.map((hostel) => cityName(hostel.address)))].sort(), [hostels]);
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const filteredHostels = useMemo(
    () =>
      hostels.filter(
        (hostel) =>
          (city === 'ALL' || cityName(hostel.address) === city) &&
          (!normalizedQuery || `${hostel.name} ${hostel.address}`.toLocaleLowerCase().includes(normalizedQuery))
      ),
    [hostels, city, normalizedQuery]
  );

  const filteredRooms = useMemo(
    () =>
      rooms.filter((room) => {
        const roomTypeMatches =
          roomKind === 'ALL' || (roomKind === 'SINGLE' ? room.capacity === 1 : room.capacity > 1);
        const locationMatches = city === 'ALL' || cityName(room.hostelAddress) === city;
        const queryMatches =
          !normalizedQuery ||
          `${room.roomNumber} ${room.hostelName} ${room.hostelAddress}`.toLocaleLowerCase().includes(normalizedQuery);
        return roomTypeMatches && locationMatches && queryMatches;
      }),
    [rooms, city, normalizedQuery, roomKind]
  );

  const visibleHostels = stayMode === 'ROOMS' ? [] : filteredHostels.slice(0, 4);
  const visibleRooms = stayMode === 'HOSTELS' ? [] : filteredRooms.slice(0, 4);

  const getHostelMeta = useCallback(
    (hostelId: number) => {
      const hostelRooms = rooms.filter((r) => r.hostelId === hostelId);
      const totalAvailableBeds = hostelRooms.reduce((sum, r) => sum + (r.availableBeds || 0), 0);
      const rents = hostelRooms
        .map((r) => r.rentAmount)
        .filter((r): r is number => typeof r === 'number' && r > 0);
      const minRent = rents.length > 0 ? Math.min(...rents) : null;
      const firstRoom = hostelRooms[0] || null;
      return {
        hostelRooms,
        totalAvailableBeds,
        minRent,
        firstRoom,
        roomCount: hostelRooms.length,
      };
    },
    [rooms]
  );

  const toggleFavorite = (id: number) =>
    setFavorites((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    document.getElementById(stayMode === 'ROOMS' ? 'available-rooms' : 'hostel-listings')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const clearFilters = () => {
    setQuery('');
    setCity('ALL');
    setStayMode('ALL');
    setRoomKind('ALL');
  };

  const submitNewsletter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newsletterEmail.trim()) return;
    window.location.href = `mailto:hello@hostelhub.com?subject=${encodeURIComponent(
      'HostelHub updates subscription request'
    )}&body=${encodeURIComponent(`Please add ${newsletterEmail.trim()} to HostelHub updates.`)}`;
    setNewsletterMessage('Your email app is opening with a subscription request.');
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!userFeedback.trim()) return;
    setReviewSubmitting(true);
    setReviewError('');
    try {
      await apiClient.post('/api/reviews', {
        authorName: user?.name || 'Verified Resident',
        rating: userRating,
        feedback: userFeedback.trim(),
      });
      setReviewSuccess(true);
      setUserFeedback('');
      setTimeout(() => {
        setReviewModalOpen(false);
        setReviewSuccess(false);
      }, 2000);
    } catch (err: any) {
      setReviewError(err.response?.data?.message ?? 'Failed to submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const activeBanner = banners.length > 0 ? banners[currentBannerIndex] : null;

  const resolveBannerImage = (url?: string) => {
    if (!url || url === 'DEFAULT_HERO' || url.includes('default-hero.jpg')) return heroBuilding;
    return url;
  };

  const renderHeroTitle = (title?: string) => {
    if (!title) {
      return (
        <>
          Find Your Perfect Stay <span>for a Brighter Tomorrow</span>
        </>
      );
    }
    if (title.includes('for a Brighter Tomorrow')) {
      const parts = title.split('for a Brighter Tomorrow');
      return (
        <>
          {parts[0]} <span>for a Brighter Tomorrow</span> {parts[1]}
        </>
      );
    }
    return title;
  };


  return (
    <div className="discovery-home">
      {/* Hero Section */}
      <section className="discovery-hero">
        <div className="discovery-hero-shape shape-one" />
        <div className="discovery-hero-shape shape-two" />
        <div className="discovery-shell discovery-hero-inner">
          <div className="discovery-hero-copy">
            <span className="discovery-eyebrow">
              <span /> A better place to begin
            </span>
            {activeBanner ? (
              <>
                <h1>{renderHeroTitle(activeBanner.title)}</h1>
                <p>{activeBanner.description || 'Explore verified student hostels and PG rooms with authentic vacancies.'}</p>
                <div className="discovery-hero-actions">
                  {activeBanner.destinationUrl ? (
                    <Link className="discovery-button primary" to={activeBanner.destinationUrl}>
                      Discover Offers <span aria-hidden="true">&rarr;</span>
                    </Link>
                  ) : (
                    <a className="discovery-button primary" href="#hostel-listings">
                      Explore Hostels <span aria-hidden="true">&rarr;</span>
                    </a>
                  )}
                  <a className="discovery-button secondary" href="#available-rooms">
                    Explore Rooms
                  </a>
                </div>
              </>
            ) : (
              <>
                <h1>
                  Find Your Perfect Stay <span>for a Brighter Tomorrow</span>
                </h1>
                <p>
                  Explore hostels and rooms near your college, compare real availability, and find a place that feels
                  right for your next chapter.
                </p>
                <div className="discovery-hero-actions">
                  <a className="discovery-button primary" href="#hostel-listings">
                    Explore Hostels <span aria-hidden="true">&rarr;</span>
                  </a>
                  <a className="discovery-button secondary" href="#available-rooms">
                    Explore Rooms
                  </a>
                </div>
              </>
            )}

            {banners.length > 1 && (
              <div className="mt-4 flex items-center gap-2">
                {banners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setCurrentBannerIndex(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === currentBannerIndex ? 'w-6 bg-primary-600' : 'w-2 bg-slate-300'
                    }`}
                    aria-label={`Show banner ${idx + 1}`}
                  />
                ))}
              </div>
            )}

            <div className="discovery-trust-inline">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600" strokeWidth={2.2} /> Real Vacancies</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600" strokeWidth={2.2} /> Configurable Deposits</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-600" strokeWidth={2.2} /> Student &amp; Owner Reviews</span>
            </div>
          </div>

          <div className="discovery-hero-visual">
            <img
              src={resolveBannerImage(activeBanner?.imageUrl)}
              alt={activeBanner?.title || 'Modern student hostel building'}
              onError={(e) => {
                (e.target as HTMLImageElement).src = heroBuilding;
              }}
            />
            <div className="hero-note">
              <span>
                <ShieldCheck size={20} className="text-primary-700" strokeWidth={2} />
              </span>
              <div>
                <strong>Verified Living Spaces</strong>
                <small>Authentic PG &amp; Hostel Inventory</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <div className="discovery-shell discovery-search-wrap" id="home-search">
        <form className="discovery-search" onSubmit={search}>
          <label className="discovery-search-field search-text">
            <span aria-hidden="true" className="inline-flex items-center justify-center">
              <Search size={18} className="text-primary-700" strokeWidth={2} />
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search hostels, rooms or location..."
              aria-label="Search hostels, rooms or location"
            />
          </label>
          <label className="discovery-search-field">
            <span aria-hidden="true" className="inline-flex items-center justify-center">
              <MapPin size={18} className="text-primary-700" strokeWidth={2} />
            </span>
            <CustomSelect
              ariaLabel="Select city"
              value={city}
              onChange={setCity}
              options={[
                { value: 'ALL', label: 'All locations' },
                ...cities.map((c) => ({ value: c, label: c })),
              ]}
              variant="search"
            />
          </label>
          <label className="discovery-search-field">
            <span aria-hidden="true" className="inline-flex items-center justify-center">
              <Building2 size={18} className="text-primary-700" strokeWidth={2} />
            </span>
            <CustomSelect
              ariaLabel="Stay type"
              value={stayMode}
              onChange={(v) => setStayMode(v as StayMode)}
              options={[
                { value: 'ALL', label: 'Hostels & rooms' },
                { value: 'HOSTELS', label: 'Hostels' },
                { value: 'ROOMS', label: 'Rooms' },
              ]}
              variant="search"
            />
          </label>
          <button className="discovery-search-submit inline-flex items-center justify-center gap-2" type="submit">
            <Search size={16} strokeWidth={2.2} />
            <span>Search</span>
          </button>
        </form>
      </div>

      {/* Discovery Listings */}
      <div className="discovery-shell discovery-main">
        {/* Hostels Section */}
        {stayMode !== 'ROOMS' && (
          <section className="discovery-section" id="hostel-listings">
            {/* Minimal Clean Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-stone-200/80 mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary-700">Hostels</span>
                <h2 className="text-2xl font-bold text-stone-900 mt-0.5">
                  Verified Student Hostels
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  Browse verified student hostels offering dining, study facilities, and high security.
                </p>
              </div>
              <Link
                to="/hostels"
                className="inline-flex items-center gap-2 rounded-xl bg-primary-700 hover:bg-primary-800 text-white px-4 py-2.5 text-xs sm:text-sm font-bold shadow-sm transition hover:shadow-md group shrink-0"
              >
                <Building2 size={16} />
                <span>View all hostels ({hostels.length})</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            {hostelError ? (
              <div className="discovery-error-banner">
                <p>Could not load hostels right now.</p>
                <button
                  type="button"
                  className="discovery-button secondary"
                  onClick={() => void loadDiscovery()}
                >
                  Retry
                </button>
              </div>
            ) : hostelsLoading ? (
              <SkeletonCards />
            ) : visibleHostels.length === 1 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Clean Property Card (8 cols) */}
                {visibleHostels.map((hostel, index) => {
                  const meta = getHostelMeta(hostel.id);
                  return (
                    <div key={hostel.id} className="lg:col-span-8">
                      <article className="group flex flex-col md:flex-row overflow-hidden rounded-2xl bg-white border border-stone-200/90 shadow-sm hover:shadow-md transition-all duration-200 h-full">
                        {/* Photo Column */}
                        <div className="relative md:w-5/12 aspect-[16/10] md:aspect-auto overflow-hidden bg-stone-100">
                          <img
                            src={HOSTEL_PHOTOS[index % HOSTEL_PHOTOS.length]}
                            alt={`Photo of ${hostel.name}`}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 shadow-sm border border-emerald-100">
                            <ShieldCheck size={13} className="text-emerald-600" />
                            Verified
                          </div>

                          <button
                            type="button"
                            className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all shadow-sm ${
                              favorites.includes(hostel.id)
                                ? 'bg-rose-50 text-rose-600 border border-rose-200 scale-105'
                                : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white border border-white/60'
                            }`}
                            onClick={() => toggleFavorite(hostel.id)}
                            aria-label="Save hostel"
                          >
                            <Heart
                              size={15}
                              strokeWidth={2}
                              className={favorites.includes(hostel.id) ? 'fill-rose-600 text-rose-600' : 'text-slate-500'}
                            />
                          </button>

                          {meta.minRent && (
                            <div className="absolute bottom-3 left-3 rounded-md bg-slate-950/75 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-white">
                              From ₹{meta.minRent.toLocaleString('en-IN')}/mo
                            </div>
                          )}
                        </div>

                        {/* Details Column */}
                        <div className="md:w-7/12 p-6 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-bold text-lg text-stone-900 group-hover:text-primary-700 transition-colors">
                                {hostel.name}
                              </h3>
                              {meta.totalAvailableBeds > 0 ? (
                                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                                  {meta.totalAvailableBeds} {meta.totalAvailableBeds === 1 ? 'bed' : 'beds'} available
                                </span>
                              ) : (
                                <span className="text-[11px] font-semibold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-md">
                                  Admissions open
                                </span>
                              )}
                            </div>

                            <div className="mt-2 flex items-start gap-1.5 text-xs text-stone-600">
                              <MapPin size={14} className="text-primary-600 shrink-0 mt-0.5" strokeWidth={2} />
                              <span className="leading-relaxed">
                                {cleanAddress(hostel.address)}
                              </span>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2 text-xs text-stone-700">
                              <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2.5 py-1 font-medium">
                                <Wifi size={12} className="text-primary-700" /> WiFi
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2.5 py-1 font-medium">
                                <Utensils size={12} className="text-primary-700" /> Dining / Mess
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2.5 py-1 font-medium">
                                <ShieldCheck size={12} className="text-primary-700" /> 24/7 Security
                              </span>
                            </div>
                          </div>

                          <div className="mt-6 pt-4 border-t border-stone-100 flex items-center justify-between">
                            <span className="text-xs text-stone-500 font-medium">Verified Property Partner</span>
                            <Link
                              to={`/hostels/${hostel.id}`}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-700 hover:bg-primary-800 px-4 py-2 text-xs font-semibold text-white transition shadow-sm"
                            >
                              <span>Explore Rooms &rarr;</span>
                            </Link>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })}

                {/* Single Minimal Companion Card (4 cols) */}
                <div className="lg:col-span-4">
                  <div className="rounded-2xl bg-white p-6 border border-stone-200/90 shadow-sm flex flex-col justify-between h-full">
                    <div>
                      <div className="flex items-center gap-2 text-primary-700 text-xs font-bold uppercase tracking-wider mb-2">
                        <ShieldCheck size={15} />
                        HostelHub Verified
                      </div>
                      <h4 className="text-base font-bold text-stone-900">
                        Direct &amp; Safe Bookings
                      </h4>
                      <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                        Every hostel is inspected for student safety, hygienic food, and transparent deposit terms.
                      </p>

                      <ul className="mt-4 space-y-2 text-xs text-stone-700">
                        <li className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                          <span>Zero Brokerage or Agent Fees</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                          <span>Physically Inspected Facilities</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                          <span>Direct Admission with Warden</span>
                        </li>
                      </ul>
                    </div>

                    <div className="mt-5 pt-4 border-t border-stone-100">
                      <a
                        href="#available-rooms"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-800 px-4 py-2 text-xs font-semibold transition"
                      >
                        <BedDouble size={14} />
                        <span>Browse Available Rooms &darr;</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ) : visibleHostels.length > 1 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {visibleHostels.map((hostel, index) => {
                  const meta = getHostelMeta(hostel.id);
                  return (
                    <article
                      key={hostel.id}
                      className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-stone-200/90 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
                        <img
                          src={HOSTEL_PHOTOS[index % HOSTEL_PHOTOS.length]}
                          alt={`Photo of ${hostel.name}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 shadow-sm border border-emerald-100">
                          <ShieldCheck size={13} className="text-emerald-600" />
                          Verified
                        </div>

                        <button
                          type="button"
                          className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all shadow-sm ${
                            favorites.includes(hostel.id)
                              ? 'bg-rose-50 text-rose-600 border border-rose-200 scale-105'
                              : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white border border-white/60'
                          }`}
                          onClick={() => toggleFavorite(hostel.id)}
                          aria-label="Save hostel"
                        >
                          <Heart
                            size={15}
                            strokeWidth={2}
                            className={favorites.includes(hostel.id) ? 'fill-rose-600 text-rose-600' : 'text-slate-500'}
                          />
                        </button>

                        {meta.minRent && (
                          <div className="absolute bottom-3 left-3 rounded-md bg-slate-950/75 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-white">
                            From ₹{meta.minRent.toLocaleString('en-IN')}/mo
                          </div>
                        )}
                      </div>

                      <div className="p-5 flex flex-col flex-1 justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-bold text-base text-stone-900 group-hover:text-primary-700 transition-colors line-clamp-1">
                              {hostel.name}
                            </h3>
                            {meta.totalAvailableBeds > 0 && (
                              <span className="shrink-0 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                                {meta.totalAvailableBeds} {meta.totalAvailableBeds === 1 ? 'bed' : 'beds'}
                              </span>
                            )}
                          </div>

                          <div className="mt-2 flex items-start gap-1.5 text-xs text-stone-600">
                            <MapPin size={14} className="text-primary-600 shrink-0 mt-0.5" strokeWidth={2} />
                            <span className="line-clamp-2 leading-relaxed">
                              {cleanAddress(hostel.address)}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-stone-600">
                            <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5">
                              <Wifi size={11} className="text-primary-700" /> WiFi
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5">
                              <Utensils size={11} className="text-primary-700" /> Mess
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-stone-100 px-2 py-0.5">
                              <ShieldCheck size={11} className="text-primary-700" /> Security
                            </span>
                          </div>
                        </div>

                        <div className="mt-5 pt-3.5 border-t border-stone-100 flex items-center justify-between">
                          <span className="text-xs text-stone-500 font-medium">Verified Partner</span>
                          <Link
                            to={`/hostels/${hostel.id}`}
                            className="inline-flex items-center gap-1 rounded-xl bg-primary-700 hover:bg-primary-800 px-3.5 py-1.5 text-xs font-semibold text-white transition shadow-sm"
                          >
                            <span>Explore Rooms &rarr;</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <EmptyResults message="No hostels match your search." onClear={clearFilters} />
            )}
          </section>
        )}

        {/* Available Rooms Section */}
        {stayMode !== 'HOSTELS' && (
          <section className="discovery-section mt-14" id="available-rooms">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200/80 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold tracking-wide uppercase border border-emerald-200/60 mb-2.5">
                  <BedDouble size={13} className="text-emerald-700" />
                  Live Room Inventory
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight">
                  Available Student Rooms &amp; Beds
                </h2>
                <p className="mt-1.5 text-sm text-stone-600 max-w-2xl leading-relaxed">
                  Verified rooms with live vacancy counts, real deposit terms, and bed configurations.
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  to="/rooms"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary-700 hover:bg-primary-800 text-white px-4 py-2.5 text-xs font-bold shadow-sm transition hover:shadow-md"
                >
                  <span>View all inventory ({rooms.length})</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {roomError ? (
              <div className="discovery-error-banner">
                <p>Could not load rooms right now.</p>
                <button
                  type="button"
                  className="discovery-button secondary"
                  onClick={() => void loadDiscovery()}
                >
                  Retry
                </button>
              </div>
            ) : roomsLoading ? (
              <SkeletonCards />
            ) : visibleRooms.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                {visibleRooms.map((room, index) => (
                  <article
                    key={room.id}
                    className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary-300/80"
                  >
                    <Link to={`/rooms/${room.id}`} className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 block">
                      <img
                        src={room.imageUrl || ROOM_PHOTOS[index % ROOM_PHOTOS.length]}
                        alt={`Available room at ${room.hostelName}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-60" />

                      <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-emerald-600/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                        <BedDouble size={13} strokeWidth={2.2} />
                        {room.availableBeds} {room.availableBeds === 1 ? 'bed' : 'beds'} available
                      </div>
                    </Link>

                    <div className="p-5 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-primary-600 bg-primary-50 px-2 py-0.5 rounded-md">
                            {room.occupancyType ? `${room.occupancyType} Sharing` : room.capacity === 1 ? 'Single Room' : 'Shared Room'}
                          </span>
                          {room.rentAmount && room.rentAmount > 0 && (
                            <span className="text-sm font-bold text-slate-900">
                              ₹{room.rentAmount.toLocaleString('en-IN')} <span className="font-normal text-xs text-slate-500">/mo</span>
                            </span>
                          )}
                        </div>

                        <Link to={`/rooms/${room.id}`} className="block">
                          <h3 className="mt-2.5 font-bold text-lg text-slate-900 group-hover:text-primary-700 transition-colors">
                            Room {room.roomNumber}
                          </h3>
                        </Link>
                        <p className="text-xs font-semibold text-slate-600 mt-0.5">{room.hostelName}</p>

                        <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
                          <MapPin size={15} className="text-primary-600 shrink-0 mt-0.5" strokeWidth={2} />
                          <span className="line-clamp-1">
                            {cleanAddress(room.hostelAddress)}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-slate-600">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5">Floor {room.floor}</span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5">{room.capacity} beds capacity</span>
                          {room.depositAmount && room.depositAmount > 0 && (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5">Deposit: ₹{room.depositAmount.toLocaleString('en-IN')}</span>
                          )}
                        </div>

                        {room.amenities && (
                          <div className="mt-2.5 flex flex-wrap gap-1">
                            {room.amenities.split(',').slice(0, 3).map((a, i) => (
                              <span key={i} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                                {a.trim()}
                              </span>
                            ))}
                            {room.amenities.split(',').length > 3 && (
                              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-400">
                                +{room.amenities.split(',').length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                        <Link
                          to={`/rooms/${room.id}`}
                          className="text-xs font-bold text-primary-700 hover:text-primary-900 transition flex items-center gap-1"
                        >
                          Room Info &rarr;
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEnquiryTargetRoom(room)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-primary-700 hover:shadow"
                        >
                          <MessageSquare size={13} /> Enquire Now
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyResults message="No available rooms match your criteria." onClear={clearFilters} />
            )}
          </section>
        )}

        {/* Platform Reviews & Feedback Section */}
        <section className="discovery-section mt-16 rounded-3xl bg-white border border-slate-200/80 p-8 shadow-sm">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <span className="discovery-kicker text-primary-700 font-bold uppercase tracking-wider text-xs">
                Community Ratings
              </span>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">HostelHub Platform Reviews</h2>
              <p className="text-sm text-slate-600 mt-1">
                Authentic feedback from verified students and property owners across India.
              </p>
            </div>
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => setReviewModalOpen(true)}
                className="btn-primary px-5 py-2.5 text-sm shadow-sm"
              >
                Write a Review
              </button>
            ) : (
              <Link to="/login" className="btn-secondary px-4 py-2 text-xs">
                Sign in to Review
              </Link>
            )}
          </div>

          {reviews.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500 italic py-6 text-center">
              No platform reviews published yet. Be the first to share your experience with HostelHub!
            </p>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50/60 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{rev.authorName}</span>
                      <div className="flex items-center gap-0.5 text-amber-500" aria-label={`${rev.rating} out of 5 stars`}>
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            size={14}
                            strokeWidth={1.8}
                            className={i < rev.rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}
                          />
                        ))}
                      </div>
                    </div>
                    {rev.createdAt && (
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    )}
                    <p className="mt-3 text-xs text-slate-700 leading-relaxed italic">
                      &ldquo;{rev.feedback}&rdquo;
                    </p>
                  </div>

                  {rev.adminResponse && (
                    <div className="mt-3 pt-3 border-t border-slate-200 text-[11px] text-primary-800 bg-white p-2.5 rounded-lg border">
                      <strong>HostelHub Team:</strong> {rev.adminResponse}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      
      {/* Footer */}
      <footer className="discovery-footer">
        <div className="discovery-shell discovery-footer-grid">
          <div className="footer-brand">
            <Link to="/" className="discovery-logo"><span>H</span> HostelHub</Link>
            <p>Better Stays, Brighter Futures.</p>
            <p className="footer-description">Discover student hostels and available room inventory with clear, real listing information.</p>
          </div>
          <div>
            <h2>Quick Links</h2>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
            <Link to="/hostels">Hostels</Link>
            <Link to="/rooms">Rooms</Link>
            <Link to="/features">Features</Link>
          </div>
          <div>
            <h2>Support</h2>
            <Link to="/features">Help Center</Link>
            <a href="mailto:hello@hostelhub.com">Contact Us</a>
            <a href="mailto:hello@hostelhub.com?subject=Privacy%20policy">Privacy Policy</a>
            <a href="mailto:hello@hostelhub.com?subject=Terms%20of%20service">Terms of Service</a>
          </div>
          <div className="footer-contact">
            <h2>Contact</h2>
            <a href="mailto:hello@hostelhub.com">hello@hostelhub.com</a>
            <p>Pune, India</p>
            <h2 className="newsletter-title">Get listing updates</h2>
            <form className="discovery-newsletter" onSubmit={submitNewsletter}>
              <label className="sr-only" htmlFor="newsletter-email">Email address</label>
              <input id="newsletter-email" type="email" required value={newsletterEmail} onChange={(event) => setNewsletterEmail(event.target.value)} placeholder="Your email address"/>
              <button type="submit">Subscribe</button>
            </form>
            <small>{newsletterMessage || 'Opens an email request; no mailing list is configured yet.'}</small>
          </div>
        </div>
        <div className="discovery-footer-bottom">
          <div className="discovery-shell">
            <span>&copy; {new Date().getFullYear()} HostelHub</span>
            <span>Real listing details, no invented ratings or prices.</span>
          </div>
        </div>
      </footer>

      {/* Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-slate-900">Review HostelHub Platform</h2>
            <p className="text-xs text-slate-500 mt-1">
              Your feedback helps us make hostel discovery and property operations better for everyone.
            </p>

            {reviewSuccess ? (
              <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm text-center flex items-center justify-center gap-2">
                <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
                <span>Thank you! Your review has been submitted for moderation and will appear once approved.</span>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Star Rating (1 to 5) *</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setUserRating(star)}
                        className="p-1 transition hover:scale-110 focus:outline-none"
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                      >
                        <Star
                          size={24}
                          className={
                            star <= userRating
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-300'
                          }
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block text-xs font-semibold text-slate-700">
                  Your Feedback *
                  <textarea
                    required
                    rows={4}
                    className="input mt-1 w-full text-sm"
                    placeholder="Tell us what you loved or how we can improve the HostelHub experience..."
                    value={userFeedback}
                    onChange={(e) => setUserFeedback(e.target.value)}
                  />
                </label>

                {reviewError && (
                  <p role="alert" className="text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
                    {reviewError}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    className="btn-secondary px-4 py-2 text-xs"
                    onClick={() => setReviewModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button disabled={reviewSubmitting} className="btn-primary px-5 py-2 text-xs">
                    {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Room Details Modal */}
      {selectedRoom && (
        <div
          className="discovery-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedRoom(null);
          }}
        >
          <section className="discovery-room-modal" role="dialog" aria-modal="true" aria-labelledby="room-modal-title">
            <button className="modal-close" type="button" aria-label="Close room details" onClick={() => setSelectedRoom(null)}>
              <X size={20} />
            </button>
            <span className="discovery-kicker">Verified Vacancy</span>
            <h2 id="room-modal-title">Room {selectedRoom.roomNumber}</h2>
            <p className="room-hostel-name font-semibold text-slate-800">{selectedRoom.hostelName}</p>
            <p className="property-location flex items-center gap-1.5">
              <MapPin size={15} className="text-primary-600 flex-shrink-0" />
              <span>{selectedRoom.hostelAddress}</span>
            </p>

            <div className="room-modal-facts mt-3">
              <span>{selectedRoom.availableBeds} available of {selectedRoom.capacity} beds</span>
              <span>Floor {selectedRoom.floor}</span>
              {selectedRoom.occupancyType && <span>{selectedRoom.occupancyType} Sharing</span>}
            </div>

            {selectedRoom.rentAmount && selectedRoom.rentAmount > 0 && (
              <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                <div className="flex justify-between font-semibold text-slate-900">
                  <span>Monthly Rent:</span>
                  <span>₹{selectedRoom.rentAmount.toLocaleString()}</span>
                </div>
                {selectedRoom.depositAmount && selectedRoom.depositAmount > 0 && (
                  <div className="flex justify-between text-xs text-slate-600 mt-1">
                    <span>Security Deposit:</span>
                    <span>₹{selectedRoom.depositAmount.toLocaleString()} ({selectedRoom.depositBasis ?? 'PER_BED'})</span>
                  </div>
                )}
              </div>
            )}

            {selectedRoom.amenities && (
              <div className="mt-3 text-xs text-slate-700">
                <strong>Amenities:</strong> {selectedRoom.amenities}
              </div>
            )}

            {selectedRoom.description && (
              <p className="mt-2 text-xs text-slate-600 italic">
                &ldquo;{selectedRoom.description}&rdquo;
              </p>
            )}

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const target = selectedRoom;
                  setSelectedRoom(null);
                  setEnquiryTargetRoom(target);
                }}
                className="discovery-button primary flex-1 font-bold flex items-center justify-center gap-1.5"
              >
                <MessageSquare size={15} /> Enquire Now
              </button>
              <Link className="discovery-button secondary flex-1 text-center font-bold" to={`/rooms/${selectedRoom.id}`}>
                View Full Room Details &rarr;
              </Link>
            </div>
            <div className="mt-2 text-center">
              <Link className="text-xs text-slate-500 hover:text-primary-700 transition underline" to={`/hostels/${selectedRoom.hostelId}`}>
                Browse entire {selectedRoom.hostelName} property &rarr;
              </Link>
            </div>
          </section>
        </div>
      )}

      {/* Persistent Enquiry Submission Dialog */}
      <EnquiryModal
        isOpen={enquiryTargetRoom != null}
        onClose={() => setEnquiryTargetRoom(null)}
        room={enquiryTargetRoom}
      />
    </div>
  );
}

function EmptyResults({ message, onClear }: { message: string; onClear: () => void }) {
  return (
    <div className="discovery-empty">
      <span aria-hidden="true" className="discovery-empty-icon inline-flex items-center justify-center text-primary-600">
        <Building2 size={36} strokeWidth={1.8} />
      </span>
      <h3>{message.includes('No stays') ? 'No stays found' : 'No matching listings'}</h3>
      <p>{message.includes('No stays') ? 'Try changing your search or filters.' : message}</p>
      <button type="button" className="discovery-button secondary" onClick={onClear}>
        Clear filters
      </button>
    </div>
  );
}
