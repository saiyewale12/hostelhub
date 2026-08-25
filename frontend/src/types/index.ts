// ─── Auth ─────────────────────────────────────────────────────────────────────

export type Role = 'ADMIN' | 'OWNER' | 'WARDEN' | 'STUDENT';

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

export interface Room {
  id: number;
  roomNumber: string;
  floor: number;
  capacity: number;
  occupiedBeds: number;
  status: RoomStatus;
  hostelId: number;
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
