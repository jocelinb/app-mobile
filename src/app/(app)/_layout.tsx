import { Stack } from 'expo-router';
import { useAuthStore } from '@shared/stores/authStore';
import { Redirect } from 'expo-router';
import { Header } from '@shared/components/layout/Header';

export default function AppLayout() {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack
      screenOptions={{
        header: (props) => <Header {...props} />,
      }}
    >
      <Stack.Screen 
        name="home" 
        options={{ title: 'Accueil' }}
      />
      <Stack.Screen 
        name="profile" 
        options={{ title: 'Mon Profil' }}
      />
      <Stack.Screen 
        name="group-orders/[publicId]" 
        options={{ title: 'Détail Commande' }}
      />
    </Stack>
  );
}