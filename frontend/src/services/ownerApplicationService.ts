import apiClient from './apiClient';
import type { OwnerApplication, OwnerApplicationPayload, OwnerApplicationStatus } from '../types';

export const LEGAL_DOC_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
export const LEGAL_DOC_SUPPORTED_PLACEHOLDER =
  'Supported documents: PAN Card, Aadhaar Card, Business Registration / Shop Act License, GST Certificate, Property Ownership / Electricity Bill';

export function validateLegalDocumentFile(file: File): string | null {
  const validTypes = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
  const validExt = /\.(pdf|jpe?g|png|webp)$/i;
  if (!validTypes.has(file.type) && !validExt.test(file.name)) {
    return `"${file.name}" is not a supported format. Only PDF, JPG, PNG, or WebP files are allowed.`;
  }
  if (file.size > LEGAL_DOC_MAX_BYTES) {
    return `"${file.name}" is ${(file.size / (1024 * 1024)).toFixed(2)} MB. Legal documents must be 5 MB or smaller.`;
  }
  return null;
}

export type OwnerChangeFieldKey =
  | 'personalName'
  | 'personalEmail'
  | 'personalPhone'
  | 'legalName'
  | 'panNumber'
  | 'businessRegistrationNumber'
  | 'gstNumber'
  | 'propertyName'
  | 'addressLine'
  | 'locality'
  | 'city'
  | 'state'
  | 'pinCode'
  | 'legalDocuments'
  | 'roomPhotos';

export const OWNER_CHANGE_FIELD_GROUPS: Array<{
  group: string;
  fields: Array<{ key: OwnerChangeFieldKey; label: string }>;
}> = [
  {
    group: 'Personal Contact',
    fields: [
      { key: 'personalName', label: 'Contact Name' },
      { key: 'personalEmail', label: 'Contact Email' },
      { key: 'personalPhone', label: 'Mobile Number' },
    ],
  },
  {
    group: 'Legal & KYC',
    fields: [
      { key: 'legalName', label: 'Legal Entity Name' },
      { key: 'panNumber', label: 'PAN Number' },
      { key: 'businessRegistrationNumber', label: 'Business Registration Number' },
      { key: 'gstNumber', label: 'GSTIN' },
    ],
  },
  {
    group: 'Property Address',
    fields: [
      { key: 'propertyName', label: 'Property Name' },
      { key: 'addressLine', label: 'Street Address' },
      { key: 'locality', label: 'Locality / Area' },
      { key: 'city', label: 'City' },
      { key: 'state', label: 'State' },
      { key: 'pinCode', label: 'PIN Code' },
    ],
  },
  {
    group: 'Documents & Photos',
    fields: [
      { key: 'legalDocuments', label: 'Legal Verification Documents (PDF / Image)' },
      { key: 'roomPhotos', label: 'Room Photos' },
    ],
  },
];

export const OWNER_CHANGE_FIELD_LABELS: Record<string, string> = Object.fromEntries(
  OWNER_CHANGE_FIELD_GROUPS.flatMap((g) => g.fields.map((f) => [f.key, f.label]))
);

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
  async uploadPhoto(id: number, file: File, documentType: 'ROOM_PHOTO' | 'LEGAL_DOCUMENT' = 'ROOM_PHOTO'): Promise<OwnerApplication> {
    const body = new FormData();
    body.append('file', file);
    body.append('documentType', documentType);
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
  async decide(
    id: number,
    decision: 'APPROVE' | 'REQUEST_CHANGES' | 'REJECT' | 'SUSPEND',
    message: string,
    requestedFields?: string[]
  ): Promise<OwnerApplication> {
    const { data } = await apiClient.post<OwnerApplication>(`/api/superadmin/owner-applications/${id}/decision`, {
      decision,
      message,
      requestedFields: requestedFields ?? [],
    });
    return data;
  },
  async photoUrl(applicationId: number, photoId: number): Promise<string> {
    const { data } = await apiClient.get<Blob>(`/api/owner-applications/${applicationId}/photos/${photoId}`, { responseType: 'blob' });
    return URL.createObjectURL(data);
  },
};
