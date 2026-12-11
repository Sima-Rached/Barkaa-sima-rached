import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { Injectable, InjectionToken, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { SUPPRESS_GLOBAL_ERROR } from './api.interceptor';
import { DEMO_CATEGORIES, filterDemoOffers, getDemoOffer, isDemoId } from './demo-offers';
import type { Category, Offer, OfferPage } from './models';

/** Surchargeable (ex. tests) ; par defaut environment.useDemoData. */
export const CATALOG_USE_DEMO_DATA = new InjectionToken<boolean>('CATALOG_USE_DEMO_DATA', {
  providedIn: 'root',
  factory: () => environment.useDemoData,
});

// Cles de pagination : ne comptent pas comme des filtres.
const PAGINATION_KEYS = new Set(['page', 'limit']);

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
  distance_km?: number | string | null;
  images?: Array<{ id: string; url: string; alt_text: string | null }>;
}

interface ApiOfferPage {
  items: ApiOffer[];
  pagination: OfferPage['pagination'];
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly useDemoData = inject(CATALOG_USE_DEMO_DATA);
  readonly usingFallback = signal(false);

  getCategories(): Observable<Category[]> {
    if (this.useDemoData) {
      return of(this.demoCategories());
    }
    return this.http.get<{ items: Category[] }>('/api/categories', { context: new HttpContext().set(SUPPRESS_GLOBAL_ERROR, true) }).pipe(
      map((result) => (result.items?.length ? result.items : this.demoCategories())),
      catchError(() => of(this.demoCategories())),
    );
  }

  getOffers(filters: Record<string, string>): Observable<OfferPage> {
    if (this.useDemoData) {
      return of(filterDemoOffers(filters));
    }

    const unfiltered = !Object.entries(filters).some(
      ([key, value]) => !PAGINATION_KEYS.has(key) && !!value,
    );
    let params = new HttpParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) {
        params = params.set(key, value);
      }
    }

    return this.http
      .get<ApiOfferPage>('/api/offers', { params, context: new HttpContext().set(SUPPRESS_GLOBAL_ERROR, true) })
      .pipe(
        map(
          (page): OfferPage => ({
            ...page,
            items: page.items.map((offer) => this.mapOffer(offer)),
          }),
        ),
        // Un resultat filtre vide reste vide ; seul un catalogue reellement vide bascule en demo.
        map((page) => {
          if (unfiltered && page.items.length === 0 && !page.pagination?.total) {
            this.usingFallback.set(true);
            return filterDemoOffers(filters);
          }
          this.usingFallback.set(false);
          return page;
        }),
        catchError(() => {
          this.usingFallback.set(true);
          return of(filterDemoOffers(filters));
        }),
      );
  }

  getOffer(id: string): Observable<Offer> {
    if (isDemoId(id)) {
      const demo = getDemoOffer(id);
      return demo ? of(demo) : throwError(() => new Error(`Offre de démonstration introuvable : ${id}`));
    }
    return this.http
      .get<ApiOffer>(`/api/offers/${encodeURIComponent(id)}`)
      .pipe(map((offer) => this.mapOffer(offer)));
  }

  private demoCategories(): Category[] {
    return DEMO_CATEGORIES.map(({ id, name, slug }) => ({ id, name, slug }));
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
      ...(offer.distance_km == null ? {} : { distanceKm: Number(offer.distance_km) }),
      images: (offer.images ?? []).map((image) => ({
        id: image.id,
        url: image.url,
        altText: image.alt_text,
      })),
    };
  }
}
