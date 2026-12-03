export interface Offer {
  id: string;
  title: string;
  description: string | null;
  originalPrice: number;
  discountedPrice: number;
  quantity: number;
  expiresAt: string;
  categoryName: string;
  shopName: string;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  fulfillmentMethods: string[];
  images: OfferImage[];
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
