import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import type { Category, Offer, OfferPage } from './models';

interface ApiOffer {
  id: string;
  seller_id: string;
  title: string;
  description: string | null;
  original_price: string | number;
  discounted_price: string | number;
  quantity: number;
  expires_at: string;
  category_name: string;
  shop_name: string;
  city: string | null;
  latitude: number | string | null;
  longitude: number | string | null;
  fulfillment_methods: string[];
  images?: Array<{ id: string; url: string; alt_text: string | null }>;
}

interface ApiOfferPage {
  items: ApiOffer[];
  pagination: OfferPage['pagination'];
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);

  getCategories() {
    return this.http
      .get<{ items: Category[] }>('/api/categories')
      .pipe(map((result) => result.items));
  }

  getOffers(filters: Record<string, string>) {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) {
        params = params.set(key, value);
      }
    }

    return this.http
      .get<ApiOfferPage>('/api/offers', { params })
      .pipe(
        map(
          (page): OfferPage => ({
            ...page,
            items: page.items.map((offer) => this.mapOffer(offer)),
          }),
        ),
      );
  }

  getOffer(id: string) {
    return this.http
      .get<ApiOffer>(`/api/offers/${encodeURIComponent(id)}`)
      .pipe(map((offer) => this.mapOffer(offer)));
  }

  private mapOffer(offer: ApiOffer): Offer {
    return {
      id: offer.id,
      sellerId: offer.seller_id,
      title: offer.title,
      description: offer.description,
      originalPrice: Number(offer.original_price),
      discountedPrice: Number(offer.discounted_price),
      quantity: offer.quantity,
      expiresAt: offer.expires_at,
      categoryName: offer.category_name,
      shopName: offer.shop_name,
      city: offer.city,
      latitude: offer.latitude == null ? null : Number(offer.latitude),
      longitude: offer.longitude == null ? null : Number(offer.longitude),
      fulfillmentMethods: offer.fulfillment_methods ?? [],
      images: (offer.images ?? []).map((image) => ({
        id: image.id,
        url: image.url,
        altText: image.alt_text,
      })),
    };
  }
}
