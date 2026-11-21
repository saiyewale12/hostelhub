import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  DoorOpen,
  FileCheck,
  Flame,
  Info,
  Laptop,
  Layers,
  Lock,
  MapPin,
  MessageSquare,
  Share2,
  ShieldCheck,
  Sparkles,
  Utensils,
  Wifi,
  Wind,
  Zap,
} from 'lucide-react';
import apiClient from '../services/apiClient';
import type { RoomListing } from '../types';
import EnquiryModal, { type RoomEnquiryTarget } from '../components/EnquiryModal';

// High-resolution photography assets
import singlePhoto from '../assets/hostel/room-single.jpg';
import sharedPhoto from '../assets/hostel/room-shared.jpg';
import deluxePhoto from '../assets/hostel/room-deluxe.jpg';
import premiumPhoto from '../assets/hostel/room-premium.jpg';
import buildingPhoto from '../assets/hostel/hero-hostel-building.jpg';

function cleanAddress(addr?: string): string {
  if (!addr) return 'Location details available on admission enquiry';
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

export default function RoomDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [room, setRoom] = useState<RoomListing | null>(null);
  const [siblingRooms, setSiblingRooms] = useState<RoomListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  useEffect(() => {
    const fetchRoom = async () => {
      if (!id) return;
      setLoading(true);
      setError(null);

      try {
        const { data: roomData } = await apiClient.get<RoomListing>(`/api/discovery/rooms/${id}`);
        setRoom(roomData);

        // Fetch sibling rooms from the same hostel
        if (roomData.hostelId) {
          try {
            const { data: hostelRooms } = await apiClient.get<RoomListing[]>(
              `/api/discovery/hostels/${roomData.hostelId}/rooms`
            );
            setSiblingRooms(hostelRooms.filter((r) => r.id !== roomData.id));
          } catch {
            // Sibling fetch is optional
            setSiblingRooms([]);
          }
        }
      } catch (err) {
        setError('Room details could not be found or this room is currently unlisted.');
      } finally {
        setLoading(false);
      }
    };

    void fetchRoom();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const handleCopyLink = () => {
    void navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-200 border-t-primary-700" />
        <p className="mt-4 text-base font-semibold text-slate-700">Loading verified room details…</p>
        <p className="text-xs text-slate-500">Checking live occupancy and vacancy status</p>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="h-16 w-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200">
          <AlertCircle size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{error || 'Room Not Available'}</h1>
        <p className="mt-2 text-sm text-slate-600 max-w-md">
          This room may have been occupied or is undergoing private inventory update. You can browse other available rooms
          or return to the home screen.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            to="/rooms"
            className="rounded-xl bg-primary-700 px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-primary-800"
          >
            Explore Live Rooms
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // Gallery photo list
  const photos = [
    room.imageUrl || (room.capacity === 1 ? singlePhoto : sharedPhoto),
    deluxePhoto,
    premiumPhoto,
    buildingPhoto,
  ];

  const isAvailable = room.availableBeds > 0;
  const occupancyLabel = room.occupancyType ? `${room.occupancyType} Sharing` : `${room.capacity} Bed Sharing`;

  // Parse custom amenities or fallback to standard verified student amenities
  const amenityList = room.amenities
    ? room.amenities.split(',').map((a) => a.trim()).filter(Boolean)
    : ['High-Speed Wi-Fi', 'Attached Bathroom', 'Air Conditioning', 'Study Desk', 'Individual Cupboard', 'Power Backup'];

  const enquiryTarget: RoomEnquiryTarget = {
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
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      {/* ── Breadcrumbs & Sub-nav ────────────────────────────── */}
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
            <Link to={`/hostels/${room.hostelId}`} className="hover:text-primary-700 transition truncate max-w-[160px] sm:max-w-none">
              {room.hostelName}
            </Link>
            <span>/</span>
            <span className="font-semibold text-slate-900">Room {room.roomNumber}</span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-slate-300 transition"
              title="Share Room Link"
            >
              {copiedLink ? (
                <>
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  <span className="text-emerald-700">Link Copied!</span>
                </>
              ) : (
                <>
                  <Share2 size={13} />
                  <span>Share</span>
                </>
              )}
            </button>
            <Link
              to={`/hostels/${room.hostelId}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 transition"
            >
              <ArrowLeft size={13} />
              <span>Hostel Info</span>
            </Link>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* ── Top Room Identity Header ──────────────────────────── */}
        <section className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
                <ShieldCheck size={14} className="text-emerald-600" />
                Verified Student Room
              </span>
              <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-800 border border-primary-200/80">
                {occupancyLabel}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                Floor {room.floor}
              </span>
              {isAvailable ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100/90 px-3 py-1 text-xs font-bold text-emerald-900">
                  <span className="h-2 w-2 rounded-full bg-emerald-600 animate-pulse" />
                  {room.availableBeds} of {room.capacity} Beds Available
                </span>
              ) : (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                  Fully Occupied
                </span>
              )}
            </div>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Room {room.roomNumber} &bull; <span className="font-semibold text-slate-700">{room.hostelName}</span>
            </h1>

            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
              <MapPin size={16} className="shrink-0 text-primary-600" />
              <span>{cleanAddress(room.hostelAddress)}</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Monthly Rent</span>
              <div className="text-2xl font-black text-slate-900">
                ₹{room.rentAmount.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-slate-500"> / bed / mo</span>
              </div>
            </div>
            {isAvailable && (
              <button
                type="button"
                onClick={() => setEnquiryModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-primary-700 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-primary-800 hover:shadow-lg active:scale-95"
              >
                <MessageSquare size={16} /> Enquire for Admission
              </button>
            )}
          </div>
        </section>

        {/* ── Visual Media Showcase ────────────────────────────── */}
        <section className="mb-10 grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 overflow-hidden rounded-3xl bg-slate-900 border border-slate-200/80 shadow-md relative group aspect-[16/10]">
            <img
              src={photos[selectedPhotoIndex]}
              alt={`Room ${room.roomNumber} view`}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-102"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />

            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between pointer-events-none">
              <div className="rounded-xl bg-slate-950/70 backdrop-blur-md px-3.5 py-2 text-white border border-white/10">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Live Visual Tour</p>
                <p className="text-sm font-semibold">Room {room.roomNumber} &bull; Photo {selectedPhotoIndex + 1} of {photos.length}</p>
              </div>

              <span className="rounded-xl bg-white/90 backdrop-blur-md px-3 py-1.5 text-xs font-bold text-slate-800 shadow-sm border border-white">
                Zero Brokerage Direct Listing
              </span>
            </div>
          </div>

          {/* Thumbnails Column */}
          <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-3">
            {photos.map((photo, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedPhotoIndex(idx)}
                className={`relative overflow-hidden rounded-2xl border-2 transition-all duration-200 aspect-[16/10] lg:aspect-auto lg:h-[120px] text-left group ${
                  selectedPhotoIndex === idx
                    ? 'border-primary-600 shadow-md ring-2 ring-primary-300/60'
                    : 'border-slate-200 hover:border-slate-300 opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={photo}
                  alt={`Thumbnail ${idx + 1}`}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute bottom-2 left-2 rounded-md bg-slate-950/80 px-2 py-0.5 text-[10px] font-bold text-white">
                  {idx === 0 ? 'Main Bedroom' : idx === 1 ? 'Study Corner' : idx === 2 ? 'Bed Setup' : 'Premises'}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ── Two Column Details Grid ───────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── Left Column: Comprehensive Room Data (8 Cols) ─── */}
          <div className="lg:col-span-8 space-y-8">
            {/* Quick Specs Cards */}
            <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                Key Room Specifications
              </h2>
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
                  <div className="flex items-center gap-2 text-primary-700">
                    <BedDouble size={20} />
                    <span className="text-xs font-bold uppercase tracking-wider">Occupancy</span>
                  </div>
                  <p className="mt-2 text-base font-extrabold text-slate-900">{occupancyLabel}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{room.capacity} total capacity</p>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
                  <div className="flex items-center gap-2 text-primary-700">
                    <Layers size={20} />
                    <span className="text-xs font-bold uppercase tracking-wider">Floor</span>
                  </div>
                  <p className="mt-2 text-base font-extrabold text-slate-900">Floor {room.floor}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Quiet study zone</p>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <CheckCircle2 size={20} />
                    <span className="text-xs font-bold uppercase tracking-wider">Live Vacancy</span>
                  </div>
                  <p className="mt-2 text-base font-extrabold text-emerald-700">{room.availableBeds} Available</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{room.occupiedBeds} occupied</p>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4">
                  <div className="flex items-center gap-2 text-primary-700">
                    <Bath size={20} />
                    <span className="text-xs font-bold uppercase tracking-wider">Washroom</span>
                  </div>
                  <p className="mt-2 text-base font-extrabold text-slate-900">Attached</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Hot water geyser</p>
                </div>
              </div>
            </section>

            {/* Financial Transparency & Rent Breakdown */}
            <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-slate-900">
                  Financial Terms &amp; Security Deposit
                </h2>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                  100% Refundable Deposit
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 p-5 bg-gradient-to-br from-white to-slate-50/60">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Monthly Base Rent</span>
                  <div className="mt-1 text-3xl font-extrabold text-slate-900">
                    ₹{room.rentAmount.toLocaleString('en-IN')}
                    <span className="text-xs font-normal text-slate-500"> / month</span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      High-speed Wi-Fi internet included
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      Daily housekeeping &amp; garbage disposal
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      24/7 RO drinking water &amp; maintenance
                    </li>
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5 bg-gradient-to-br from-white to-slate-50/60">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Security Deposit</span>
                  <div className="mt-1 text-3xl font-extrabold text-slate-900">
                    ₹{room.depositAmount.toLocaleString('en-IN')}
                    <span className="text-xs font-normal text-slate-500"> ({room.depositBasis ?? 'PER_BED'})</span>
                  </div>
                  <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      Refunded upon check-out as per terms
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      Standard 30-day notice period policy
                    </li>
                    <li className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      Recorded digitally in HostelHub ledger
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-amber-50/80 border border-amber-200/70 p-4 flex items-start gap-3 text-xs text-amber-900">
                <Info size={18} className="text-amber-700 shrink-0 mt-0.5" />
                <p>
                  <strong>Deposit Negotiation:</strong> Students can discuss personalized payment installments or terms
                  with the property owner directly during the admission enquiry discussion.
                </p>
              </div>
            </section>

            {/* In-Room Amenities & Features */}
            <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                Room Amenities &amp; Inclusions
              </h2>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {amenityList.map((amenity, idx) => {
                  const lower = amenity.toLowerCase();
                  let IconComp = CheckCircle2;
                  if (lower.includes('wi-fi') || lower.includes('wifi') || lower.includes('internet')) IconComp = Wifi;
                  else if (lower.includes('ac') || lower.includes('air') || lower.includes('cooler')) IconComp = Wind;
                  else if (lower.includes('bath') || lower.includes('washroom')) IconComp = Bath;
                  else if (lower.includes('geyser') || lower.includes('hot water')) IconComp = Flame;
                  else if (lower.includes('desk') || lower.includes('table') || lower.includes('study')) IconComp = Laptop;
                  else if (lower.includes('cupboard') || lower.includes('wardrobe') || lower.includes('lock')) IconComp = Lock;
                  else if (lower.includes('power') || lower.includes('backup') || lower.includes('inverter')) IconComp = Zap;
                  else if (lower.includes('clean') || lower.includes('housekeeping')) IconComp = Sparkles;
                  else if (lower.includes('food') || lower.includes('dining') || lower.includes('mess')) IconComp = Utensils;
                  else if (lower.includes('security') || lower.includes('cctv')) IconComp = ShieldCheck;

                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-3.5 transition hover:bg-white hover:shadow-xs"
                    >
                      <div className="rounded-xl bg-primary-100/70 p-2 text-primary-800">
                        <IconComp size={18} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{amenity}</p>
                        <p className="text-[10px] text-slate-500">Provided in Room</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Room Atmosphere & Description */}
            <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                Room Layout &amp; Living Experience
              </h2>
              <div className="mt-4 text-sm text-slate-600 leading-relaxed space-y-3">
                {room.description ? (
                  <p className="text-slate-700 whitespace-pre-line">{room.description}</p>
                ) : (
                  <p>
                    Room {room.roomNumber} is a spacious, well-lit {occupancyLabel.toLowerCase()} located on Floor {room.floor} of {room.hostelName}.
                    Specially designed for students and working scholars, the room offers high privacy, ergonomic study space,
                    and cross-ventilation. Residents benefit from high-speed fiber internet and quiet study hours.
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="flex items-start gap-2 text-xs text-slate-600">
                    <DoorOpen size={16} className="text-primary-700 shrink-0 mt-0.5" />
                    <span>Individual wooden bed frame with orthopaedic mattress and personal mattress cover.</span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-slate-600">
                    <Lock size={16} className="text-primary-700 shrink-0 mt-0.5" />
                    <span>Personal full-length wardrobe with internal lockbox for valuables.</span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-slate-600">
                    <Laptop size={16} className="text-primary-700 shrink-0 mt-0.5" />
                    <span>Dedicated study desk, reading lamp point, and power sockets.</span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-slate-600">
                    <Wind size={16} className="text-primary-700 shrink-0 mt-0.5" />
                    <span>Large windows ensuring ample fresh air and natural sunlight during study hours.</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Hostel Community Guidelines & Code of Conduct */}
            <section className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
                House Rules &amp; Hostel Policies
              </h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-700">
                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 border border-slate-200/60">
                  <Clock size={18} className="text-primary-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-slate-900">Gate &amp; Entry Timings</h3>
                    <p className="mt-1 text-slate-600">
                      Standard entry by 10:30 PM. Late passes easily requested through warden for exams or project labs.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 border border-slate-200/60">
                  <Compass size={18} className="text-primary-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-slate-900">Quiet Study Hours</h3>
                    <p className="mt-1 text-slate-600">
                      11:00 PM to 6:00 AM observed as quiet hours in residential wings to respect roommates&apos; sleep and study routines.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 border border-slate-200/60">
                  <ShieldCheck size={18} className="text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-slate-900">Clean &amp; Substance-Free</h3>
                    <p className="mt-1 text-slate-600">
                      Strictly 100% tobacco, smoking, and alcohol-free zone. Monitored for student security and health.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-slate-50 p-4 border border-slate-200/60">
                  <FileCheck size={18} className="text-primary-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-slate-900">Visitor Policy</h3>
                    <p className="mt-1 text-slate-600">
                      Parents and registered visitors are welcome in the ground-floor common lounge until 8:00 PM.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ── Right Column: Sticky Action & Property Sidebar (4 Cols) ─── */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">
            {/* Primary Action Card */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-lg">
              <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Monthly Rent</span>
                  <span className="text-3xl font-black text-slate-900">₹{room.rentAmount.toLocaleString('en-IN')}</span>
                  <span className="text-xs text-slate-500 font-normal"> / bed / mo</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-medium text-slate-500 block">Deposit</span>
                  <span className="text-base font-bold text-slate-800">₹{room.depositAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Vacancy status bar */}
              <div className="my-5 rounded-2xl bg-slate-50 p-4 border border-slate-200/70">
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-700">Live Vacancy Status</span>
                  <span className={isAvailable ? 'text-emerald-700' : 'text-amber-700'}>
                    {isAvailable ? `${room.availableBeds} Bed${room.availableBeds > 1 ? 's' : ''} Left` : 'Fully Booked'}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-500"
                    style={{
                      width: `${Math.round(((room.capacity - room.availableBeds) / Math.max(1, room.capacity)) * 100)}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  {room.occupiedBeds} bed{room.occupiedBeds === 1 ? '' : 's'} assigned &bull; {room.capacity} total bed{room.capacity === 1 ? '' : 's'}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {isAvailable ? (
                  <button
                    type="button"
                    onClick={() => setEnquiryModalOpen(true)}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl bg-primary-700 py-3.5 text-sm font-bold text-white shadow-md hover:bg-primary-800 transition active:scale-98"
                  >
                    <MessageSquare size={16} /> Enquire for Admission
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full rounded-2xl bg-slate-200 py-3.5 text-sm font-semibold text-slate-500 cursor-not-allowed"
                  >
                    Currently Fully Booked
                  </button>
                )}

                <Link
                  to={`/hostels/${room.hostelId}`}
                  className="w-full flex items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white py-3 text-xs font-bold text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-slate-400 transition"
                >
                  <Building2 size={15} /> View Entire Hostel &amp; Other Rooms
                </Link>
              </div>

              {/* Assurance Trust Badges */}
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                  <span><strong>Zero Brokerage:</strong> Connect directly with the hostel management</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-primary-700 shrink-0" />
                  <span><strong>Quick Response:</strong> Management replies within 2–4 hours</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileCheck size={16} className="text-primary-700 shrink-0" />
                  <span><strong>Digital Agreement:</strong> Standardized student rental proposals</span>
                </div>
              </div>
            </div>

            {/* Parent Property Overview Card */}
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary-700">Property Details</span>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{room.hostelName}</h3>
              <p className="mt-2 text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                <MapPin size={15} className="shrink-0 text-primary-600 mt-0.5" />
                <span>{cleanAddress(room.hostelAddress)}</span>
              </p>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Need Help?</span>
                <span className="text-xs font-bold text-primary-700">support@hostelhub.local</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Sibling Rooms in Same Hostel ────────────────────── */}
        {siblingRooms.length > 0 && (
          <section className="mt-16 border-t border-slate-200 pt-10">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary-700">Other Inventory</span>
                <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                  More Available Rooms at {room.hostelName}
                </h2>
              </div>
              <Link
                to={`/hostels/${room.hostelId}`}
                className="text-xs font-bold text-primary-700 hover:text-primary-800 transition"
              >
                View all ({siblingRooms.length + 1}) &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {siblingRooms.slice(0, 3).map((sib) => (
                <div
                  key={sib.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md">
                      {sib.occupancyType ? `${sib.occupancyType} Sharing` : `${sib.capacity} Beds`}
                    </span>
                    <span className="text-sm font-extrabold text-slate-900">
                      ₹{sib.rentAmount.toLocaleString('en-IN')}{' '}
                      <span className="text-[10px] font-normal text-slate-500">/mo</span>
                    </span>
                  </div>

                  <h3 className="mt-3 font-bold text-base text-slate-900">Room {sib.roomNumber}</h3>
                  <p className="text-xs text-slate-500">Floor {sib.floor} &bull; {sib.availableBeds} beds available</p>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      to={`/rooms/${sib.id}`}
                      className="text-xs font-bold text-primary-700 hover:underline"
                    >
                      View Details &rarr;
                    </Link>
                    <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {sib.availableBeds > 0 ? 'Vacancies Live' : 'Full'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        room={enquiryTarget}
      />
    </div>
  );
}
