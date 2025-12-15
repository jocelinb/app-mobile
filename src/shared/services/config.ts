export const Config = {
  // Les variables doivent être préfixées par EXPO_PUBLIC_ pour être exposées au client
  API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.45:5000',
  API_TIMEOUT: parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '10000', 10),
  TOKEN_KEY: 'auth_token',
  USER_KEY: 'user_data',
} as const;