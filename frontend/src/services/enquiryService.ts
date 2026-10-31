import apiClient from './apiClient';
import type {
  Enquiry,
  EnquiryCreatePayload,
  EnquiryMessage,
  RentalProposal,
  RentalProposalPayload,
} from '../types';

export const enquiryService = {
  /**
   * Submit a new student room enquiry.
   */
  async createEnquiry(payload: EnquiryCreatePayload): Promise<Enquiry> {
    const { data } = await apiClient.post<Enquiry>('/api/enquiries', payload);
    return data;
  },

  /**
   * List all enquiries submitted by the authenticated student.
   */
  async getMyEnquiries(): Promise<Enquiry[]> {
    const { data } = await apiClient.get<Enquiry[]>('/api/enquiries/my');
    return data;
  },

  /**
   * List all enquiries for the authenticated owner's properties with optional filters.
   */
  async getOwnerEnquiries(params?: {
    roomId?: number;
    status?: string;
    search?: string;
  }): Promise<Enquiry[]> {
    const { data } = await apiClient.get<Enquiry[]>('/api/enquiries/owner', { params });
    return data;
  },

  /**
   * Get full details of an enquiry including conversation messages and rental proposals.
   */
  async getEnquiry(id: number): Promise<Enquiry> {
    const { data } = await apiClient.get<Enquiry>(`/api/enquiries/${id}`);
    return data;
  },

  /**
   * Post a new message to the enquiry discussion thread.
   */
  async sendMessage(id: number, content: string): Promise<EnquiryMessage> {
    const { data } = await apiClient.post<EnquiryMessage>(`/api/enquiries/${id}/messages`, {
      content,
    });
    return data;
  },

  /**
   * Owner submits a structured rental terms proposal.
   */
  async createProposal(id: number, payload: RentalProposalPayload): Promise<RentalProposal> {
    const { data } = await apiClient.post<RentalProposal>(`/api/enquiries/${id}/proposals`, payload);
    return data;
  },

  /**
   * Student responds to a proposal (ACCEPT or REJECT with optional feedback notes).
   */
  async respondToProposal(
    id: number,
    proposalId: number,
    action: 'ACCEPT' | 'REJECT',
    notes?: string
  ): Promise<Enquiry> {
    const { data } = await apiClient.post<Enquiry>(
      `/api/enquiries/${id}/proposals/${proposalId}/respond`,
      { action, notes }
    );
    return data;
  },

  /**
   * Owner confirms final admission, creating the confirmed allocation and atomically deducting capacity.
   */
  async confirmAdmission(
    id: number,
    payload?: { depositPaid?: boolean; notes?: string }
  ): Promise<Enquiry> {
    const { data } = await apiClient.post<Enquiry>(`/api/enquiries/${id}/confirm-admission`, payload || {});
    return data;
  },

  /**
   * Owner rejects an active enquiry.
   */
  async rejectEnquiry(id: number, reason?: string): Promise<Enquiry> {
    const { data } = await apiClient.post<Enquiry>(`/api/enquiries/${id}/reject`, { reason });
    return data;
  },

  /**
   * Student withdraws an active enquiry.
   */
  async withdrawEnquiry(id: number, reason?: string): Promise<Enquiry> {
    const { data } = await apiClient.post<Enquiry>(`/api/enquiries/${id}/withdraw`, { reason });
    return data;
  },

  /**
   * Owner or student closes an enquiry without finalization.
   */
  async closeEnquiry(id: number, reason?: string): Promise<Enquiry> {
    const { data } = await apiClient.post<Enquiry>(`/api/enquiries/${id}/close`, { reason });
    return data;
  },
};

export default enquiryService;
