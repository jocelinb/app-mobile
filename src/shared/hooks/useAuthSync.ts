import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import * as SecureStore from 'expo-secure-store';
import { Config } from '../services/config';
import { authApi } from '@/features/auth/api';

export const useAuthSync = () => {
  const { setAuth, logout, setLoading } = useAuthStore();

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setLoading(true);
        
        // 1. Vérifier si un token existe
        const token = await SecureStore.getItemAsync(Config.TOKEN_KEY);
        
        if (!token) {
          // Pas de token, rester déconnecté
          setLoading(false);
          return;
        }

        // 2. Récupérer le profil pour valider le token
        const customer = await authApi.getProfile();
        
        // 3. Mettre à jour le store
        await setAuth(token, customer);
        
      } catch (error) {
        console.error('Auth sync error:', error);
        // Token invalide ou expiré
        await logout();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);
};