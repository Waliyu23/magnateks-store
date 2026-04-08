import apiClient from '../api-client';
import { Address, ApiResponse, AuthResponse, User } from '@/types';

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export const authApi = {
  register: async (data: RegisterData): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post('/auth/register', data);
    return response.data;
  },

  login: async (data: LoginData): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post('/auth/login', data);
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: UpdateProfileData): Promise<ApiResponse<User>> => {
    const response = await apiClient.put('/auth/profile', data);
    return response.data;
  },

  changePassword: async (data: ChangePasswordData): Promise<ApiResponse<void>> => {
    const response = await apiClient.put('/auth/password', data);
    return response.data;
  },

  forgotPassword: async (email: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  addAddress: async (address: Omit<Address, '_id'>): Promise<ApiResponse<Address[]>> => {
    const response = await apiClient.post('/auth/addresses', address);
    return response.data;
  },

  updateAddress: async (
    addressId: string,
    address: Partial<Address>
  ): Promise<ApiResponse<Address[]>> => {
    const response = await apiClient.put(`/auth/addresses/${addressId}`, address);
    return response.data;
  },

  deleteAddress: async (addressId: string): Promise<ApiResponse<Address[]>> => {
    const response = await apiClient.delete(`/auth/addresses/${addressId}`);
    return response.data;
  },

  setDefaultAddress: async (addressId: string): Promise<ApiResponse<Address[]>> => {
    const response = await apiClient.put(`/auth/addresses/${addressId}/default`);
    return response.data;
  },
};
