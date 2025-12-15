import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import * as SecureStore from 'expo-secure-store';
import { useAuthStore } from '@shared/stores/authStore';
import { authApi } from '@features/auth/api';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import { ScreenWrapper } from '@shared/components/layout/ScreenWrapper';
import { Config } from '@/shared/services/config';

const loginSchema = z.object({
  email: z.email('Email invalide').min(1, 'Email requis'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const router = useRouter();
  const { setAuth, setLoading, setError } = useAuthStore();
  const [loginError, setLoginError] = useState<string>('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    setLoginError('');
    
    try {
      // 1. Login pour obtenir le token
      const loginResponse = await authApi.login(data);
      
      if (!loginResponse.success || !loginResponse.data.token) {
        throw new Error(loginResponse.error || 'Échec de la connexion');
      }

      const token = loginResponse.data.token;
      console.log('✅ Token obtenu:', token.substring(0, 20) + '...');
      
      // 2. STOCKER LE TOKEN AVANT TOUTE CHOSE
      console.log('=== ÉTAPE 2: STOCKAGE DU TOKEN ===');
      await SecureStore.setItemAsync(Config.TOKEN_KEY, token);
      console.log('✅ Token stocké dans SecureStore');

      // 2. Récupérer le profil avec le nouveau token
      const customer = await authApi.getProfile();
      
      // 3. Mettre à jour le store
      await setAuth(token, customer);
      
      // 4. Rediriger vers l'app
      router.replace('/(app)/home');
      
    } catch (error: any) {
      console.error('Login error:', error);
      setLoginError(error.message || 'Erreur de connexion');
      setError(error.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenWrapper>
      <View style={styles.container}>
        <Text style={styles.title}>Plateforme Logistique</Text>
        <Text style={styles.subtitle}>Connexion Professionnelle</Text>
        
        {loginError ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{loginError}</Text>
          </View>
        ) : null}

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Email"
              placeholder="votre@email.pro"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Mot de passe"
              placeholder="••••••••"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
              secureTextEntry
            />
          )}
        />

        <Button
          title="Se connecter"
          onPress={handleSubmit(onSubmit)}
          loading={useAuthStore((state) => state.isLoading)}
          style={styles.button}
        />

        <View style={styles.registerLinkContainer}>
          <Text style={styles.registerText}>Pas encore de compte ? </Text>
          <Link href="/register" asChild>
            <TouchableOpacity>
              <Text style={styles.registerLink}>S'inscrire</Text>
            </TouchableOpacity>
          </Link>
        </View>

        <Text style={styles.footerText}>
          Application réservée aux points relais et sous-distributeurs
        </Text>
      </View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 40,
  },
  button: {
    marginTop: 20,
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    color: '#D32F2F',
    textAlign: 'center',
  },
  footerText: {
    marginTop: 40,
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
  },
    registerLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
    marginBottom: 40,
  },
  registerText: {
    color: '#666',
    fontSize: 16,
  },
  registerLink: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
});