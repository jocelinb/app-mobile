import { apiClient } from '@/shared/services/api';
import type {
  LoginRequest,
  LoginResponse,
  ProfileResponse,
  UpdateProfileRequest,
  Customer,
  RegisterRequest,
  RegisterResponse,

} from './types';
import { Config } from '@/shared/services/config';

export const authApi = {
  // Inscription
  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>(
      '/customers/register',
      data
    );
    return response.data;
  },

  // Login
  // login: async (credentials: LoginRequest): Promise<LoginResponse> => {
  //   const response = await apiClient.post<LoginResponse>(
  //     '/customers/login',
  //     credentials
  //   );
  //   return response.data;
  // },
    login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    console.log('🔐 LOGIN AVEC FETCH - Début');
    console.log('URL:', `${Config.API_URL}/customers/login`);
    console.log('Données:', credentials);
    
    try {
      const response = await fetch(`${Config.API_URL}/customers/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(credentials)
      });
      
      console.log('📡 Réponse - Status:', response.status);
      const responseText = await response.text();
      console.log('📡 Réponse - Body:', responseText);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${responseText}`);
      }
      
      const data = JSON.parse(responseText);
      console.log('✅ Login réussi avec fetch:', data);
      return data;
      
    } catch (error) {
      console.error('❌ Erreur fetch:', error);
      throw error;
    }
  },

  getProfile: async (): Promise<Customer> => {
    const response = await apiClient.get<ProfileResponse>('/customers/me');
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to fetch profile');
    }
    return response.data.data;
  },

  updateProfile: async (data: UpdateProfileRequest): Promise<Customer> => {
    const response = await apiClient.put<ProfileResponse>('/customers/me', data);
    if (!response.data.success) {
      throw new Error(response.data.error || 'Failed to update profile');
    }
    return response.data.data;
  },

  deleteAccount: async (): Promise<void> => {
    await apiClient.delete('/customers/me');
  },
};