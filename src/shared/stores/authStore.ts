import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { Config } from '../services/config';
import type { Customer } from '@/features/auth/types';

interface AuthState {
  token: string | null;
  customer: Customer | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  setAuth: (token: string, customer: Customer) => Promise<void>;
  logout: () => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateCustomer: (customer: Partial<Customer>) => void;
}

const secureStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return await SecureStore.getItemAsync(name);
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await SecureStore.deleteItemAsync(name);
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      customer: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      setAuth: async (token: string, customer: Customer) => {
        await SecureStore.setItemAsync(Config.TOKEN_KEY, token);
        set({ 
          token, 
          customer, 
          isAuthenticated: true,
          error: null 
        });
      },

      logout: async () => {
        await SecureStore.deleteItemAsync(Config.TOKEN_KEY);
        set({ 
          token: null, 
          customer: null, 
          isAuthenticated: false,
          error: null 
        });
      },

      setLoading: (loading: boolean) => set({ isLoading: loading }),
      
      setError: (error: string | null) => set({ error }),
      
      updateCustomer: (updatedCustomer: Partial<Customer>) => 
        set((state) => ({
          customer: state.customer ? { ...state.customer, ...updatedCustomer } : null
        })),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => secureStorage),
      partialize: (state) => ({ 
        token: state.token,
        customer: state.customer,
        isAuthenticated: state.isAuthenticated
      }),
    }
  )
);