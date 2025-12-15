import { apiClient } from '@/shared/services/api';
import type { 
  GroupOrder, 
  PublicGroupOrder, 
  DailyStats,
  Participant 
} from './types';

export const groupOrdersApi = {
  // Récupérer les détails d'une commande groupée publique
  getPublicGroupOrder: async (publicId: string): Promise<PublicGroupOrder> => {
    const response = await apiClient.get(`/public/${publicId}`);
    return response.data;
  },

  // Récupérer les commandes groupées d'un point relais (pour un marchand)
  getGroupOrdersByPickupPoint: async (pickupPointId: number): Promise<GroupOrder[]> => {
    const response = await apiClient.get(`/pickup-point/${pickupPointId}`);
    return response.data.groupOrders || [];
  },

  // Compter les commandes par point relais
  countGroupOrdersByPickupPoint: async (pickupPointIds: number[]): Promise<Record<number, DailyStats>> => {
    const ids = pickupPointIds.join(',');
    const response = await apiClient.get(`/count-pickup?pickup_point_ids=${ids}`);
    
    const stats: Record<number, DailyStats> = {};
    response.data.countsOpen = response.data.countsOpen || {};
    response.data.countsDelivered = response.data.countsDelivered || {};
    
    pickupPointIds.forEach(id => {
      stats[id] = {
        pickup_point_id: id,
        open_count: response.data.countsOpen[id] || 0,
        delivered_count: response.data.countsDelivered[id] || 0,
      };
    });
    
    return stats;
  },

  // Mettre à jour le statut d'une commande groupée
  updateGroupOrderStatus: async (publicId: string, status: string): Promise<GroupOrder> => {
    const response = await apiClient.patch(`/${publicId}/status`, { status });
    return response.data.groupOrder;
  },

  // Récupérer les détails complets d'une commande groupée
  getGroupOrderDetails: async (groupOrderId: string): Promise<GroupOrder> => {
    const response = await apiClient.get(`/${groupOrderId}`);
    return response.data;
  },

  // Récupérer les commandes groupées du marchand connecté
  getAllGroupOrders: async (): Promise<GroupOrder[]> => {
    const response = await apiClient.get('/');
    return response.data.groupOrders || [];
  },
};