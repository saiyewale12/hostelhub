import apiClient from './apiClient';
import type { OwnerApplication, OwnerApplicationPayload, OwnerApplicationStatus } from '../types';

export const ownerApplicationService = {
  async mine(): Promise<OwnerApplication[]> {
    const { data } = await apiClient.get<OwnerApplication[]>('/api/owner/applications');
    return data;
  },
  async create(): Promise<OwnerApplication> {
    const { data } = await apiClient.post<OwnerApplication>('/api/owner/applications');
    return data;
  },
  async save(id: number, payload: OwnerApplicationPayload): Promise<OwnerApplication> {
    const { data } = await apiClient.put<OwnerApplication>(`/api/owner/applications/${id}`, payload);
    return data;
  },
  async getMine(id: number): Promise<OwnerApplication> {
    const { data } = await apiClient.get<OwnerApplication>(`/api/owner/applications/${id}`);
    return data;
  },
  async uploadPhoto(id: number, file: File): Promise<OwnerApplication> {
    const body = new FormData();
    body.append('file', file);
    const { data } = await apiClient.post<OwnerApplication>(`/api/owner/applications/${id}/photos`, body, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
  async deletePhoto(id: number, photoId: number): Promise<void> {
    await apiClient.delete(`/api/owner/applications/${id}/photos/${photoId}`);
  },
  async submit(id: number): Promise<OwnerApplication> {
    const { data } = await apiClient.post<OwnerApplication>(`/api/owner/applications/${id}/submit`);
    return data;
  },
  async reply(id: number, message: string): Promise<OwnerApplication> {
    const { data } = await apiClient.post<OwnerApplication>(`/api/owner/applications/${id}/reply`, { message });
    return data;
  },
  async reviewQueue(status?: OwnerApplicationStatus | 'ALL'): Promise<OwnerApplication[]> {
    const { data } = await apiClient.get<OwnerApplication[]>('/api/superadmin/owner-applications', { params: status && status !== 'ALL' ? { status } : {} });
    return data;
  },
  async decide(id: number, decision: 'APPROVE' | 'REQUEST_CHANGES' | 'REJECT' | 'SUSPEND', message: string): Promise<OwnerApplication> {
    const { data } = await apiClient.post<OwnerApplication>(`/api/superadmin/owner-applications/${id}/decision`, { decision, message });
    return data;
  },
  async photoUrl(applicationId: number, photoId: number): Promise<string> {
    const { data } = await apiClient.get<Blob>(`/api/owner-applications/${applicationId}/photos/${photoId}`, { responseType: 'blob' });
    return URL.createObjectURL(data);
  },
};
