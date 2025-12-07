import apiClient from './client';
import type { ApiResponse, AuthData, User } from '../types';

export const authApi = {
  async register(email: string, password: string, name: string): Promise<AuthData> {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/register', {
      email,
      password,
      name,
    });
    
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Registration failed');
    }
    
    return response.data.data;
  },

  async login(email: string, password: string): Promise<AuthData> {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/login', {
      email,
      password,
    });
    
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Login failed');
    }
    
    return response.data.data;
  },

  async getProfile(): Promise<User> {
    const response = await apiClient.get<ApiResponse<User>>('/auth/me');
    
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get profile');
    }
    
    return response.data.data;
  },

  async searchUsers(query: string): Promise<User[]> {
    const response = await apiClient.get<ApiResponse<User[]>>('/auth/users/search', {
      params: { q: query },
    });
    
    if (!response.data.success || !response.data.data) {
      return [];
    }
    
    return response.data.data;
  },
};

