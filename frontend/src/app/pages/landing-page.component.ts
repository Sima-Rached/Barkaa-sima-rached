import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink, type ParamMap } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, distinctUntilChanged, map, of, shareReplay, startWith, switchMap } from 'rxjs';
import { CatalogService } from '../core/catalog.service';
import { environment } from '../../environments/environment';
import type { Category, Offer } from '../core/models';
import { CategoryCarouselComponent } from '../shared/category-carousel.component';

import { DailyOffersComponent } from '../shared/daily-offers.component';
import { FilterBarComponent, type LandingFilters } from '../shared/filter-bar.component';
import { LandingHeroComponent } from '../shared/landing-hero.component';
import { OfferGridComponent } from '../shared/offer-grid.component';
import { VendorCarouselComponent } from '../shared/vendor-carousel.component';

interface LandingState {
  loading: boolean;
  offers: Offer[];
  total: number;
  error: string | null;
}

interface CategoriesState {
  items: Category[];
  error: string | null;
}

const EMPTY_FILTERS: LandingFilters = {
  search: '',
  city: '',
  categoryId: '',
  region: '',
  maxPrice: '',
  minDiscount: '',
  sellerId: '',
  availableToday: '',
};

const CATALOG_LIMIT = '100';

function filtersFrom(params: ParamMap): LandingFilters {
  return {
    search: params.get('search') ?? '',
    city: params.get('city') ?? '',
    categoryId: params.get('categoryId') ?? '',
    region: params.get('region') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    minDiscount: params.get('minDiscount') ?? '',
    sellerId: params.get('sellerId') ?? '',
    availableToday: params.get('availableToday') === 'true' ? 'true' : '',
  };
}

@Component({
  selector: 'app-landing-page',
  imports: [
    CategoryCarouselComponent,
    RouterLink,
    DailyOffersComponent,
    FilterBarComponent,
    LandingHeroComponent,
    OfferGridComponent,
    VendorCarouselComponent,
  ],
  template: `
    <app-landing-hero />

    <div class="landing-content">
      @if (demoData) {
        <p class="demo-banner" role="status">Données de démonstration</p>
      } @else if (catalog.usingFallback()) {
        <p class="demo-banner" role="status">Catalogue fictif de secours</p>
      }
      <app-category-carousel
        [categories]="categoriesState().items"
        [selectedCategoryId]="filters().categoryId"
        (categorySelected)="selectCategory($event)"
      />
      @if (categoriesState().error) {
        <p class="inline-error" role="status">{{ categoriesState().error }}</p>
      }

      <div class="seller-daily-row">
        <app-vendor-carousel
          [offers]="catalogState().offers"
          [selectedSellerId]="filters().sellerId"
          (vendorSelected)="selectVendor($event)"
        />
        <app-daily-offers [offers]="featuredOffers()" />
      </div>

      <app-filter-bar
        [categories]="categoriesState().items"
        [filters]="filters()"
        (filtersChange)="applyFilters($event)"
      />

      @if (offersState(); as current) {
        @if (current.loading) {
          <section class="offer-loading" aria-label="Chargement des offres" aria-busy="true">
            <p class="sr-only">Chargement des offres…</p>
            <div class="skeleton-grid">
              @for (placeholder of skeletons; track placeholder) {
                <div class="offer-skeleton" aria-hidden="true">
                  <span></span><i></i><i></i><b></b>
                </div>
              }
            </div>
          </section>
        } @else if (current.error) {
          <section class="landing-state landing-state--error" role="alert">
            <h2>Les offres ne sont pas disponibles pour le moment</h2>
            <p>{{ current.error }}</p>
            <button type="button" class="state-button" (click)="retry()">Réessayer</button>
          </section>
        } @else if (current.offers.length === 0) {
          <section class="landing-state">
            <h2>Aucune offre pour ces critères</h2>
            <p>Essayez une autre ville ou élargissez vos filtres.</p>
            <button type="button" class="state-button" (click)="clearFilters()">Élargir les filtres</button>
          </section>
        } @else {
          <div class="offers-heading" id="offres">
            <h2>Les offres près de vous</h2>
            <div class="offers-heading__actions">
              <span>{{ current.total }} offre{{ current.total > 1 ? 's' : '' }}</span>
              <a routerLink="/marketplace">Tout voir <span aria-hidden="true">→</span></a>
            </div>
          </div>
          <app-offer-grid [offers]="current.offers" />
        }
      }
    </div>
  `,
})
export class LandingPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly catalog = inject(CatalogService);
  protected readonly skeletons = [1, 2, 3, 4];
  protected readonly demoData = !!(environment as { useDemoData?: boolean }).useDemoData;

  private readonly filters$ = this.route.queryParamMap.pipe(
    map(filtersFrom),
    distinctUntilChanged((first, second) => JSON.stringify(first) === JSON.stringify(second)),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  protected readonly filters = toSignal(this.filters$, { initialValue: EMPTY_FILTERS });

  protected readonly categoriesState = toSignal(
    this.catalog.getCategories().pipe(
      map((items): CategoriesState => ({ items, error: null })),
      catchError(() =>
        of({
          items: [],
          error: 'Les catégories ne sont pas disponibles. Les offres restent consultables.',
        } satisfies CategoriesState),
      ),
    ),
    { initialValue: { items: [], error: null } as CategoriesState },
  );

  protected readonly offersState = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => ({
        filters: filtersFrom(params),
        refresh: params.get('refresh') ?? '',
      })),
      distinctUntilChanged((first, second) => JSON.stringify(first) === JSON.stringify(second)),
      switchMap(({ filters }) =>
        this.catalog.getOffers({
          ...filters,
          page: '1',
          limit: CATALOG_LIMIT,
        }).pipe(
          map((page): LandingState => ({
            loading: false,
            offers: page.items,
            total: page.pagination.total,
            error: null,
          })),
          startWith({ loading: true, offers: [], total: 0, error: null } satisfies LandingState),
          catchError((error: unknown) =>
            of({
              loading: false,
              offers: [],
              total: 0,
              error: this.errorMessage(error),
            } satisfies LandingState),
          ),
        ),
      ),
    ),
    { initialValue: { loading: true, offers: [], total: 0, error: null } as LandingState },
  );

  /** Unfiltered catalog: keeps vendor list and featured offers stable. */
  protected readonly catalogState = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => params.get('refresh') ?? ''),
      distinctUntilChanged(),
      switchMap(() =>
        this.catalog.getOffers({ page: '1', limit: CATALOG_LIMIT }).pipe(
          map((page) => ({ offers: page.items })),
          catchError(() => of({ offers: [] as Offer[] })),
        ),
      ),
    ),
    { initialValue: { offers: [] as Offer[] } },
  );

  protected readonly featuredOffers = computed(() => {
    const offers = this.catalogState().offers;
    const featured = ['Vegetable Mix', 'Mystery Dessert Box'].map((title) => offers.find((offer) => offer.title === title));
    return featured.every((offer) => offer !== undefined) ? featured as Offer[] : offers.slice(0, 2);
  });

  protected selectVendor(sellerId: string) {
    this.applyFilters({ ...this.filters(), sellerId });
  }

  protected applyFilters(filters: LandingFilters) {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.queryParams(filters),
    });
  }

  protected selectCategory(selection: { id: string; label: string }) {
    this.applyFilters({
      ...this.filters(),
      search: selection.id ? '' : selection.label,
      categoryId: selection.id,
    });
  }

  protected clearFilters() {
    this.applyFilters(EMPTY_FILTERS);
  }

  protected retry() {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { refresh: Date.now() },
      queryParamsHandling: 'merge',
    });
  }

  private queryParams(filters: LandingFilters) {
    return {
      search: filters.search || null,
      city: filters.city || null,
      categoryId: filters.categoryId || null,
      region: filters.region || null,
      maxPrice: filters.maxPrice || null,
      minDiscount: filters.minDiscount || null,
      sellerId: filters.sellerId || null,
      availableToday: filters.availableToday || null,
      refresh: null,
    };
  }

  private errorMessage(error: unknown) {
    if (error instanceof HttpErrorResponse && error.status === 0) {
      return 'Le serveur est injoignable. Vérifiez que l’API est démarrée.';
    }
    return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
  }
}
