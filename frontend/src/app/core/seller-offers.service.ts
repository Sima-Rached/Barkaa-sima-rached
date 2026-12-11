import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import type { FulfillmentMethod } from './models';

export type OfferStatus = 'ACTIVE' | 'INACTIVE';

export interface SellerOffer {
  id: string;
  categoryId: string;
  categoryName: string;
  title: string;
  description: string | null;
  originalPrice: number;
  discountedPrice: number;
  quantity: number;
  startsAt: string;
  expiresAt: string;
  fulfillmentMethods: FulfillmentMethod[];
  status: OfferStatus;
}

/** Corps attendu par POST /api/offers et PUT /api/offers/:id. */
export interface OfferInput {
  categoryId: string;
  title: string;
  description?: string;
  originalPrice: number;
  discountedPrice: number;
  quantity: number;
  startsAt: string;
  expiresAt: string;
  fulfillmentMethods: FulfillmentMethod[];
  status: OfferStatus;
}

interface ApiSellerOffer {
  id: string;
  category_id: string;
  category_name?: string;
  title: string;
  description: string | null;
  original_price: string | number;
  discounted_price: string | number;
  quantity: number;
  starts_at: string;
  expires_at: string;
  fulfillment_methods: FulfillmentMethod[] | null;
  status: OfferStatus;
}

/**
 * CRUD des offres du vendeur connecté.
 * L'état (liste, chargement, erreur) est exposé en Signals ; chaque mutation
 * met à jour la liste locale sans recharger toute la page.
 */
@Injectable({ providedIn: 'root' })
export class SellerOffersService {
  private readonly http = inject(HttpClient);
  private readonly state = signal<SellerOffer[]>([]);

  readonly offers = this.state.asReadonly();
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly activeCount = computed(
    () => this.state().filter((offer) => offer.status === 'ACTIVE' && !isExpired(offer)).length,
  );

  /** GET /api/offers/mine */
  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.http
      .get<{ items: ApiSellerOffer[] }>('/api/offers/mine')
      .pipe(map((result) => result.items.map(toSellerOffer)))
      .subscribe({
        next: (offers) => {
          this.state.set(offers);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Impossible de charger vos offres. Vérifiez que votre profil vendeur est approuvé.');
          this.loading.set(false);
        },
      });
  }

  /** GET /api/offers/:id */
  getOne(id: string): Observable<SellerOffer> {
    return this.http
      .get<ApiSellerOffer>(`/api/offers/${encodeURIComponent(id)}`)
      .pipe(map(toSellerOffer));
  }

  /** POST /api/offers */
  create(input: OfferInput): Observable<SellerOffer> {
    return this.http.post<ApiSellerOffer>('/api/offers', input).pipe(
      map(toSellerOffer),
      tap((created) => this.state.update((offers) => [created, ...offers])),
    );
  }

  /** PUT /api/offers/:id */
  update(id: string, input: OfferInput): Observable<SellerOffer> {
    return this.http.put<ApiSellerOffer>(`/api/offers/${encodeURIComponent(id)}`, input).pipe(
      map(toSellerOffer),
      tap((updated) =>
        this.state.update((offers) =>
          offers.map((offer) =>
            offer.id === id ? { ...updated, categoryName: updated.categoryName || offer.categoryName } : offer,
          ),
        ),
      ),
    );
  }

  /** DELETE /api/offers/:id */
  remove(id: string): Observable<void> {
    return this.http
      .delete<void>(`/api/offers/${encodeURIComponent(id)}`)
      .pipe(tap(() => this.state.update((offers) => offers.filter((offer) => offer.id !== id))));
  }
}

export function isExpired(offer: Pick<SellerOffer, 'expiresAt'>, now = new Date()) {
  return new Date(offer.expiresAt).getTime() <= now.getTime();
}

function toSellerOffer(offer: ApiSellerOffer): SellerOffer {
  return {
    id: offer.id,
    categoryId: offer.category_id,
    categoryName: offer.category_name ?? '',
    title: offer.title,
    description: offer.description,
    originalPrice: Number(offer.original_price),
    discountedPrice: Number(offer.discounted_price),
    quantity: offer.quantity,
    startsAt: offer.starts_at,
    expiresAt: offer.expires_at,
    fulfillmentMethods: offer.fulfillment_methods ?? ['PICKUP'],
    status: offer.status,
  };
}
