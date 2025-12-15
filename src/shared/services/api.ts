import axios from 'axios';
import { Config } from './config';
import * as SecureStore from 'expo-secure-store';

const apiClient = axios.create({
  baseURL: Config.API_URL,
  timeout: Config.API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token JWT
apiClient.interceptors.request.use(
  async (config) => {
    // DEBUG: Voir ce qui se passe
    console.log('🔍 Intercepteur Axios - URL:', config.url);
    const token = await SecureStore.getItemAsync(Config.TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Gestion des erreurs
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide - déconnexion
      // TODO: Gérer la déconnexion globale
    }
    return Promise.reject(error);
  }
);

export { apiClient };