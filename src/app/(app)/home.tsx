import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/shared/stores/authStore';
import { Button } from '@/shared/components/ui/Button';
import { Input } from '@/shared/components/ui/Input';
import { ScreenWrapper } from '@/shared/components/layout/ScreenWrapper';
import { groupOrdersApi } from '@/features/groupOrders/api';

export default function HomeScreen() {
  const router = useRouter();
  const { customer, logout } = useAuthStore();
  const [trackingId, setTrackingId] = useState('');
  const [searchError, setSearchError] = useState('');

  // Pour un MVP, on suppose que le point relais a un ID fixe
  // En réalité, ce serait lié au profil du customer
  const PICKUP_POINT_ID = 1; // À remplacer par l'ID réel du point relais

  // Récupérer les statistiques du point relais
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['pickup-point-stats', PICKUP_POINT_ID],
    queryFn: () => groupOrdersApi.countGroupOrdersByPickupPoint([PICKUP_POINT_ID]),
    enabled: !!customer,
  });

  // Récupérer les commandes ouvertes du point relais
  const { data: openOrders, isLoading: ordersLoading } = useQuery({
    queryKey: ['open-orders', PICKUP_POINT_ID],
    queryFn: () => groupOrdersApi.getGroupOrdersByPickupPoint(PICKUP_POINT_ID),
    enabled: !!customer,
  });

  const handleSearch = async () => {
    if (!trackingId.trim()) {
      setSearchError('Veuillez entrer un numéro de commande');
      return;
    }

    setSearchError('');
    // Le "trackingId" ici est le "public_id" de la commande groupée
    router.push(`/group-orders/${trackingId.trim()}`);
  };

  const handleLogout = async () => {
    await logout();
  };

  return (
    <ScreenWrapper>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.welcome}>
            Bienvenue, {customer?.first_name || customer?.last_name || 'Partenaire'}
          </Text>
          <Text style={styles.subtitle}>
            Point Relais Logistique
          </Text>
          {customer?.email && (
            <Text style={styles.email}>{customer.email}</Text>
          )}
        </View>

        {/* Recherche de commande */}
        <View style={styles.searchSection}>
          <Text style={styles.sectionTitle}>Rechercher une commande</Text>
          <Input
            placeholder="Numéro de commande (ex: ABC123)"
            value={trackingId}
            onChangeText={setTrackingId}
            error={searchError}
            autoCapitalize="characters"
            autoCorrect={false}
          />
          <Button
            title="Rechercher"
            onPress={handleSearch}
            style={styles.searchButton}
          />
        </View>

        {/* Statistiques du point relais */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Activité du jour</Text>
          {statsLoading ? (
            <Text>Chargement des statistiques...</Text>
          ) : (
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {stats?.[PICKUP_POINT_ID]?.open_count || 0}
                </Text>
                <Text style={styles.statLabel}>Commandes ouvertes</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNumber}>
                  {stats?.[PICKUP_POINT_ID]?.delivered_count || 0}
                </Text>
                <Text style={styles.statLabel}>Commandes livrées</Text>
              </View>
            </View>
          )}
        </View>

        {/* Commandes récentes ouvertes */}
        <View style={styles.ordersSection}>
          <Text style={styles.sectionTitle}>Commandes en attente</Text>
          {ordersLoading ? (
            <Text>Chargement des commandes...</Text>
          ) : openOrders && openOrders.length > 0 ? (
            <View style={styles.ordersList}>
              {openOrders.slice(0, 5).map((order) => (
                <View key={order.public_id} style={styles.orderCard}>
                  <Text style={styles.orderId}>#{order.public_id}</Text>
                  <Text style={styles.orderAmount}>
                    {order.total_amount.toFixed(2)} €
                  </Text>
                  <View style={[styles.orderStatus, getOrderStatusStyle(order.status)]}>
                    <Text style={styles.orderStatusText}>
                      {order.status === 'collecting' ? 'En constitution' : 
                       order.status === 'ready_to_pay' ? 'Prêt à payer' : order.status}
                    </Text>
                  </View>
                </View>
              ))}
              {openOrders.length > 5 && (
                <Text style={styles.moreOrders}>
                  +{openOrders.length - 5} autres commandes...
                </Text>
              )}
            </View>
          ) : (
            <Text style={styles.noOrders}>Aucune commande en attente</Text>
          )}
        </View>

        {/* Actions rapides */}
        <View style={styles.actionsSection}>
          <Button
            title="Mon Profil"
            onPress={() => router.push('/profile')}
            variant="outline"
          />
          <Button
            title="Déconnexion"
            onPress={handleLogout}
            variant="outline"
            style={styles.logoutButton}
          />
        </View>
      </ScrollView>
    </ScreenWrapper>
  );
}

function getOrderStatusStyle(status: string): any {
  const colors: Record<string, { backgroundColor: string }> = {
    collecting: { backgroundColor: '#FFECB3' },
    ready_to_pay: { backgroundColor: '#E3F2FD' },
    confirmed: { backgroundColor: '#E8F5E9' },
  };
  return colors[status] || { backgroundColor: '#F5F5F5' };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginBottom: 30,
  },
  welcome: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#999',
  },
  searchSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
  },
  searchButton: {
    marginTop: 10,
  },
  statsSection: {
    marginBottom: 30,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statCard: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 120,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  ordersSection: {
    marginBottom: 30,
  },
  ordersList: {
    gap: 10,
  },
  orderCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderId: {
    fontWeight: '600',
    fontSize: 14,
  },
  orderAmount: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  orderStatus: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  orderStatusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  moreOrders: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
    marginTop: 10,
  },
  noOrders: {
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
  },
  actionsSection: {
    gap: 10,
  },
  logoutButton: {
    borderColor: '#FF3B30',
  },
});