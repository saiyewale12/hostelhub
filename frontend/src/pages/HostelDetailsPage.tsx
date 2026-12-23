import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BedDouble,
  Building2,
  Check,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import apiClient from '../services/apiClient';
import {
  parseHostelAmenities,
  resolveHostelImageUrl,
  type HostelProfile,
} from '../services/hostelService';
import type { RoomListing } from '../types';
import EnquiryModal, { type RoomEnquiryTarget } from '../components/EnquiryModal';

import roomPhoto from '../assets/hostel/room-single.jpg';

type HostelListing = HostelProfile;

function cleanAddress(addr?: string): string {
  if (!addr) return 'Location details available on enquiry';
  const parts = addr
    .split(',')
    .map((p) => p.trim())
    .map((p) => p.replace(/^(State|Dis|Tal|City|pincode)\s*:\s*/i, '').trim())
    .filter(Boolean);

  const unique: string[] = [];
  for (const part of parts) {
    if (!unique.some((u) => u.toLowerCase() === part.toLowerCase())) {
      unique.push(part);
    }
  }
  return unique.join(', ');
}

export default function HostelDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [hostel, setHostel] = useState<HostelListing | null>(null);
  const [rooms, setRooms] = useState<RoomListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [enquiryTargetRoom, setEnquiryTargetRoom] = useState<RoomEnquiryTarget | null>(null);

  useEffect(() => {
    const fetchHostelData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [hostelRes, roomsRes] = await Promise.all([
          apiClient.get<HostelListing>(`/api/discovery/hostels/${id}`),
          apiClient.get<RoomListing[]>(`/api/discovery/hostels/${id}/rooms`).catch(() => ({ data: [] })),
        ]);
        setHostel(hostelRes.data);
        setRooms((roomsRes.data || []).filter((r) => r.availableBeds > 0));
      } catch {
        setError("We couldn't load this hostel right now.");
      } finally {
        setLoading(false);
      }
    };

    void fetchHostelData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-700" />
        <p className="mt-4 text-base font-semibold text-slate-700">Loading hostel details…</p>
        <p className="text-xs text-slate-500">Retrieving verified properties and room inventory</p>
      </div>
    );
  }

  if (error || !hostel) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="h-16 w-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200">
          <AlertCircle size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{error ?? 'Hostel not found.'}</h1>
        <p className="mt-2 text-sm text-slate-600 max-w-md">
          Please try another hostel or go back to the listing directory.
        </p>
        <Link
          to="/hostels"
          className="mt-6 rounded-xl bg-primary-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary-800"
        >
          Back to Hostels
        </Link>
      </div>
    );
  }

  const totalBeds = rooms.reduce((sum, r) => sum + r.capacity, 0);
  const availableBeds = rooms.reduce((sum, r) => sum + r.availableBeds, 0);
  const coverImageUrl = resolveHostelImageUrl(hostel.imageUrl);
  const amenitiesList = parseHostelAmenities(hostel.amenities);

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* ── Breadcrumb Bar ──────────────────────────────────── */}
      <div className="border-b border-slate-200/80 bg-white shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Link to="/" className="hover:text-primary-700 transition">
              Home
            </Link>
            <span>/</span>
            <Link to="/hostels" className="hover:text-primary-700 transition">
              Hostels
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-900 truncate max-w-[200px] sm:max-w-none">{hostel.name}</span>
          </nav>

          <Link
            to="/hostels"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
          >
            <ArrowLeft size={14} /> Back to Hostels
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* ── Hostel Hero Card (Balanced 2-Column Grid) ─────── */}
        <section className="overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-md mb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Column: Image Showcase */}
            <div className="lg:col-span-5 relative aspect-[16/11] lg:aspect-auto overflow-hidden bg-slate-100">
              {coverImageUrl ? (
                <img
                  src={coverImageUrl}
                  alt={`Photo of ${hostel.name}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[260px] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-sand-100 to-secondary-100 text-primary-700/70">
                  <Building2 size={44} strokeWidth={1.6} />
                  <span className="text-xs font-semibold text-slate-600">No cover photo uploaded yet</span>
                </div>
              )}

              <div className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm border border-emerald-200">
                <ShieldCheck size={14} className="text-emerald-600" />
                Verified Property
              </div>
            </div>

            {/* Right Column: Hostel Info & Highlights */}
            <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {hostel.propertyType && (
                    <span className="rounded-md bg-primary-50 px-2.5 py-0.5 text-xs font-bold text-primary-800 border border-primary-200/60">
                      {hostel.propertyType}
                    </span>
                  )}
                  <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {rooms.length} Room Type{rooms.length === 1 ? '' : 's'}
                  </span>
                  {availableBeds > 0 ? (
                    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-600 mr-1.5" />
                      {availableBeds} Vacant Bed{availableBeds === 1 ? '' : 's'} Live
                    </span>
                  ) : (
                    <span className="rounded-md bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
                      Currently Full
                    </span>
                  )}
                </div>

                <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  {hostel.name}
                </h1>

                <p className="mt-2.5 flex items-start gap-2 text-sm text-slate-600 leading-relaxed">
                  <MapPin size={18} className="shrink-0 text-primary-700 mt-0.5" />
                  <span>{cleanAddress(hostel.address)}</span>
                </p>

                {(hostel.phone || hostel.email) && (
                  <div className="mt-3 flex flex-wrap gap-4 text-xs font-medium text-slate-700">
                    {hostel.phone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone size={14} className="text-primary-700" />
                        {hostel.phone}
                      </span>
                    )}
                    {hostel.email && (
                      <span className="inline-flex items-center gap-1.5">
                        <Mail size={14} className="text-primary-700" />
                        {hostel.email}
                      </span>
                    )}
                  </div>
                )}

                {hostel.description && (
                  <div className="mt-4 rounded-2xl bg-secondary-50/70 border border-secondary-200/60 p-4 text-xs leading-relaxed text-slate-700">
                    {hostel.description}
                  </div>
                )}

                {amenitiesList.length > 0 && (
                  <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-semibold text-slate-700">
                    {amenitiesList.map((amenity) => (
                      <div key={amenity} className="flex items-center gap-2 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2">
                        <Check size={14} className="text-primary-700 shrink-0" />
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-slate-500">
                  Capacity: <strong className="text-slate-800">{totalBeds} beds total</strong> across listed rooms
                </div>
                <a
                  href="#rooms-section"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-primary-800 transition"
                >
                  View Available Rooms ({rooms.length}) &darr;
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── Available Rooms Section ───────────────────────────── */}
        <section id="rooms-section" className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-primary-700">Live Inventory</span>
              <h2 className="text-2xl font-bold text-slate-900 mt-0.5">Available Rooms &amp; Vacancies</h2>
              <p className="text-xs text-slate-500 mt-1">
                Click any room to view full specs, amenities, and rent breakdown, or enquire directly.
              </p>
            </div>
            <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-2xs">
              {rooms.length} room type{rooms.length === 1 ? '' : 's'} listed
            </span>
          </div>

          {rooms.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500 space-y-3 shadow-xs">
              <BedDouble size={40} className="mx-auto text-slate-300" />
              <p className="text-base font-bold text-slate-800">No rooms currently published for this hostel.</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                All rooms may be occupied or undergoing verification. Please check back soon or browse other approved
                hostels.
              </p>
              <Link
                to="/rooms"
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary-700 px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-primary-800 transition"
              >
                Explore All Rooms Across Platform &rarr;
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room) => {
                const isAvailable = room.availableBeds > 0;
                const occupancyStr = room.occupancyType ? `${room.occupancyType} Sharing` : `${room.capacity} Beds`;

                return (
                  <article
                    key={room.id}
                    className="group flex flex-col overflow-hidden rounded-3xl bg-white border border-slate-200/90 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary-300"
                  >
                    {/* Room Image */}
                    <Link to={`/rooms/${room.id}`} className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 block">
                      <img
                        src={room.imageUrl || roomPhoto}
                        alt={`Room ${room.roomNumber}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-slate-800 shadow-sm">
                        <BedDouble size={13} className="text-primary-700" />
                        {room.availableBeds} of {room.capacity} beds available
                      </div>
                      <div className="absolute bottom-3 right-3 rounded-lg bg-slate-950/75 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-white">
                        Floor {room.floor}
                      </div>
                    </Link>

                    {/* Room Body */}
                    <div className="p-5 flex flex-col flex-1 justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md border border-primary-100">
                            {occupancyStr}
                          </span>
                          {room.rentAmount > 0 && (
                            <span className="text-base font-extrabold text-slate-900">
                              ₹{room.rentAmount.toLocaleString('en-IN')}{' '}
                              <span className="font-normal text-xs text-slate-500">/mo</span>
                            </span>
                          )}
                        </div>

                        <Link to={`/rooms/${room.id}`} className="block mt-3 group-hover:text-primary-700 transition">
                          <h3 className="font-bold text-lg text-slate-900 group-hover:text-primary-700 transition">
                            Room {room.roomNumber}
                          </h3>
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">Floor {room.floor} &bull; {room.capacity} Bed Capacity</p>

                        {room.depositAmount > 0 && (
                          <p className="mt-2 text-xs text-slate-600">
                            Deposit: <strong>₹{room.depositAmount.toLocaleString('en-IN')}</strong> ({room.depositBasis ?? 'PER_BED'})
                          </p>
                        )}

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

                      {/* Action footer */}
                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                        <Link
                          to={`/rooms/${room.id}`}
                          className="text-xs font-bold text-primary-700 hover:text-primary-900 transition flex items-center gap-1"
                        >
                          View Room Details &rarr;
                        </Link>

                        {isAvailable ? (
                          <button
                            type="button"
                            onClick={() => setEnquiryTargetRoom(room)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-primary-800 hover:shadow"
                          >
                            <MessageSquare size={13} /> Enquire Now
                          </button>
                        ) : (
                          <span className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-500">
                            Occupied
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryTargetRoom != null}
        onClose={() => setEnquiryTargetRoom(null)}
        room={enquiryTargetRoom}
      />
    </div>
  );
}
