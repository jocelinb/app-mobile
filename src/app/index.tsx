import { Redirect } from 'expo-router';
import { useAuthStore } from '@/shared/stores/authStore';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    // Vous pouvez afficher un splash screen ici
    return null;
  }

  // Rediriger vers le bon layout selon l'état d'authentification
  if (isAuthenticated) {
    return <Redirect href="/(app)/home" />;
  } else {
    return <Redirect href="/(auth)/login" />;
  }
}