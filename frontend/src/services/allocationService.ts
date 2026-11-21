import apiClient from './apiClient';
import type { RoomAllocation } from '../types';

export const allocationService = {
  /**
   * Get all room allocations for the current owner's hostel.
   */
  getAllocations: async (): Promise<RoomAllocation[]> => {
    const { data } = await apiClient.get<RoomAllocation[]>('/api/allocations');
    return data;
  },

  /**
   * Get room allocations for the currently authenticated student.
   */
  getMyAllocations: async (): Promise<RoomAllocation[]> => {
    const { data } = await apiClient.get<RoomAllocation[]>('/api/allocations/my');
    return data;
  },

  /**
   * Toggle or update deposit payment status for an allocation.
   */
  updateDepositStatus: async (allocationId: number, paid: boolean): Promise<RoomAllocation> => {
    const { data } = await apiClient.patch<RoomAllocation>(`/api/allocations/${allocationId}/deposit`, { paid });
    return data;
  },

  /**
   * Check out an active occupant.
   */
  checkoutOccupant: async (allocationId: number): Promise<void> => {
    await apiClient.post(`/api/allocations/${allocationId}/checkout`);
  },
};

export default allocationService;

