import apiClient from './apiClient';

export interface HostelProfile {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  propertyType?: string | null;
  description?: string | null;
  amenities?: string | null;
  imageUrl?: string | null;
}

export interface HostelProfileUpdatePayload {
  name: string;
  email: string;
  phone: string;
  address: string;
  propertyType?: string;
  description?: string;
  amenities?: string;
  imageUrl?: string;
}

export function resolveHostelImageUrl(imageUrl?: string | null): string | null {
  if (!imageUrl || !imageUrl.trim()) return null;
  const trimmed = imageUrl.trim();
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  const baseUrl = (apiClient.defaults.baseURL ?? '').replace(/\/+$/, '');
  return baseUrl ? `${baseUrl}${trimmed.startsWith('/') ? '' : '/'}${trimmed}` : trimmed;
}

export function parseHostelAmenities(amenities?: string | null): string[] {
  if (!amenities) return [];
  return amenities
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export const hostelService = {
  async getMyHostel(): Promise<HostelProfile> {
    const { data } = await apiClient.get<HostelProfile>('/api/hostels/me');
    return data;
  },

  async updateMyHostel(payload: HostelProfileUpdatePayload): Promise<HostelProfile> {
    const { data } = await apiClient.put<HostelProfile>('/api/hostels/me', payload);
    return data;
  },

  async uploadMyHostelImage(file: File): Promise<HostelProfile> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<HostelProfile>('/api/hostels/me/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

