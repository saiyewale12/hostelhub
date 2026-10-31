import apiClient from './apiClient';
import type { NotificationItem } from '../types';

export const notificationService = {
  /**
   * Fetch notifications for current user.
   */
  async getNotifications(): Promise<NotificationItem[]> {
    const { data } = await apiClient.get<NotificationItem[]>('/api/notifications');
    return data;
  },

  /**
   * Fetch unread notification count.
   */
  async getUnreadCount(): Promise<number> {
    const { data } = await apiClient.get<{ unreadCount: number }>('/api/notifications/unread-count');
    return data.unreadCount;
  },

  /**
   * Mark a notification as read.
   */
  async markAsRead(id: number): Promise<void> {
    await apiClient.patch(`/api/notifications/${id}/read`);
  },

  /**
   * Mark all notifications as read.
   */
  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/api/notifications/read-all');
  },
};

export default notificationService;
