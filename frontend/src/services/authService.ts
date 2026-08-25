import apiClient from './apiClient';
import type { AuthUser, SignUpData, SignUpResponse } from '../types';

interface LoginCredentials {
  email: string;
  password: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthUser> {
    const response = await apiClient.post<AuthUser>('/api/users/login', credentials);
    return response.data;
  },

  async signUp(data: SignUpData): Promise<SignUpResponse> {
    const payload = {
      name: data.name,
      email: data.email,
      password: data.password,
      phone: data.phone,
      role: data.role || 'STUDENT',
      ...(data.hostelId ? { hostelId: data.hostelId } : {}),
    };
    const response = await apiClient.post<SignUpResponse>('/api/users', payload);
    return response.data;
  },
};
