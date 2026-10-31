import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  BedDouble,
  MapPin,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import apiClient from '../services/apiClient';
import EnquiryModal, { type RoomEnquiryTarget } from '../components/EnquiryModal';
import hostelPhoto from '../assets/hostelpage/hostel-card-1.jpg';
import roomPhoto from '../assets/hostel/room-single.jpg';

type HostelListing = { id: number; name: string; address: string };

interface RoomListing {
  id: number;
  roomNumber: string;
  floor: number;
  capacity: number;
  occupiedBeds: number;
  availableBeds: number;
  hostelId: number;
  hostelName: string;
  hostelAddress: string;
  occupancyType: string;
  rentAmount: number;
  depositAmount: number;
  currency: string;
  depositBasis: string;
  amenities?: string;
  description?: string;
  imageUrl?: string;
}

export default function HostelDetailsPage() {
  const { id } = useParams();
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
        setRooms(roomsRes.data || []);
      } catch {
        setError('We couldn\'t load this hostel right now.');
      } finally {
        setLoading(false);
      }
    };

    void fetchHostelData();
  }, [id]);

  if (loading) {
    return (
      <div className="hostel-detail-page">
        <div className="hostel-detail-loading">Loading hostel details…</div>
      </div>
    );
  }

  if (error || !hostel) {
    return (
      <div className="hostel-detail-page">
        <div className="hostel-state-card">
          <div className="hostel-state-icon inline-flex items-center justify-center text-amber-600">
            <AlertCircle size={28} />
          </div>
          <h3>{error ?? 'Hostel not found.'}</h3>
          <p>Please try another hostel or go back to the listing page.</p>
          <Link to="/hostels" className="hostel-state-button">
            Back to Hostels
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="hostel-detail-page">
      <section className="hostel-detail-hero">
        <div className="hostel-detail-backlink">
          <Link to="/hostels" className="inline-flex items-center gap-1.5 hover:text-primary-800 transition-colors">
            <ArrowLeft size={16} /> Back to Hostels
          </Link>
        </div>

        <div className="hostel-detail-grid">
          <div className="hostel-detail-image-wrap">
            <img src={hostelPhoto} alt={`Photo of ${hostel.name}`} />
          </div>

          <div className="hostel-detail-info">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
              <ShieldCheck size={14} className="text-emerald-600" />
              Verified Property
            </span>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900 tracking-tight">{hostel.name}</h1>
            <p className="hostel-detail-address flex items-center gap-1.5 mt-2 text-slate-600 text-sm">
              <MapPin size={16} className="text-primary-700 shrink-0" />
              {hostel.address}
            </p>

            <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-slate-700">
              <span className="rounded-md bg-secondary-50 border border-secondary-200/80 px-2.5 py-1">
                High-Speed Wi-Fi
              </span>
              <span className="rounded-md bg-secondary-50 border border-secondary-200/80 px-2.5 py-1">
                24/7 Security &amp; CCTV
              </span>
              <span className="rounded-md bg-secondary-50 border border-secondary-200/80 px-2.5 py-1">
                Dining &amp; Clean Water
              </span>
            </div>

            <div className="hostel-detail-contact mt-6">
              <p>Explore live vacancies below and submit an enquiry directly to the property management.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Available Rooms Section */}
      <section className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-700">Live Inventory</span>
            <h2 className="text-2xl font-bold text-slate-900 mt-0.5">Available Rooms &amp; Vacancies</h2>
            <p className="text-xs text-slate-500 mt-1">
              Select an eligible room below to enquire directly for admission and negotiate rent terms.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
            {rooms.length} room type{rooms.length === 1 ? '' : 's'} listed
          </span>
        </div>

        {rooms.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500 space-y-3">
            <BedDouble size={36} className="mx-auto text-slate-300" />
            <p className="font-semibold text-slate-800">No rooms currently published for this hostel.</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Please check back soon or browse other approved hostels across the platform.
            </p>
            <Link to="/rooms" className="btn-primary inline-flex px-5 py-2.5 text-xs font-semibold shadow-xs">
              Explore All Rooms &rarr;
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room) => {
              const isAvailable = room.availableBeds > 0;

              return (
                <div
                  key={room.id}
                  className="group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-200/90 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:border-primary-300"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <img
                      src={room.imageUrl || roomPhoto}
                      alt={`Room ${room.roomNumber}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold shadow-xs">
                      <BedDouble size={13} className="text-primary-700" />
                      {room.availableBeds} of {room.capacity} beds available
                    </div>
                  </div>

                  <div className="p-5 flex flex-col flex-1 justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md">
                          {room.occupancyType ? `${room.occupancyType} Sharing` : `${room.capacity} Beds`}
                        </span>
                        {room.rentAmount > 0 && (
                          <span className="text-sm font-bold text-slate-900">
                            ₹{room.rentAmount.toLocaleString()} <span className="font-normal text-xs text-slate-500">/mo</span>
                          </span>
                        )}
                      </div>

                      <h3 className="mt-2.5 font-bold text-lg text-slate-900 group-hover:text-primary-700 transition">
                        Room {room.roomNumber}
                      </h3>
                      <p className="text-xs text-slate-500">Floor {room.floor}</p>

                      {room.depositAmount > 0 && (
                        <p className="mt-2 text-xs text-slate-600">
                          Security Deposit: <strong>₹{room.depositAmount.toLocaleString()}</strong> ({room.depositBasis})
                        </p>
                      )}

                      {room.amenities && (
                        <p className="mt-2 text-[11px] text-slate-500 line-clamp-1">
                          Amenities: {room.amenities}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">
                        {isAvailable ? 'Vacancies Live' : 'Fully Booked'}
                      </span>
                      {isAvailable ? (
                        <button
                          type="button"
                          onClick={() => setEnquiryTargetRoom(room)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-primary-700 hover:shadow"
                        >
                          <MessageSquare size={13} /> Enquire Now
                        </button>
                      ) : (
                        <span className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-500">
                          Unavailable
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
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
