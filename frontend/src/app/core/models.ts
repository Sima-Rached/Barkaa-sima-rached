export interface Offer {
  id: string;
  sellerId: string;
  title: string;
  description: string | null;
  originalPrice: number;
  discountedPrice: number;
  quantity: number;
  expiresAt: string;
  categoryName: string;
  shopName: string;
  /** Logo du vendeur (optionnel). Sans logo, les initiales sont affichées. */
  sellerLogoUrl?: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  fulfillmentMethods: string[];
  images: OfferImage[];
  categoryId?: string;
  kind?: 'box' | 'article';
  itemMin?: number;
  itemMax?: number;
  possibleItems?: string[];
  allergens?: string[];
  region?: string;
  distanceKm?: number;
  validityDate?: string;
}

export interface OfferImage {
  id: string;
  url: string;
  altText: string | null;
}

export interface OfferPage {
  items: Offer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'CUSTOMER' | 'SELLER' | 'ADMIN';
}

export interface LoginResponse {
  accessToken: string;
  tokenType: 'Bearer';
  user: User;
}

export type FulfillmentMethod = 'DELIVERY' | 'PICKUP';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY_FOR_PICKUP'
  | 'OUT_FOR_DELIVERY'
  | 'COMPLETED'
  | 'CANCELLED';

export const orderStatusLabels: Record<OrderStatus, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  PREPARING: 'En préparation',
  READY_FOR_PICKUP: 'Prête à retirer',
  OUT_FOR_DELIVERY: 'En livraison',
  COMPLETED: 'Terminée',
  CANCELLED: 'Annulée',
};

export interface OrderItem {
  id: string;
  offerId: string;
  offerTitle: string;
  shopName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  fulfillmentMethod: FulfillmentMethod;
  deliveryAddress: string | null;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
}
