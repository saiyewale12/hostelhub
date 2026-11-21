import apiClient from './apiClient';

export interface RoomPhotoUploadResponse {
  imageUrl: string;
  originalName: string;
}

export const roomService = {
  async uploadPhoto(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post<RoomPhotoUploadResponse>('/api/rooms/upload-photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.imageUrl;
  },
};
