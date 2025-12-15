import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/shared/stores/authStore';
import { authApi } from '@/features/auth/api';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { Card } from '@/shared/components/ui/Card';
import { ScreenWrapper } from '@/shared/components/layout/ScreenWrapper';

const profileSchema = z.object({
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  email: z.string().email('Email invalide'),
  phone: z.string().optional(),
  birth_date: z.string().optional(),
  password: z.string().min(6, 'Minimum 6 caractères').optional(),
  confirmPassword: z.string().optional(),
}).refine(
  (data) => {
    if (data.password && data.password !== data.confirmPassword) {
      return false;
    }
    return true;
  },
  {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  }
);

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfileScreen() {
  const router = useRouter();
  const { customer, updateCustomer, logout } = useAuthStore();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: customer?.first_name || '',
      last_name: customer?.last_name || '',
      email: customer?.email || '',
      phone: customer?.phone || '',
      birth_date: customer?.birth_date || '',
    },
  });

  // Récupérer les données fraîches du profil
  const { data: freshProfile, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: () => authApi.getProfile(),
    enabled: !!customer,
  });

  // Mutation pour mettre à jour le profil
  const updateMutation = useMutation({
    mutationFn: (data: ProfileFormData) => {
      // Ne pas envoyer confirmPassword au backend
      const { confirmPassword, ...updateData } = data;
      return authApi.updateProfile(updateData);
    },
    onSuccess: (updatedCustomer) => {
      // Mettre à jour le store local
      updateCustomer(updatedCustomer);
      
      // Invalider les requêtes liées
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      
      // Réinitialiser le formulaire
      reset({
        first_name: updatedCustomer.first_name || '',
        last_name: updatedCustomer.last_name || '',
        email: updatedCustomer.email,
        phone: updatedCustomer.phone || '',
        birth_date: updatedCustomer.birth_date || '',
      });
      
      setIsEditing(false);
      Alert.alert('Succès', 'Profil mis à jour avec succès');
    },
    onError: (error: any) => {
      Alert.alert('Erreur', error.message || 'Échec de la mise à jour');
    },
  });

  const handleDeleteAccount = () => {
    Alert.alert(
      'Supprimer le compte',
      'Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await authApi.deleteAccount();
              await logout();
              router.replace('/(auth)/login');
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer le compte');
            }
          },
        },
      ]
    );
  };

  const onSubmit = async (data: ProfileFormData) => {
    // Nettoyer les données
    const cleanedData = {
      ...data,
      // Si birth_date est une chaîne vide, mettre undefined
      birth_date: data.birth_date?.trim() === '' ? undefined : data.birth_date,
      // Idem pour phone
      phone: data.phone?.trim() === '' ? undefined : data.phone,
    };
    
    // Enlever confirmPassword si présent
    const { confirmPassword, ...dataToSend } = cleanedData;
    
    updateMutation.mutate(dataToSend);
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <ScreenWrapper>
        <View style={styles.centered}>
          <Text>Chargement du profil...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView style={styles.container}>
        <Card style={styles.headerCard}>
          <Text style={styles.name}>
            {customer?.first_name || 'Non'} {customer?.last_name || 'renseigné'}
          </Text>
          <Text style={styles.role}>Point Relais / Distributeur</Text>
          <Text style={styles.memberSince}>
            Membre depuis {new Date(customer?.created_at || '').toLocaleDateString('fr-FR')}
          </Text>
        </Card>

        <Card title="Informations Professionnelles">
          <Controller
            control={control}
            name="first_name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Prénom"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.first_name?.message}
                editable={isEditing}
              />
            )}
          />

          <Controller
            control={control}
            name="last_name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Nom"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.last_name?.message}
                editable={isEditing}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={isEditing}
              />
            )}
          />

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Téléphone"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.phone?.message}
                keyboardType="phone-pad"
                editable={isEditing}
              />
            )}
          />

          {isEditing && (
            <>
              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Nouveau mot de passe"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.password?.message}
                    secureTextEntry
                    editable={isEditing}
                    placeholder="Laisser vide pour ne pas changer"
                  />
                )}
              />

              <Controller
                control={control}
                name="confirmPassword"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Confirmer le mot de passe"
                    value={value || ''}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.confirmPassword?.message}
                    secureTextEntry
                    editable={isEditing}
                  />
                )}
              />
            </>
          )}
        </Card>

        <View style={styles.actions}>
          {!isEditing ? (
            <>
              <Button
                title="Modifier le profil"
                onPress={() => setIsEditing(true)}
                variant="outline"
              />
              <Button
                title="Déconnexion"
                onPress={logout}
                variant="outline"
                style={styles.logoutButton}
              />
            </>
          ) : (
            <>
              <View style={styles.editActions}>
                <Button
                  title="Annuler"
                  onPress={handleCancel}
                  variant="outline"
                  style={styles.cancelButton}
                />
                <Button
                  title="Enregistrer"
                  onPress={handleSubmit(onSubmit)}
                  loading={updateMutation.isPending}
                  style={styles.saveButton}
                />
              </View>
            </>
          )}
        </View>

        <Card style={styles.dangerZone}>
          <Text style={styles.dangerTitle}>Zone dangereuse</Text>
          <Text style={styles.dangerText}>
            La suppression de compte est définitive et supprime toutes vos données.
          </Text>
          <Button
            title="Supprimer mon compte"
            onPress={handleDeleteAccount}
            variant="outline"
            style={styles.deleteButton}
          />
        </Card>
      </ScrollView>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCard: {
    alignItems: 'center',
    marginBottom: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  role: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  memberSince: {
    fontSize: 12,
    color: '#999',
  },
  actions: {
    marginBottom: 20,
    gap: 10,
  },
  editActions: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelButton: {
    flex: 1,
  },
  saveButton: {
    flex: 2,
  },
  logoutButton: {
    borderColor: '#FF3B30',
  },
  dangerZone: {
    borderColor: '#FF3B30',
    borderWidth: 1,
  },
  dangerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
    marginBottom: 8,
  },
  dangerText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  deleteButton: {
    borderColor: '#FF3B30',
  },
});