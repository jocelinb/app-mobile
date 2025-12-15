export interface GroupOrder {
  id: number;
  public_id: string;
  total_amount: number;
  status: GroupOrderStatus;
  pickup_point_id: number;
  created_at: string;
  updated_at: string;
  user_id?: number;
  participants?: Participant[];
  pickupPoint?: PickupPoint;
}

export interface Participant {
  id: number;
  external_client_id: string;
  email?: string;
  amount: number;
  confirmed_at?: string;
  expires_at?: string;
  paid_at?: string;
  provider?: string;
  authorization_id?: string;
  authorized_amount?: number;
  authorized_at?: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  name: string;
  reference: string;
  quantity: number;
  unit_price: number;
}

export interface PickupPoint {
  id: number;
  name: string;
  street_address: string;
  city: string;
  postal_code: string;
  country_code: string;
}

export type GroupOrderStatus = 
  | 'collecting'
  | 'ready_to_pay'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface DailyStats {
  open_count: number;
  delivered_count: number;
  pickup_point_id: number;
}

export interface PublicGroupOrder {
  public_id: string;
  total_amount: number;
  status: GroupOrderStatus;
  free_shipping_min: number;
  participant_count: number;
}