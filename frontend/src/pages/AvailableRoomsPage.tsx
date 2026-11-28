import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  BedDouble,
  Check,
  Heart,
  Mail,
  MapPin,
  Search,
  SearchX,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import apiClient from '../services/apiClient';
import type { RoomListing } from '../types';
import EnquiryModal, { type RoomEnquiryTarget } from '../components/EnquiryModal';
import CustomSelect from '../components/CustomSelect';

import roomPhotoOne from '../assets/hostel/room-single.jpg';
import roomPhotoTwo from '../assets/hostel/room-shared.jpg';
import roomPhotoThree from '../assets/hostel/room-deluxe.jpg';
import roomPhotoFour from '../assets/hostel/room-premium.jpg';

const ROOM_PHOTOS = [roomPhotoOne, roomPhotoTwo, roomPhotoThree, roomPhotoFour];

function cleanAddress(address?: string): string {
  if (!address) return 'Location details available on enquiry';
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

const heroHighlights = [
  { label: 'Live verified vacancies', icon: BedDouble },
  { label: 'Direct owner enquiries', icon: Mail },
  { label: 'Transparent deposit terms', icon: ShieldCheck },
  { label: 'Zero brokerage fees', icon: Tag },
];

export default function AvailableRoomsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState<RoomListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(searchParams.get('search') ?? '');

  // Filter states
  const [occupancyFilter, setOccupancyFilter] = useState<string>('ALL');
  const [budgetFilter, setBudgetFilter] = useState<string>('ALL');
  const [floorFilter, setFloorFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('DEFAULT');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Enquiry Modal Target
  const [enquiryTargetRoom, setEnquiryTargetRoom] = useState<RoomEnquiryTarget | null>(null);

  // Favorites
  const [favoriteIds, setFavoriteIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('hostelhub:room_favorites') ?? '[]') as number[];
    } catch {
      return [];
    }
  });

  const loadRooms = async (silent = false) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const { data } = await apiClient.get<RoomListing[]>('/api/discovery/rooms');
      // Strictly filter to ONLY AVAILABLE ROOMS (vacancies > 0)
      const availableOnly = (data || []).filter((r) => r.availableBeds > 0);
      setRooms(availableOnly);
    } catch {
      if (!silent) {
        setRooms([]);
        setError('We could not load available rooms right now. Check your connection and try again.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    document.title = 'Available Rooms & Vacancies | HostelHub';
    const metaDescription = document.querySelector('meta[name="description"]');
    metaDescription?.setAttribute(
      'content',
      'Discover verified live student room vacancies across approved hostels. Zero brokerage, instant admission enquiries.'
    );
    void loadRooms();
    const refreshSilently = () => {
      if (document.visibilityState === 'visible') {
        void loadRooms(true);
      }
    };
    window.addEventListener('focus', refreshSilently);
    document.addEventListener('visibilitychange', refreshSilently);
    return () => {
      window.removeEventListener('focus', refreshSilently);
      document.removeEventListener('visibilitychange', refreshSilently);
    };
  }, []);

  useEffect(() => {
    setQuery(searchParams.get('search') ?? '');
  }, [searchParams]);

  useEffect(() => {
    localStorage.setItem('hostelhub:room_favorites', JSON.stringify(favoriteIds));
  }, [favoriteIds]);

  const toggleFavorite = (id: number) => {
    setFavoriteIds((current) =>
      current.includes(id) ? current.filter((favId) => favId !== id) : [...current, id]
    );
  };

  const updateSearch = (value: string) => {
    setQuery(value);
    const next = new URLSearchParams(searchParams);
    if (value.trim()) next.set('search', value.trim());
    else next.delete('search');
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    updateSearch('');
    setOccupancyFilter('ALL');
    setBudgetFilter('ALL');
    setFloorFilter('ALL');
    setSortBy('DEFAULT');
    setFavoritesOnly(false);
  };

  const hasActiveFilters =
    Boolean(query.trim()) ||
    occupancyFilter !== 'ALL' ||
    budgetFilter !== 'ALL' ||
    floorFilter !== 'ALL' ||
    sortBy !== 'DEFAULT' ||
    favoritesOnly;

  // Filtered and sorted available rooms
  const filteredRooms = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return rooms
      .filter((room) => {
        // Double guard: only available rooms
        if (!room.availableBeds || room.availableBeds <= 0) return false;

        // Text search across room number, hostel name, address, and amenities
        if (normalizedQuery) {
          const matchTarget = `${room.roomNumber} ${room.hostelName} ${room.hostelAddress} ${room.amenities ?? ''}`.toLowerCase();
          if (!matchTarget.includes(normalizedQuery)) return false;
        }

        // Favorites only
        if (favoritesOnly && !favoriteIds.includes(room.id)) return false;

        // Occupancy filter
        if (occupancyFilter !== 'ALL') {
          if (occupancyFilter === '1P' && room.capacity !== 1 && room.occupancyType !== '1P') return false;
          if (occupancyFilter === '2P' && room.capacity !== 2 && room.occupancyType !== '2P') return false;
          if (occupancyFilter === '3P' && room.capacity !== 3 && room.occupancyType !== '3P') return false;
          if (occupancyFilter === '4P' && room.capacity < 4 && room.occupancyType !== '4P') return false;
        }

        // Budget filter
        if (budgetFilter !== 'ALL') {
          const maxBudget = Number(budgetFilter);
          if (room.rentAmount && room.rentAmount > maxBudget) return false;
        }

        // Floor filter
        if (floorFilter !== 'ALL') {
          const targetFloor = Number(floorFilter);
          if (targetFloor === 3) {
            if (room.floor < 3) return false;
          } else if (room.floor !== targetFloor) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'PRICE_ASC') return (a.rentAmount || 0) - (b.rentAmount || 0);
        if (sortBy === 'PRICE_DESC') return (b.rentAmount || 0) - (a.rentAmount || 0);
        if (sortBy === 'VACANCY_DESC') return b.availableBeds - a.availableBeds;
        if (sortBy === 'FLOOR_ASC') return a.floor - b.floor;
        return a.id - b.id;
      });
  }, [budgetFilter, favoriteIds, favoritesOnly, floorFilter, occupancyFilter, query, rooms, sortBy]);

  return (
    <div className="hostel-discovery-page pb-20">
      {/* ── Room Discovery Hero (Mirrors HostelsPage Hero Structure) ── */}
      <section className="hostel-discovery-hero">
        <div className="hostel-discovery-shell">
          <div className="hostel-discovery-grid">
            <div className="hostel-copy-block">
              <span className="hostel-trust-pill">
                <span className="hostel-trust-dot inline-flex items-center justify-center">
                  <Check size={11} strokeWidth={2.5} />
                </span>
                Verified Room Inventory
              </span>
              <h1>
                Find an Available <span>Room</span> for your student life
              </h1>
              <p>
                Browse verified live room vacancies, compare rental terms, and contact property management directly.
                Only approved rooms with immediate available beds are listed here.
              </p>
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
                  src={roomPhotoThree}
                  alt="Verified Student Accommodation Room"
                  className="w-full h-[320px] sm:h-[400px] object-cover rounded-[24px] transition-transform duration-700 hover:scale-[1.02]"
                />
                {/* Aside Floating Verified Badge */}
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[420px] flex items-center gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-[#D9C9AA] shadow-xl pointer-events-none">
                  <span className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#FDF2F4] border border-[#F4DCDD] text-[#7F011F] shrink-0">
                    <BedDouble size={22} strokeWidth={2.2} />
                  </span>
                  <div className="flex flex-col">
                    <strong className="text-sm sm:text-base font-bold text-[#2D1720]">Direct Admission Booking</strong>
                    <span className="text-xs sm:text-sm font-semibold text-[#7F011F]">Zero broker commission &bull; Verified live vacancies</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Search & Filter Panel ───────────────────────────── */}
      <div className="hostel-filter-panel mt-6 sm:mt-8 mb-6">
        <div className="rooms-filter-card bg-white rounded-2xl border border-[#D9C9AA] shadow-xl p-4 sm:p-5 flex flex-col gap-3.5 w-full">
          {/* Top Search Bar */}
          <div className="flex flex-col sm:flex-row items-stretch gap-3 w-full">
            <div className="relative flex-1 flex items-center">
              <span className="absolute left-4 text-[#7F011F] pointer-events-none" aria-hidden="true">
                <Search size={19} />
              </span>
              <input
                type="search"
                value={query}
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Search by room number, hostel name, or locality..."
                aria-label="Search available rooms"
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

            <button
              type="button"
              onClick={() => {
                document.getElementById('available-rooms-catalog')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-3.5 bg-[#7F011F] hover:bg-[#650019] text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Search size={16} />
              <span>Search Rooms</span>
            </button>
          </div>

          {/* Quick Filter Row */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-3 border-t border-[#D9C9AA]/50 w-full text-xs">
            {/* Occupancy Filter */}
            <CustomSelect
              variant="filter"
              fullWidth={false}
              prefix={<span className="font-bold text-[#66545A] tracking-wide uppercase text-[10px]">Sharing:</span>}
              value={occupancyFilter}
              onChange={setOccupancyFilter}
              ariaLabel="Filter by sharing type"
              options={[
                { value: 'ALL', label: 'All Sharing Types' },
                { value: '1P', label: 'Single Room (1 Bed)' },
                { value: '2P', label: '2P Double Sharing' },
                { value: '3P', label: '3P Triple Sharing' },
                { value: '4P', label: '4P+ Multi Sharing' },
              ]}
            />

            {/* Budget Filter */}
            <CustomSelect
              variant="filter"
              fullWidth={false}
              prefix={<span className="font-bold text-[#66545A] tracking-wide uppercase text-[10px]">Max Rent:</span>}
              value={budgetFilter}
              onChange={setBudgetFilter}
              ariaLabel="Filter by max rent"
              options={[
                { value: 'ALL', label: 'Any Budget' },
                { value: '5000', label: 'Up to ₹5,000 /mo' },
                { value: '7000', label: 'Up to ₹7,000 /mo' },
                { value: '10000', label: 'Up to ₹10,000 /mo' },
                { value: '15000', label: 'Up to ₹15,000 /mo' },
              ]}
            />

            {/* Floor Filter */}
            <CustomSelect
              variant="filter"
              fullWidth={false}
              prefix={<span className="font-bold text-[#66545A] tracking-wide uppercase text-[10px]">Floor:</span>}
              value={floorFilter}
              onChange={setFloorFilter}
              ariaLabel="Filter by floor"
              options={[
                { value: 'ALL', label: 'All Floors' },
                { value: '1', label: 'Floor 1' },
                { value: '2', label: 'Floor 2' },
                { value: '3', label: 'Floor 3+' },
              ]}
            />

            {/* Sort Filter */}
            <CustomSelect
              variant="filter"
              fullWidth={false}
              prefix={<span className="font-bold text-[#66545A] tracking-wide uppercase text-[10px]">Sort:</span>}
              value={sortBy}
              onChange={setSortBy}
              ariaLabel="Sort available rooms"
              options={[
                { value: 'DEFAULT', label: 'Recommended' },
                { value: 'PRICE_ASC', label: 'Rent: Low to High' },
                { value: 'PRICE_DESC', label: 'Rent: High to Low' },
                { value: 'VACANCY_DESC', label: 'Most Vacancies First' },
                { value: 'FLOOR_ASC', label: 'Floor: Low to High' },
              ]}
            />

            {/* Favorites Toggle */}
            <label className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors cursor-pointer select-none ml-auto text-xs ${
              favoritesOnly
                ? 'bg-[#FDF2F4] border-[#7F011F]/30 text-[#7F011F] font-bold'
                : 'bg-[#FAF5EB] border-[#D9C9AA]/70 text-[#2D1720] font-medium hover:border-[#D9C9AA]'
            }`}>
              <input
                type="checkbox"
                checked={favoritesOnly}
                onChange={(e) => setFavoritesOnly(e.target.checked)}
                className="sr-only"
              />
              <Heart size={14} className={favoritesOnly ? 'text-[#7F011F] fill-[#7F011F]' : 'text-slate-400'} />
              <span>Saved Only</span>
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-bold text-[#7F011F] hover:bg-[#FDF2F4] px-2.5 py-1 rounded-lg border border-[#7F011F]/20 hover:border-[#7F011F]/40 transition"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Room Listing Section ────────────────────────────── */}
      <section className="hostel-listing-section" id="available-rooms-catalog">
        <div className="hostel-listing-header">
          <div>
            <p className="hostel-kicker">Live Vacancies</p>
            <h2>Available Rooms</h2>
          </div>
          <span className="hostel-view-all-link">
            {filteredRooms.length} available room{filteredRooms.length === 1 ? '' : 's'}
          </span>
        </div>
        <p className="hostel-subtitle">
          Displaying verified rooms with immediate bed vacancies across approved partner hostels.
        </p>

        {loading ? (
          <div className="hostel-card-grid">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="hostel-card skeleton-card h-96" aria-label="Loading available rooms" />
            ))}
          </div>
        ) : error ? (
          <div className="hostel-state-card">
            <div className="hostel-state-icon inline-flex items-center justify-center text-amber-600">
              <AlertCircle size={28} />
            </div>
            <h3>Room listings currently unavailable</h3>
            <p>{error}</p>
            <button type="button" className="hostel-state-button mt-4" onClick={() => void loadRooms()}>
              Retry
            </button>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="hostel-state-card hostel-empty-state">
            <div className="hostel-state-icon inline-flex items-center justify-center text-primary-600">
              <SearchX size={28} />
            </div>
            <h3>{rooms.length ? 'No rooms match your filters' : 'No available rooms currently listed'}</h3>
            <p>
              {rooms.length
                ? 'Try broadening your rent budget or selecting another occupancy type.'
                : 'All rooms across hostels are currently occupied or being prepared for admission.'}
            </p>
            {hasActiveFilters && (
              <button type="button" className="hostel-state-button mt-2" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredRooms.map((room, index) => {
              const isFavorite = favoriteIds.includes(room.id);
              const occupancyLabel = room.occupancyType ? `${room.occupancyType} Sharing` : `${room.capacity} Beds`;

              return (
                <article
                  key={room.id}
                  className="group flex flex-col overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary-300/80"
                >
                  {/* Photo Container */}
                  <Link to={`/rooms/${room.id}`} className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 block">
                    <img
                      src={room.imageUrl || ROOM_PHOTOS[index % ROOM_PHOTOS.length]}
                      alt={`Available Room ${room.roomNumber} at ${room.hostelName}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-60" />

                    {/* Verified chip */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-emerald-800 shadow-sm border border-emerald-100">
                      <ShieldCheck size={13} className="text-emerald-600" />
                      Verified Room
                    </div>

                    {/* Favorite Button */}
                    <button
                      type="button"
                      aria-label={isFavorite ? `Remove Room ${room.roomNumber} from saved` : `Save Room ${room.roomNumber}`}
                      onClick={(e) => {
                        e.preventDefault();
                        toggleFavorite(room.id);
                      }}
                      className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all shadow-sm ${
                        isFavorite
                          ? 'bg-rose-50 text-rose-600 border border-rose-200 scale-105'
                          : 'bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white border border-white/60'
                      }`}
                    >
                      <Heart size={15} className={isFavorite ? 'fill-rose-500 text-rose-500' : ''} />
                    </button>

                    {/* Live Bed Vacancy Pill (No Emojis!) */}
                    <div className="absolute bottom-3 left-3 flex items-center rounded-full bg-slate-950/80 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-white border border-white/10">
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse mr-1.5" />
                      {room.availableBeds} of {room.capacity} beds available
                    </div>

                    <div className="absolute bottom-3 right-3 rounded-lg bg-white/90 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-slate-800">
                      Floor {room.floor}
                    </div>
                  </Link>

                  {/* Body Content */}
                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md border border-primary-100">
                          {occupancyLabel}
                        </span>
                        {room.rentAmount && room.rentAmount > 0 && (
                          <span className="text-base font-extrabold text-slate-900">
                            ₹{room.rentAmount.toLocaleString('en-IN')}{' '}
                            <span className="font-normal text-xs text-slate-500">/mo</span>
                          </span>
                        )}
                      </div>

                      <Link to={`/rooms/${room.id}`} className="block mt-2.5">
                        <h3 className="font-bold text-lg text-slate-900 group-hover:text-primary-700 transition-colors">
                          Room {room.roomNumber}
                        </h3>
                      </Link>

                      <Link
                        to={`/hostels/${room.hostelId}`}
                        className="text-xs font-semibold text-slate-600 hover:text-primary-700 transition mt-0.5 block"
                      >
                        {room.hostelName}
                      </Link>

                      <div className="mt-2 flex items-start gap-1.5 text-xs text-slate-500">
                        <MapPin size={15} className="text-primary-600 shrink-0 mt-0.5" strokeWidth={2} />
                        <span className="line-clamp-1">{cleanAddress(room.hostelAddress)}</span>
                      </div>

                      {room.depositAmount && room.depositAmount > 0 && (
                        <p className="mt-2.5 text-xs text-slate-600">
                          Security Deposit: <strong>₹{room.depositAmount.toLocaleString('en-IN')}</strong> ({room.depositBasis ?? 'PER_BED'})
                        </p>
                      )}

                      {/* Amenities chips */}
                      {room.amenities && (
                        <div className="mt-3 flex flex-wrap gap-1 text-[11px] text-slate-600">
                          {room.amenities.split(',').slice(0, 3).map((a, i) => (
                            <span key={i} className="rounded-md bg-slate-100 px-2 py-0.5">
                              {a.trim()}
                            </span>
                          ))}
                          {room.amenities.split(',').length > 3 && (
                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-400">
                              +{room.amenities.split(',').length - 3} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Footer */}
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <Link
                        to={`/rooms/${room.id}`}
                        className="text-xs font-bold text-primary-700 hover:text-primary-900 transition flex items-center gap-1"
                      >
                        Room Details &rarr;
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          setEnquiryTargetRoom({
                            id: room.id,
                            roomNumber: room.roomNumber,
                            floor: room.floor,
                            capacity: room.capacity,
                            availableBeds: room.availableBeds,
                            occupancyType: room.occupancyType,
                            hostelId: room.hostelId,
                            hostelName: room.hostelName,
                            hostelAddress: room.hostelAddress,
                            rentAmount: room.rentAmount,
                            depositAmount: room.depositAmount,
                            depositBasis: room.depositBasis,
                            imageUrl: room.imageUrl,
                            amenities: room.amenities,
                            description: room.description,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-primary-800 hover:shadow"
                      >
                        <Mail size={13} /> Enquire Now
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ── Student Booking Assistance Banner ─────────────────── */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 mt-16">
        <div className="rounded-3xl bg-white border border-slate-200/90 p-8 sm:p-10 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-700">
              HostelHub Student Support
            </span>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">Need help finding the right room?</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Every room listed on HostelHub is independently verified for capacity, safety, and hygiene. Send an
              enquiry to negotiate rent or request a guided visit before committing.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/hostels"
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
            >
              Browse By Hostels
            </Link>
            <Link
              to="/about"
              className="rounded-xl bg-primary-700 px-5 py-3 text-xs font-bold text-white shadow-sm hover:bg-primary-800 transition"
            >
              How Booking Works &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryTargetRoom != null}
        onClose={() => setEnquiryTargetRoom(null)}
        room={enquiryTargetRoom}
      />
    </div>
  );
}
