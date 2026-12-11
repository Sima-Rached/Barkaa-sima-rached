import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';

export type SellerStatus = 'PENDING' | 'APPROVED' | 'SUSPENDED';

export const sellerStatusLabels: Record<SellerStatus, string> = {
  PENDING: 'En attente de validation',
  APPROVED: 'Validée',
  SUSPENDED: 'Suspendue',
};

export interface SellerProfile {
  id: string;
  shopName: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  latitude: number | null;
  longitude: number | null;
  status: SellerStatus;
}

/** Fiche commerçant vue par l’administrateur. */
export interface AdminSeller extends SellerProfile {
  ownerName: string;
  email: string;
  offerCount: number;
  createdAt: string;
}

export interface ShopRequest {
  shopName: string;
  phone?: string;
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
}

export interface ShopLocation {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
}

interface ApiSeller {
  id: string;
  shop_name: string;
  phone: string | null;
  address: string | null;
  city: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
  status: SellerStatus;
  email?: string;
  first_name?: string;
  last_name?: string;
  offer_count?: number;
  created_at?: string;
}

function toProfile(seller: ApiSeller): SellerProfile {
  return {
    id: seller.id,
    shopName: seller.shop_name,
    phone: seller.phone,
    address: seller.address,
    city: seller.city,
    latitude: seller.latitude == null ? null : Number(seller.latitude),
    longitude: seller.longitude == null ? null : Number(seller.longitude),
    status: seller.status,
  };
}

@Injectable({ providedIn: 'root' })
export class SellerProfileService {
  private readonly http = inject(HttpClient);

  getMine() {
    return this.http.get<ApiSeller>('/api/sellers/me').pipe(map(toProfile));
  }

  /** Crée (ou redemande) la boutique : elle repasse en attente de validation. */
  request(shop: ShopRequest) {
    return this.http.post<ApiSeller>('/api/sellers/request', shop).pipe(map(toProfile));
  }

  /** Met à jour la position sans repasser en attente de validation. */
  updateLocation(location: ShopLocation) {
    return this.http.patch<ApiSeller>('/api/sellers/me/location', location).pipe(map(toProfile));
  }

  listAll(status?: SellerStatus) {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<{ items: ApiSeller[] }>('/api/sellers', { params }).pipe(
      map((result) =>
        result.items.map(
          (seller): AdminSeller => ({
            ...toProfile(seller),
            ownerName: `${seller.first_name ?? ''} ${seller.last_name ?? ''}`.trim(),
            email: seller.email ?? '',
            offerCount: seller.offer_count ?? 0,
            createdAt: seller.created_at ?? '',
          }),
        ),
      ),
    );
  }

  setStatus(sellerId: string, status: 'APPROVED' | 'SUSPENDED') {
    return this.http.patch(`/api/sellers/${encodeURIComponent(sellerId)}/status`, { status });
  }
}
