import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { groupOrdersApi } from '@/features/groupOrders/api';
import { ScreenWrapper } from '@/shared/components/layout/ScreenWrapper';
import { Card } from '@/shared/components/ui/Card';
import { Button } from '@/shared/components/ui/Button';

export default function GroupOrderDetailScreen() {
  const { publicId } = useLocalSearchParams();
  const router = useRouter();

  const { data: groupOrder, isLoading, error } = useQuery({
    queryKey: ['group-order', publicId],
    queryFn: () => groupOrdersApi.getPublicGroupOrder(publicId as string),
    enabled: !!publicId,
  });

  if (isLoading) {
    return (
      <ScreenWrapper>
        <View style={styles.centered}>
          <Text>Chargement des détails de la commande...</Text>
        </View>
      </ScreenWrapper>
    );
  }

  if (error || !groupOrder) {
    return (
      <ScreenWrapper>
        <View style={styles.centered}>
          <Text style={styles.errorText}>
            Commande introuvable ou erreur de chargement
          </Text>
          <Button
            title="Retour"
            onPress={() => router.back()}
            style={styles.backButton}
          />
        </View>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper>
      <ScrollView style={styles.container}>
        <Card style={styles.headerCard}>
          <Text style={styles.publicId}>
            Commande #{groupOrder.public_id}
          </Text>
          <View style={[styles.statusBadge, getStatusStyle(groupOrder.status)]}>
            <Text style={styles.statusText}>
              {getStatusLabel(groupOrder.status)}
            </Text>
          </View>
        </Card>

        <Card title="Informations">
          <Text style={styles.label}>Montant total</Text>
          <Text style={styles.value}>
            {formatCurrency(groupOrder.total_amount)} €
          </Text>
          
          <Text style={styles.label}>Nombre de participants</Text>
          <Text style={styles.value}>{groupOrder.participant_count}</Text>
          
          <Text style={styles.label}>Livraison gratuite à partir de</Text>
          <Text style={styles.value}>
            {formatCurrency(groupOrder.free_shipping_min)} €
          </Text>
        </Card>

        <Card title="Statut">
          <View style={styles.statusInfo}>
            <Text style={styles.statusLabel}>Statut actuel:</Text>
            <Text style={[styles.statusValue, getStatusColor(groupOrder.status)]}>
              {getStatusLabel(groupOrder.status)}
            </Text>
          </View>
          
          {groupOrder.status === 'collecting' && (
            <Text style={styles.infoText}>
              Commande en cours de constitution par les participants
            </Text>
          )}
          
          {groupOrder.status === 'ready_to_pay' && (
            <Text style={styles.infoText}>
              Tous les participants sont prêts, en attente de paiement
            </Text>
          )}
          
          {groupOrder.status === 'confirmed' && (
            <Text style={styles.infoText}>
              Commande confirmée, en préparation chez le marchand
            </Text>
          )}
        </Card>

        <View style={styles.actions}>
          <Button
            title="Retour"
            onPress={() => router.back()}
            variant="outline"
          />
          {['collecting', 'ready_to_pay'].includes(groupOrder.status) && (
            <Button
              title="Mettre à jour le statut"
              onPress={() => {
                // TODO: Implémenter la mise à jour du statut
              }}
            />
          )}
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

// Helper functions
function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    collecting: 'En constitution',
    ready_to_pay: 'Prêt à payer',
    confirmed: 'Confirmée',
    shipped: 'Expédiée',
    delivered: 'Livrée',
    cancelled: 'Annulée',
  };
  return labels[status] || status;
}

function getStatusStyle(status: string): any {
  const colors: Record<string, { backgroundColor: string }> = {
    collecting: { backgroundColor: '#FFA726' }, // Orange
    ready_to_pay: { backgroundColor: '#29B6F6' }, // Bleu
    confirmed: { backgroundColor: '#66BB6A' }, // Vert
    shipped: { backgroundColor: '#42A5F5' }, // Bleu clair
    delivered: { backgroundColor: '#4CAF50' }, // Vert foncé
    cancelled: { backgroundColor: '#EF5350' }, // Rouge
  };
  return colors[status] || { backgroundColor: '#9E9E9E' };
}

function getStatusColor(status: string): any {
  const colors: Record<string, { color: string }> = {
    collecting: { color: '#FFA726' },
    ready_to_pay: { color: '#29B6F6' },
    confirmed: { color: '#66BB6A' },
    shipped: { color: '#42A5F5' },
    delivered: { color: '#4CAF50' },
    cancelled: { color: '#EF5350' },
  };
  return colors[status] || { color: '#9E9E9E' };
}

function formatCurrency(amount: number): string {
  return amount.toFixed(2);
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
    padding: 20,
  },
  errorText: {
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 20,
  },
  backButton: {
    marginTop: 10,
  },
  headerCard: {
    alignItems: 'center',
    marginBottom: 20,
  },
  publicId: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 5,
  },
  statusText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginTop: 10,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
  },
  statusInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 10,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    marginBottom: 20,
  },
});