// ─── Auth ─────────────────────────────────────────────────────────────────────

export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'OWNER' | 'ROOM_OWNER' | 'PENDING_OWNER' | 'WARDEN' | 'STUDENT' | 'USER';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  token: string;
}

export interface SignUpData {
  name: string;
  email: string;
  password: string;
  phone: string;
  role?: Role;
  hostelId?: number;
}

export interface SignUpResponse {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  hostelId?: number;
}

// ─── Hostel ───────────────────────────────────────────────────────────────────

export interface Hostel {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
}

// ─── Room ─────────────────────────────────────────────────────────────────────

export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'FULL' | 'MAINTENANCE' | 'RESERVED';
export type OccupancyType = '1P' | '2P' | '3P' | '4P';
export type DepositBasis = 'PER_ROOM' | 'PER_BED' | 'PER_OCCUPANT';
export type RoomApprovalStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
export type RoomPublicationStatus = 'UNPUBLISHED' | 'PUBLISHED';

export interface Room {
  id: number;
  roomNumber: string;
  floor: number;
  capacity: number;
  occupiedBeds: number;
  status: RoomStatus;
  hostelId: number;
  occupancyType?: OccupancyType;
  rentAmount?: number;
  depositAmount?: number;
  currency?: string;
  depositBasis?: DepositBasis;
  amenities?: string;
  description?: string;
  imageUrl?: string;
  approvalStatus?: RoomApprovalStatus;
  publicationStatus?: RoomPublicationStatus;
  rejectionReason?: string;
  roomTypeName?: string;
}

export interface RoomListing {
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

// ─── Allocation ───────────────────────────────────────────────────────────────

export type AllocationType = 'WHOLE_ROOM' | 'BED';
export type AllocationStatus = 'ACTIVE' | 'CHECKED_OUT' | 'CANCELLED';

export interface RoomAllocation {
  id: number;
  roomId: number;
  roomNumber: string;
  roomFloor?: number;
  roomCapacity?: number;
  occupancyType?: string;
  roomAmenities?: string;
  roomImageUrl?: string;
  hostelId?: number;
  hostelName?: string;
  hostelAddress?: string;
  ownerName?: string;
  ownerPhone?: string;
  ownerEmail?: string;
  allocationType: AllocationType;
  bedNumber?: number | null;
  occupantName: string;
  occupantEmail?: string;
  occupantPhone?: string;
  userId?: number;
  checkInDate?: string;
  checkOutDate?: string;
  status: AllocationStatus;
  agreedRentAmount: number;
  agreedDepositAmount: number;
  agreedDepositBasis: DepositBasis;
  currency: string;
  depositPaid: boolean;
  notes?: string;
  passportPhotoUrl?: string;
  aadharCardUrl?: string;
  aadharNumber?: string;
  createdAt: string;
}

export interface AllocationPayload {
  roomId: number;
  allocationType: AllocationType;
  bedNumber?: number;
  occupantName: string;
  occupantEmail?: string;
  occupantPhone?: string;
  checkInDate?: string;
  checkOutDate?: string;
  agreedRentAmount?: number;
  agreedDepositAmount?: number;
  agreedDepositBasis?: DepositBasis;
  depositPaid?: boolean;
  notes?: string;
  passportPhotoUrl?: string;
  aadharCardUrl?: string;
  aadharNumber?: string;
}

// ─── Banner ───────────────────────────────────────────────────────────────────

export interface Banner {
  id: number;
  title: string;
  description?: string;
  imageUrl: string;
  destinationUrl?: string;
  displayOrder: number;
  active: boolean;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

// ─── Platform Review ──────────────────────────────────────────────────────────

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN';

export interface PlatformReview {
  id: number;
  authorName: string;
  rating: number;
  feedback: string;
  status: ReviewStatus;
  adminResponse?: string;
  createdAt?: string;
}

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  hostelId: number;
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface ApiError {
  status: number;
  error: string;
  message: string;
  errors?: Record<string, string>;
}

export type OwnerApplicationStatus = 'DRAFT' | 'PENDING' | 'SUBMITTED' | 'CHANGES_REQUESTED' | 'REJECTED' | 'OWNER_REPLIED' | 'APPROVED' | 'SUSPENDED';

export interface OwnerApplicationPayload {
  personalName: string;
  personalEmail: string;
  personalPhone: string;
  legalName: string;
  panNumber: string;
  businessRegistrationNumber: string;
  gstNumber: string;
  propertyName: string;
  addressLine: string;
  locality: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface OwnerApplicationPhoto {
  id: number;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAt: string;
  documentType?: 'ROOM_PHOTO' | 'LEGAL_DOCUMENT';
}

export interface OwnerApplicationHistoryEntry {
  id: number;
  actorName: string;
  actorRole: Role;
  action: string;
  message: string;
  createdAt: string;
}

export interface OwnerApplication extends OwnerApplicationPayload {
  ownerEmail?: string;
  ownerName?: string;
  id: number;
  ownerId: number;
  hostelId?: number;
  status: OwnerApplicationStatus;
  adminFeedback?: string;
  ownerNotes?: string;
  submittedAt?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
  requestedFields?: string[];
  photos: OwnerApplicationPhoto[];
  history: OwnerApplicationHistoryEntry[];
}

// ─── Enquiry Management System ───────────────────────────────────────────────

export type EnquiryStatus =
  | 'NEW'
  | 'IN_DISCUSSION'
  | 'UNDER_DISCUSSION'
  | 'TERMS_PROPOSED'
  | 'AWAITING_STUDENT_ACCEPTANCE'
  | 'ACCEPTED'
  | 'AWAITING_OWNER_CONFIRMATION'
  | 'FINALIZED'
  | 'ADMISSION_CONFIRMED'
  | 'REJECTED'
  | 'CLOSED'
  | 'WITHDRAWN';

export type EnquiryMessageType = 'CHAT' | 'PROPOSAL' | 'SYSTEM';

export interface EnquiryMessage {
  id: number;
  senderId?: number | null;
  senderName: string;
  senderRole: string;
  messageType: EnquiryMessageType;
  content: string;
  isRead?: boolean;
  createdAt: string;
}

export type ProposalStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'REVISED' | 'EXPIRED';

export interface RentalProposal {
  id: number;
  enquiryId: number;
  version: number;
  proposedByUserId?: number | null;
  proposedByUserName?: string;
  monthlyRent: number;
  securityDeposit: number;
  additionalRecurringCharges?: number;
  oneTimeCharges?: number;
  discountAmount?: number;
  currency?: string;
  proposedMoveInDate: string;
  requestedBeds: number;
  termsAndConditions?: string;
  status: ProposalStatus;
  studentNotes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Enquiry {
  id: number;
  referenceNumber: string;
  studentId: number;
  studentName: string;
  studentEmail?: string;
  studentPhone?: string;
  hostelId: number;
  hostelName: string;
  hostelAddress?: string;
  roomId: number;
  roomNumber: string;
  roomFloor?: number;
  roomCapacity?: number;
  roomOccupiedBeds?: number;
  roomAvailableVacancies?: number;
  occupancyType?: string;
  requestedBeds: number;
  preferredMoveInDate: string;
  message?: string;
  status: EnquiryStatus;
  listedRentAmount: number;
  listedDepositAmount: number;
  proposedRentAmount?: number;
  proposedDepositAmount?: number;
  finalAgreedRent?: number;
  finalAgreedDeposit?: number;
  passportPhotoUrl?: string;
  aadharCardUrl?: string;
  aadharNumber?: string;
  documentsSubmittedAt?: string;
  allocationId?: number;
  lastMessagePreview?: string;
  lastActivityAt?: string;
  messages: EnquiryMessage[];
  proposals: RentalProposal[];
  createdAt: string;
  updatedAt?: string;
}

export interface EnquiryCreatePayload {
  roomId: number;
  requestedBeds: number;
  preferredMoveInDate: string;
  message?: string;
}

export interface RentalProposalPayload {
  monthlyRent: number;
  securityDeposit: number;
  additionalRecurringCharges?: number;
  oneTimeCharges?: number;
  discountAmount?: number;
  currency?: string;
  proposedMoveInDate: string;
  requestedBeds: number;
  termsAndConditions?: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  category: string;
  linkUrl?: string;
  isRead: boolean;
  createdAt: string;
}

