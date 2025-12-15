// Types globaux pour l'application

declare global {
  // Extensions pour React Navigation
  declare namespace ReactNavigation {
    interface RootParamList {
      '(auth)': undefined;
      '(app)': undefined;
      'home': undefined;
      'profile': undefined;
      'groupOrders/[trackingId]': { trackingId: string };
    }
  }
}

  // Déclarer process pour TypeScript
  namespace NodeJS {
    interface ProcessEnv {
      EXPO_PUBLIC_API_URL: string;
      EXPO_PUBLIC_API_TIMEOUT: string;
      [key: string]: string;
    }
}

export {};