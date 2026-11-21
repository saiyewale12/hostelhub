import { useCallback, useEffect, useState, useRef, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, X, Upload, Loader2, Check } from 'lucide-react';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { roomService } from '../services/roomService';
import EnquiryModal, { type RoomEnquiryTarget } from '../components/EnquiryModal';
import CustomSelect from '../components/CustomSelect';
import type {
  Room,
  RoomStatus,
  OccupancyType,
  DepositBasis,
  RoomAllocation,
  AllocationType,
} from '../types';

const POPULAR_AMENITY_SUGGESTIONS = [
  'Wi-Fi',
  'Air Conditioning (AC)',
  'Attached Bathroom',
  'Private Balcony',
  'Study Desk & Chair',
  'Cupboard / Wardrobe',
  'Geyser / Hot Water',
  'Power Backup',
  'Daily Housekeeping',
  'Mess / Meals Included',
];

interface RoomFormState {
  roomNumber: string;
  floor: number;
  capacity: number;
  occupiedBeds: number;
  status: RoomStatus;
  occupancyType: OccupancyType;
  rentAmount: number;
  depositAmount: number;
  currency: string;
  depositBasis: DepositBasis;
  amenities: string;
  description: string;
  imageUrl: string;
  roomTypeName: string;
  draft: boolean;
  physicalQuantity: number;
  roomNumbersText: string;
}

const emptyForm: RoomFormState = {
  roomNumber: '',
  floor: 1,
  capacity: 2,
  occupiedBeds: 0,
  status: 'AVAILABLE',
  occupancyType: '2P',
  rentAmount: 6000,
  depositAmount: 10000,
  currency: 'INR',
  depositBasis: 'PER_BED',
  amenities: 'High-Speed Wi-Fi, Air Conditioning (AC), Attached Bathroom',
  description: '',
  imageUrl: '',
  roomTypeName: '',
  draft: false,
  physicalQuantity: 1,
  roomNumbersText: '',
};

const canManage = (role?: string) =>
  role === 'OWNER' || role === 'ROOM_OWNER' || role === 'WARDEN' || role === 'ADMIN' || role === 'SUPER_ADMIN';

export default function RoomsPage() {
  const { isAuthenticated, user } = useAuth();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | RoomStatus>('ALL');
  const [enquiryTargetRoom, setEnquiryTargetRoom] = useState<RoomEnquiryTarget | null>(null);

  // Form modal
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Room | null>(null);
  const [form, setForm] = useState<RoomFormState>(emptyForm);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Allocation Modal
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [allocations, setAllocations] = useState<RoomAllocation[]>([]);
  const [loadingAllocations, setLoadingAllocations] = useState(false);
  const [allocError, setAllocError] = useState('');
  const [allocOpen, setAllocOpen] = useState(false);

  // New allocation sub-form inside modal
  const [allocType, setAllocType] = useState<AllocationType>('BED');
  const [bedNumber, setBedNumber] = useState<number>(1);
  const [occupantName, setOccupantName] = useState('');
  const [occupantEmail, setOccupantEmail] = useState('');
  const [occupantPhone, setOccupantPhone] = useState('');
  const [checkInDate, setCheckInDate] = useState(new Date().toISOString().split('T')[0]);
  const [agreedRent, setAgreedRent] = useState<number>(6000);
  const [agreedDeposit, setAgreedDeposit] = useState<number>(10000);
  const [agreedBasis, setAgreedBasis] = useState<DepositBasis>('PER_BED');
  const [depositPaid, setDepositPaid] = useState(false);
  const [allocSubmitting, setAllocSubmitting] = useState(false);

  const loadRooms = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await apiClient.get<Room[]>('/api/rooms');
      setRooms(data);
    } catch {
      setError('Rooms could not be loaded. Your account may not have access to this hostel’s inventory.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void loadRooms();
  }, [loadRooms]);

  // Load allocations for a room
  const openAllocationModal = async (room: Room) => {
    setSelectedRoom(room);
    setAllocOpen(true);
    setAllocError('');
    setLoadingAllocations(true);
    setAgreedRent(room.rentAmount ?? 0);
    setAgreedDeposit(room.depositAmount ?? 0);
    setAgreedBasis(room.depositBasis ?? 'PER_BED');
    setOccupantName('');
    setOccupantEmail('');
    setOccupantPhone('');
    setDepositPaid(false);
    setAllocType('BED');

    try {
      const { data } = await apiClient.get<RoomAllocation[]>(`/api/allocations/room/${room.id}`);
      setAllocations(data);
      // Auto-pick first available bed number
      const activeOccupiedBeds = data
        .filter((a) => a.status === 'ACTIVE' && a.bedNumber != null)
        .map((a) => a.bedNumber);
      for (let b = 1; b <= room.capacity; b++) {
        if (!activeOccupiedBeds.includes(b)) {
          setBedNumber(b);
          break;
        }
      }
    } catch {
      setAllocError('Could not load existing allocations for this room.');
    } finally {
      setLoadingAllocations(false);
    }
  };

  const handleCreateAllocation = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRoom) return;
    setAllocSubmitting(true);
    setAllocError('');

    try {
      await apiClient.post('/api/allocations', {
        roomId: selectedRoom.id,
        allocationType: allocType,
        bedNumber: allocType === 'WHOLE_ROOM' ? undefined : bedNumber,
        occupantName,
        occupantEmail: occupantEmail || undefined,
        occupantPhone: occupantPhone || undefined,
        checkInDate,
        agreedRentAmount: agreedRent,
        agreedDepositAmount: agreedDeposit,
        agreedDepositBasis: agreedBasis,
        depositPaid,
      });

      // Reload allocations & room list
      const { data: updatedAllocations } = await apiClient.get<RoomAllocation[]>(`/api/allocations/room/${selectedRoom.id}`);
      setAllocations(updatedAllocations);
      setOccupantName('');
      setOccupantEmail('');
      setOccupantPhone('');
      await loadRooms();
    } catch (err: any) {
      setAllocError(err.response?.data?.message ?? 'Failed to create allocation. Verify room capacity and conflicts.');
    } finally {
      setAllocSubmitting(false);
    }
  };

  const handleCheckout = async (allocationId: number) => {
    if (!window.confirm('Check out this occupant? The room capacity will update immediately.')) return;
    try {
      await apiClient.post(`/api/allocations/${allocationId}/checkout`);
      if (selectedRoom) {
        const { data } = await apiClient.get<RoomAllocation[]>(`/api/allocations/room/${selectedRoom.id}`);
        setAllocations(data);
      }
      await loadRooms();
    } catch (err: any) {
      setAllocError(err.response?.data?.message ?? 'Checkout failed.');
    }
  };

  const handleToggleDeposit = async (allocationId: number, currentPaid: boolean) => {
    try {
      await apiClient.patch(`/api/allocations/${allocationId}/deposit`, { paid: !currentPaid });
      if (selectedRoom) {
        const { data } = await apiClient.get<RoomAllocation[]>(`/api/allocations/room/${selectedRoom.id}`);
        setAllocations(data);
      }
    } catch (err: any) {
      setAllocError(err.response?.data?.message ?? 'Failed to update deposit payment status.');
    }
  };

  const startCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setFormOpen(true);
  };

  const startEdit = (room: Room) => {
    setEditing(room);
    setForm({
      roomNumber: room.roomNumber,
      floor: room.floor,
      capacity: room.capacity,
      occupiedBeds: room.occupiedBeds,
      status: room.status,
      occupancyType: room.occupancyType ?? '2P',
      rentAmount: room.rentAmount ?? 0,
      depositAmount: room.depositAmount ?? 0,
      currency: room.currency ?? 'INR',
      depositBasis: room.depositBasis ?? 'PER_BED',
      amenities: room.amenities ?? '',
      description: room.description ?? '',
      imageUrl: room.imageUrl ?? '',
      roomTypeName: room.roomTypeName ?? '',
      draft: room.approvalStatus === 'DRAFT',
      physicalQuantity: 1,
      roomNumbersText: '',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleOccupancyChange = (type: OccupancyType) => {
    const defaultCaps: Record<OccupancyType, number> = { '1P': 1, '2P': 2, '3P': 3, '4P': 4 };
    setForm((prev) => ({
      ...prev,
      occupancyType: type,
      capacity: defaultCaps[type] ?? prev.capacity,
    }));
  };

  const appendAmenity = (name: string) => {
    const currentList = form.amenities
      ? form.amenities.split(',').map((a) => a.trim()).filter(Boolean)
      : [];
    if (!currentList.some((a) => a.toLowerCase() === name.toLowerCase())) {
      const updated = [...currentList, name].join(', ');
      setForm((prev) => ({ ...prev, amenities: updated }));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setFormError('');
    try {
      const url = await roomService.uploadPhoto(file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (err: any) {
      setFormError(
        err.response?.data?.message ||
        'Failed to upload image. Please ensure it is a JPEG, PNG, or WebP under 10MB.'
      );
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const saveRoom = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.occupiedBeds > form.capacity) {
      setFormError('Occupied beds cannot exceed room capacity.');
      return;
    }
    setSaving(true);
    setFormError('');

    try {
      const payload: any = {
        roomNumber: form.roomNumber,
        floor: form.floor,
        capacity: form.capacity,
        occupiedBeds: form.occupiedBeds,
        status: form.status,
        occupancyType: form.occupancyType,
        rentAmount: form.rentAmount,
        depositAmount: form.depositAmount,
        currency: form.currency,
        depositBasis: form.depositBasis,
        amenities: form.amenities,
        description: form.description,
        imageUrl: form.imageUrl,
        roomTypeName: form.roomTypeName,
        draft: form.draft,
      };

      if (!editing && form.physicalQuantity > 1) {
        payload.physicalQuantity = form.physicalQuantity;
        if (form.roomNumbersText.trim()) {
          payload.roomNumbers = form.roomNumbersText.split(',').map((s) => s.trim()).filter(Boolean);
        }
        await apiClient.post('/api/rooms/batch', payload);
      } else if (editing) {
        await apiClient.put(`/api/rooms/${editing.id}`, payload);
      } else {
        await apiClient.post('/api/rooms', payload);
      }

      setFormOpen(false);
      setEditing(null);
      setForm(emptyForm);
      await loadRooms();
    } catch (err: any) {
      setFormError(err.response?.data?.message ?? 'Could not save room. Check your inputs and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForApproval = async (roomId: number) => {
    try {
      await apiClient.post(`/api/rooms/${roomId}/submit`);
      await loadRooms();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not submit room for approval.');
    }
  };

  const handlePublish = async (roomId: number) => {
    try {
      await apiClient.post(`/api/rooms/${roomId}/publish`);
      await loadRooms();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not publish room.');
    }
  };

  const handleUnpublish = async (roomId: number) => {
    try {
      await apiClient.post(`/api/rooms/${roomId}/unpublish`);
      await loadRooms();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not unpublish room.');
    }
  };

  const deleteRoom = async (room: Room) => {
    if (!window.confirm(`Delete room ${room.roomNumber}? This cannot be undone.`)) return;
    try {
      await apiClient.delete(`/api/rooms/${room.id}`);
      await loadRooms();
    } catch {
      setError('Could not delete the room. Check your access and try again.');
    }
  };

  if (!isAuthenticated) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Hostel Rooms</h1>
        <p className="mt-3 text-slate-600">Sign in to view and manage inventory for your hostel or PG.</p>
        <Link to="/login" className="btn-primary mt-6 inline-flex px-6 py-3">
          Sign in
        </Link>
      </section>
    );
  }

  const manage = canManage(user?.role);
  const filteredRooms = rooms.filter(
    (room) =>
      room.roomNumber.toLowerCase().includes(query.trim().toLowerCase()) &&
      (statusFilter === 'ALL' || room.status === statusFilter)
  );

  const totalCapacity = rooms.reduce((sum, r) => sum + r.capacity, 0);
  const totalOccupied = rooms.reduce((sum, r) => sum + r.occupiedBeds, 0);
  const totalVacant = Math.max(0, totalCapacity - totalOccupied);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary-600">Property & Tenancy Operations</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Room Inventory & Allocation</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure rooms, occupancy types, deposit terms, physical instances, whole-room and bed allocations.
          </p>
        </div>
        {manage && (
          <button type="button" onClick={startCreate} className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 shadow-sm">
            <Plus size={18} strokeWidth={2} />
            Add Room / Batch
          </button>
        )}
      </div>

      {/* Metrics Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total Rooms', val: rooms.length, color: 'text-slate-900' },
          { label: 'Total Capacity', val: `${totalCapacity} beds`, color: 'text-primary-600' },
          { label: 'Occupied Capacity', val: `${totalOccupied} beds`, color: 'text-amber-600' },
          { label: 'Available Vacancies', val: `${totalVacant} beds`, color: 'text-emerald-600' },
        ].map((m) => (
          <div key={m.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{m.label}</p>
            <p className={`mt-2 text-2xl font-bold ${m.color}`}>{m.val}</p>
          </div>
        ))}
      </div>

      {/* Search & Filter Bar */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          className="input max-w-md"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by room number..."
          aria-label="Search rooms"
        />
        <div className="w-full sm:w-64">
          <CustomSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as any)}
            ariaLabel="Filter rooms by status"
            options={[
              { value: 'ALL', label: 'All room statuses' },
              { value: 'AVAILABLE', label: 'AVAILABLE' },
              { value: 'OCCUPIED', label: 'OCCUPIED' },
              { value: 'FULL', label: 'FULL' },
              { value: 'MAINTENANCE', label: 'MAINTENANCE' },
            ]}
          />
        </div>
        <button
          type="button"
          className="btn-secondary px-4 py-2"
          onClick={() => {
            setQuery('');
            setStatusFilter('ALL');
            void loadRooms();
          }}
        >
          Reset
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 flex justify-between">
          <span>{error}</span>
          <button className="font-semibold underline ml-2" onClick={() => void loadRooms()}>
            Retry
          </button>
        </div>
      )}

      {/* Create / Edit Form Modal */}
      {formOpen && manage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-xl font-bold text-slate-900">
                {editing ? `Edit Room ${editing.roomNumber}` : 'Create Room / Physical Units'}
              </h2>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition"
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={saveRoom} className="mt-5 space-y-4">
              {!editing && (
                <div className="rounded-xl border border-primary-200 bg-primary-50/50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary-700">Physical Room Units</p>
                  <div className="mt-2 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium text-slate-700">
                      Physical Quantity
                      <input
                        type="number"
                        min="1"
                        max="50"
                        className="input mt-1"
                        value={form.physicalQuantity}
                        onChange={(e) => setForm({ ...form, physicalQuantity: Math.max(1, Number(e.target.value)) })}
                      />
                      <span className="text-xs text-slate-500">Number of physical rooms with this configuration</span>
                    </label>
                    {form.physicalQuantity > 1 && (
                      <label className="text-sm font-medium text-slate-700">
                        Room Numbers (comma-separated)
                        <input
                          type="text"
                          className="input mt-1"
                          placeholder="e.g. 101, 102, 103"
                          value={form.roomNumbersText}
                          onChange={(e) => setForm({ ...form, roomNumbersText: e.target.value })}
                        />
                        <span className="text-xs text-slate-500">Leave blank for auto-generated room numbers</span>
                      </label>
                    )}
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="text-sm font-medium text-slate-700">
                  Room Number *
                  <input
                    required
                    className="input mt-1"
                    placeholder="e.g. 101"
                    value={form.roomNumber}
                    onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Floor *
                  <input
                    required
                    type="number"
                    min="0"
                    className="input mt-1"
                    value={form.floor}
                    onChange={(e) => setForm({ ...form, floor: Number(e.target.value) })}
                  />
                </label>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">
                    Occupancy Type *
                  </label>
                  <CustomSelect
                    value={form.occupancyType}
                    onChange={(val) => handleOccupancyChange(val as OccupancyType)}
                    options={[
                      { value: '1P', label: '1P — Single Occupancy (1 Bed)' },
                      { value: '2P', label: '2P — Double Sharing (2 Beds)' },
                      { value: '3P', label: '3P — Triple Sharing (3 Beds)' },
                      { value: '4P', label: '4P — Four Sharing (4 Beds)' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-sm font-medium text-slate-700">
                  Capacity (Beds) *
                  <input
                    required
                    type="number"
                    min="1"
                    className="input mt-1"
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: Math.max(1, Number(e.target.value)) })}
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Monthly Rent (INR) *
                  <input
                    required
                    type="number"
                    min="0"
                    step="100"
                    className="input mt-1"
                    value={form.rentAmount}
                    onChange={(e) => setForm({ ...form, rentAmount: Number(e.target.value) })}
                  />
                </label>
                <label className="text-sm font-medium text-slate-700">
                  Security Deposit *
                  <input
                    required
                    type="number"
                    min="0"
                    step="100"
                    className="input mt-1"
                    value={form.depositAmount}
                    onChange={(e) => setForm({ ...form, depositAmount: Number(e.target.value) })}
                  />
                </label>
                <div>
                  <label className="text-sm font-medium text-slate-700 block mb-1">
                    Deposit Basis *
                  </label>
                  <CustomSelect
                    value={form.depositBasis}
                    onChange={(val) => setForm({ ...form, depositBasis: val as DepositBasis })}
                    options={[
                      { value: 'PER_BED', label: 'PER_BED' },
                      { value: 'PER_ROOM', label: 'PER_ROOM' },
                      { value: 'PER_OCCUPANT', label: 'PER_OCCUPANT' },
                    ]}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-700">
                  Room Type / Category Name (optional)
                  <input
                    type="text"
                    className="input mt-1"
                    placeholder="e.g. Deluxe AC Double Room"
                    value={form.roomTypeName}
                    onChange={(e) => setForm({ ...form, roomTypeName: e.target.value })}
                  />
                </label>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Amenities (comma-separated)
                    <input
                      className="input mt-1"
                      placeholder="Wi-Fi, AC, Attached Bath, Balcony"
                      value={form.amenities}
                      onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                    />
                  </label>
                  <div className="mt-1 flex flex-wrap items-center gap-1">
                    <span className="text-[11px] text-slate-400 mr-0.5">Quick add:</span>
                    {POPULAR_AMENITY_SUGGESTIONS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => appendAmenity(tag)}
                        className="rounded bg-slate-100 hover:bg-primary-50 hover:text-primary-700 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition"
                      >
                        + {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Room Image URL / Upload Photo
                  <div className="mt-1 flex gap-2">
                    <input
                      type="url"
                      className="input flex-1"
                      placeholder="https://example.com/room.jpg or upload below"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    />
                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, imageUrl: '' })}
                        className="btn-secondary px-3 text-xs"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </label>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold shadow-2xs"
                  >
                    {uploadingPhoto ? (
                      <>
                        <Loader2 size={14} className="animate-spin text-primary-600" />
                        Uploading photo...
                      </>
                    ) : (
                      <>
                        <Upload size={14} />
                        Upload Photo from Device
                      </>
                    )}
                  </button>
                  <span className="text-[11px] text-slate-400">
                    Saves to secure backend storage (JPEG, PNG, WebP up to 10MB)
                  </span>
                </div>

                {form.imageUrl && (
                  <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <img
                      src={form.imageUrl}
                      alt="Room preview"
                      className="h-14 w-20 rounded-lg object-cover border border-slate-200 bg-white"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=400&q=80';
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-800">Photo Attached</p>
                      <p className="text-[11px] text-slate-500 truncate">{form.imageUrl}</p>
                    </div>
                  </div>
                )}
              </div>

              <label className="block text-sm font-medium text-slate-700">
                Room Description
                <textarea
                  rows={2}
                  className="input mt-1"
                  placeholder="Spacious, well-ventilated room with personal study desk and wardrobe..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>


              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="draftCheckbox"
                  className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  checked={form.draft}
                  onChange={(e) => setForm({ ...form, draft: e.target.checked })}
                />
                <label htmlFor="draftCheckbox" className="text-sm font-medium text-slate-700">
                  Save as Draft (Private until ready for Admin submission)
                </label>
              </div>

              {formError && (
                <p role="alert" className="text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-200">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  className="btn-secondary px-5 py-2.5"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
                <button disabled={saving} className="btn-primary px-6 py-2.5">
                  {saving ? 'Saving...' : editing ? 'Update Room' : form.draft ? 'Save Draft' : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Allocation Drawer / Modal */}
      {allocOpen && selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Tenancy Allocations — Room {selectedRoom.roomNumber}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Floor {selectedRoom.floor} · {selectedRoom.occupancyType} ({selectedRoom.capacity} Beds) · Status:{' '}
                  <span className="font-semibold text-primary-700">{selectedRoom.status}</span> ({selectedRoom.occupiedBeds} / {selectedRoom.capacity} occupied)
                </p>
              </div>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition"
                onClick={() => setAllocOpen(false)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {allocError && (
              <div role="alert" className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {allocError}
              </div>
            )}

            {/* Active Allocations Table */}
            <div className="mt-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">Active Occupants & Tenancy History</h3>
              {loadingAllocations ? (
                <p className="py-6 text-center text-slate-500">Loading allocations...</p>
              ) : allocations.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500 italic py-4 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  No allocations have been recorded for this room yet.
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                    <thead className="bg-slate-50 uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Type / Bed</th>
                        <th className="px-4 py-3">Occupant</th>
                        <th className="px-4 py-3">Contact</th>
                        <th className="px-4 py-3">Check-in</th>
                        <th className="px-4 py-3">Rent / Deposit Terms</th>
                        <th className="px-4 py-3">Deposit Paid</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {allocations.map((a) => (
                        <tr key={a.id} className={a.status === 'ACTIVE' ? 'bg-white' : 'bg-slate-50/60 opacity-75'}>
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {a.allocationType === 'WHOLE_ROOM' ? 'Whole Room' : `Bed #${a.bedNumber}`}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-800">{a.occupantName}</td>
                          <td className="px-4 py-3 text-slate-500">{a.occupantEmail || a.occupantPhone || '—'}</td>
                          <td className="px-4 py-3 text-slate-600">{a.checkInDate || '—'}</td>
                          <td className="px-4 py-3 text-slate-700">
                            ₹{a.agreedRentAmount}/mo · ₹{a.agreedDepositAmount} ({a.agreedDepositBasis})
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => void handleToggleDeposit(a.id, a.depositPaid)}
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition ${
                                a.depositPaid
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                              }`}
                            >
                              {a.depositPaid ? (
                                <span className="inline-flex items-center gap-1">
                                  <Check size={12} strokeWidth={2.5} /> Paid
                                </span>
                              ) : (
                                'Pending (click)'
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded-full font-semibold text-[10px] ${
                                a.status === 'ACTIVE'
                                  ? 'bg-primary-100 text-primary-800'
                                  : a.status === 'CHECKED_OUT'
                                  ? 'bg-slate-200 text-slate-700'
                                  : 'bg-red-100 text-red-700'
                              }`}
                            >
                              {a.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {a.status === 'ACTIVE' && (
                              <button
                                type="button"
                                onClick={() => void handleCheckout(a.id)}
                                className="font-semibold text-red-600 hover:underline"
                              >
                                Check Out
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* New Allocation Form */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800">
                New Tenancy Allocation
              </h3>
              <form onSubmit={handleCreateAllocation} className="mt-3 space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Allocation Model *
                    </label>
                    <CustomSelect
                      value={allocType}
                      onChange={(val) => setAllocType(val as AllocationType)}
                      size="sm"
                      options={[
                        { value: 'BED', label: 'Individual Bed Allocation' },
                        { value: 'WHOLE_ROOM', label: 'Whole Room Allocation' },
                      ]}
                    />
                  </div>

                  {allocType === 'BED' && (
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Bed Slot (1 to {selectedRoom.capacity}) *
                      </label>
                      <CustomSelect
                        value={bedNumber}
                        onChange={(val) => setBedNumber(Number(val))}
                        size="sm"
                        options={Array.from({ length: selectedRoom.capacity }, (_, i) => i + 1).map((b) => ({
                          value: b,
                          label: `Bed #${b}`,
                        }))}
                      />
                    </div>
                  )}

                  <label className="text-xs font-semibold text-slate-700">
                    Check-in Date *
                    <input
                      type="date"
                      required
                      className="input mt-1 text-sm bg-white"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="text-xs font-semibold text-slate-700">
                    Occupant Name *
                    <input
                      required
                      className="input mt-1 text-sm bg-white"
                      placeholder="e.g. Rahul Sharma"
                      value={occupantName}
                      onChange={(e) => setOccupantName(e.target.value)}
                    />
                  </label>
                  <label className="text-xs font-semibold text-slate-700">
                    Occupant Email
                    <input
                      type="email"
                      className="input mt-1 text-sm bg-white"
                      placeholder="rahul@example.com"
                      value={occupantEmail}
                      onChange={(e) => setOccupantEmail(e.target.value)}
                    />
                  </label>
                  <label className="text-xs font-semibold text-slate-700">
                    Occupant Phone
                    <input
                      className="input mt-1 text-sm bg-white"
                      placeholder="+91 9876543210"
                      value={occupantPhone}
                      onChange={(e) => setOccupantPhone(e.target.value)}
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="text-xs font-semibold text-slate-700">
                    Agreed Monthly Rent (₹)
                    <input
                      type="number"
                      min="0"
                      className="input mt-1 text-sm bg-white"
                      value={agreedRent}
                      onChange={(e) => setAgreedRent(Number(e.target.value))}
                    />
                  </label>
                  <label className="text-xs font-semibold text-slate-700">
                    Agreed Deposit (₹)
                    <input
                      type="number"
                      min="0"
                      className="input mt-1 text-sm bg-white"
                      value={agreedDeposit}
                      onChange={(e) => setAgreedDeposit(Number(e.target.value))}
                    />
                  </label>
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Deposit Basis
                    </label>
                    <CustomSelect
                      value={agreedBasis}
                      onChange={(val) => setAgreedBasis(val as DepositBasis)}
                      size="sm"
                      options={[
                        { value: 'PER_BED', label: 'PER_BED' },
                        { value: 'PER_ROOM', label: 'PER_ROOM' },
                        { value: 'PER_OCCUPANT', label: 'PER_OCCUPANT' },
                      ]}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="paidCheckbox"
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    checked={depositPaid}
                    onChange={(e) => setDepositPaid(e.target.checked)}
                  />
                  <label htmlFor="paidCheckbox" className="text-xs font-semibold text-slate-700">
                    Security Deposit has been paid / collected upfront
                  </label>
                </div>

                <div className="flex justify-end pt-2">
                  <button disabled={allocSubmitting} className="btn-primary px-5 py-2 text-sm shadow-sm">
                    {allocSubmitting ? 'Allocating...' : 'Confirm & Allocate Tenancy'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Rooms Table */}
      {loading ? (
        <p className="py-12 text-center text-slate-500">Loading room inventory...</p>
      ) : filteredRooms.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-600">
          {rooms.length ? 'No rooms match your filter.' : 'No rooms have been added to this hostel inventory yet.'}
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Room & Floor</th>
                <th className="px-5 py-4">Occupancy</th>
                <th className="px-5 py-4">Rent & Deposit Terms</th>
                <th className="px-5 py-4">Inventory Status</th>
                <th className="px-5 py-4">Approval & Publication</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRooms.map((room) => {
                const isDraft = room.approvalStatus === 'DRAFT';
                const isSubmitted = room.approvalStatus === 'SUBMITTED';
                const isApproved = room.approvalStatus === 'APPROVED';
                const isRejected = room.approvalStatus === 'REJECTED';
                const isPublished = room.publicationStatus === 'PUBLISHED';

                return (
                  <tr key={room.id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900 text-base">Room {room.roomNumber}</div>
                      <div className="text-xs text-slate-500">Floor {room.floor}</div>
                      {room.amenities && (
                        <div className="mt-1 text-[11px] text-slate-500 truncate max-w-xs">{room.amenities}</div>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-50 text-primary-700 border border-primary-200">
                        {room.occupancyType ?? '2P'}
                      </div>
                      <div className="mt-1 text-xs text-slate-600 font-medium">
                        {room.occupiedBeds} / {room.capacity} beds occupied
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">
                        ₹{(room.rentAmount ?? 0).toLocaleString()} <span className="text-xs font-normal text-slate-500">/ mo</span>
                      </div>
                      <div className="text-xs text-slate-500">
                        Deposit: ₹{(room.depositAmount ?? 0).toLocaleString()} ({room.depositBasis ?? 'PER_BED'})
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          room.status === 'AVAILABLE'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : room.status === 'FULL' || room.status === 'OCCUPIED'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {room.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1 items-start">
                        {/* Approval status badge */}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isApproved
                              ? 'bg-emerald-100 text-emerald-800'
                              : isSubmitted
                              ? 'bg-amber-100 text-amber-800'
                              : isRejected
                              ? 'bg-red-100 text-red-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {isSubmitted ? 'Pending Approval' : room.approvalStatus ?? 'APPROVED'}
                        </span>
                        {/* Publication status badge */}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                            isPublished ? 'bg-sky-50 text-sky-700 border border-sky-200' : 'text-slate-400'
                          }`}
                        >
                          {isPublished ? '● Published' : '○ Unpublished'}
                        </span>
                        {isRejected && room.rejectionReason && (
                          <div className="text-[11px] text-red-600 bg-red-50 p-1.5 rounded max-w-xs">
                            Reason: {room.rejectionReason}
                          </div>
                        )}
                      </div>
                    </td>
                    {manage && (
                      <td className="px-5 py-4 text-right space-y-1">
                        <div className="flex items-center justify-end gap-2 flex-wrap">
                          {/* Submission / Publication action triggers */}
                          {(isDraft || isRejected) && (
                            <button
                              type="button"
                              onClick={() => void handleSubmitForApproval(room.id)}
                              className="px-2.5 py-1 text-xs font-semibold rounded bg-amber-50 text-amber-700 border border-amber-300 hover:bg-amber-100"
                            >
                              Submit
                            </button>
                          )}
                          {isApproved && !isPublished && (
                            <button
                              type="button"
                              onClick={() => void handlePublish(room.id)}
                              className="px-2.5 py-1 text-xs font-semibold rounded bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100"
                            >
                              Publish
                            </button>
                          )}
                          {isApproved && isPublished && (
                            <button
                              type="button"
                              onClick={() => void handleUnpublish(room.id)}
                              className="px-2.5 py-1 text-xs font-semibold rounded bg-slate-100 text-slate-700 border border-slate-300 hover:bg-slate-200"
                            >
                              Unpublish
                            </button>
                          )}

                          {/* Allocation manager */}
                          <button
                            type="button"
                            onClick={() => void openAllocationModal(room)}
                            className="px-3 py-1 text-xs font-semibold rounded bg-primary-50 text-primary-700 border border-primary-200 hover:bg-primary-100"
                          >
                            Allocations
                          </button>

                          <button
                            type="button"
                            className="font-medium text-slate-600 hover:text-slate-900 text-xs"
                            onClick={() => startEdit(room)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="font-medium text-red-600 hover:text-red-800 text-xs"
                            onClick={() => void deleteRoom(room)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                    {!manage && (
                      <td className="px-5 py-4 text-right">
                        {isApproved && isPublished && room.status !== 'FULL' && room.status !== 'MAINTENANCE' && (room.capacity - room.occupiedBeds) > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setEnquiryTargetRoom({
                                id: room.id,
                                roomNumber: room.roomNumber,
                                floor: room.floor,
                                capacity: room.capacity,
                                availableBeds: Math.max(0, room.capacity - room.occupiedBeds),
                                occupancyType: room.occupancyType,
                                rentAmount: room.rentAmount,
                                depositAmount: room.depositAmount,
                                depositBasis: room.depositBasis,
                                hostelId: room.hostelId,
                                hostelName: 'Hostel Property',
                                imageUrl: room.imageUrl,
                                amenities: room.amenities,
                                description: room.description,
                              })
                            }
                            className="btn-primary px-3 py-1.5 text-xs font-semibold shadow-xs"
                          >
                            Enquire Now
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium">Unavailable</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Enquiry Modal */}
      <EnquiryModal
        isOpen={enquiryTargetRoom != null}
        onClose={() => setEnquiryTargetRoom(null)}
        room={enquiryTargetRoom}
      />
    </div>
  );
}
