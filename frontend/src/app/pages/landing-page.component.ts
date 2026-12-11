import { BannerDecoComponent } from '../shared/banner-deco.component';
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
    BannerDecoComponent,
    CategoryCarouselComponent,
    RouterLink,
    DailyOffersComponent,
    FilterBarComponent,
    LandingHeroComponent,
    OfferGridComponent,
    VendorCarouselComponent,
  ],
  template: `
    <app-landing-hero
      [offerCount]="catalogState().offers.length"
      [shopCount]="shopCount()"
      [featured]="featuredOffers().at(0) ?? null"
      (searchSubmitted)="searchFromHero($event)"
    />

    <div class="landing-content">
      @if (demoData) {
        <p class="demo-banner" role="status">Données de démonstration</p>
      } @else if (catalog.usingFallback()) {
        <p class="demo-banner" role="status">API indisponible : catalogue fictif de secours</p>
      }

      <app-category-carousel
        [categories]="categoriesState().items"
        [selectedCategoryId]="filters().categoryId"
        (categorySelected)="selectCategory($event)"
      />
      @if (categoriesState().error) {
        <p class="inline-error" role="status">{{ categoriesState().error }}</p>
      }

      <section class="steps" aria-labelledby="steps-title">
        <h2 id="steps-title" class="sr-only">Comment ça marche</h2>
        @for (step of steps; track step.title; let index = $index) {
          <article class="step">
            <span class="step__number">{{ index + 1 }}</span>
            <div>
              <h3>{{ step.title }}</h3>
              <p>{{ step.text }}</p>
            </div>
          </article>
        }
      </section>

      <app-daily-offers [offers]="featuredOffers()" />

      <section class="offers-section" id="offres" aria-labelledby="offers-title">
        <div class="offers-heading">
          <div>
            <p class="eyebrow">Près de chez vous</p>
            <h2 id="offers-title">Toutes les offres</h2>
          </div>
          <div class="offers-heading__actions">
            @if (!offersState().loading) {
              <span class="badge badge--muted">{{ offersState().total }} offre{{ offersState().total > 1 ? 's' : '' }}</span>
            }
            <a class="button button--secondary button--sm" routerLink="/marketplace">Voir le marché <span aria-hidden="true">→</span></a>
          </div>
        </div>

        <app-vendor-carousel
          [offers]="catalogState().offers"
          [selectedSellerId]="filters().sellerId"
          (vendorSelected)="selectVendor($event)"
        />
        <app-filter-bar
          [categories]="categoriesState().items"
          [filters]="filters()"
          (filtersChange)="applyFilters($event)"
        />

        @if (offersState(); as current) {
          @if (current.loading) {
            <section class="skeleton-grid" aria-label="Chargement des offres" aria-busy="true">
              <p class="sr-only">Chargement des offres…</p>
              @for (placeholder of skeletons; track placeholder) {
                <div class="offer-skeleton" aria-hidden="true">
                  <span class="skeleton"></span><i class="skeleton"></i><i class="skeleton"></i><b class="skeleton"></b>
                </div>
              }
            </section>
          } @else if (current.error) {
            <section class="state-card state-card--error" role="alert">
              <h2>Les offres ne sont pas disponibles pour le moment</h2>
              <p>{{ current.error }}</p>
              <button type="button" class="button button--danger" (click)="retry()">Réessayer</button>
            </section>
          } @else if (current.offers.length === 0) {
            <section class="state-card">
              <h2>Aucune offre pour ces critères</h2>
              <p>Essayez une autre ville ou élargissez vos filtres.</p>
              <button type="button" class="button button--secondary" (click)="clearFilters()">Élargir les filtres</button>
            </section>
          } @else {
            <app-offer-grid [offers]="current.offers" />
          }
        }
      </section>

      <section class="seller-cta" aria-labelledby="seller-cta-title">
        <app-banner-deco [items]="['bread', 'cupcake']" />
        <div class="seller-cta__copy">
          <p class="eyebrow">Commerçants</p>
          <h2 id="seller-cta-title">Vos invendus ont encore de la valeur.</h2>
          <p>Publiez vos produits du jour en quelques secondes et touchez de nouveaux clients du quartier.</p>
        </div>
        <a class="button button--lg seller-cta__button" routerLink="/devenir-vendeur">Devenir vendeur partenaire</a>
      </section>
    </div>
  `,
  styles: `
    :host { display: block; }
    .landing-content { width: min(100% - 2.5rem, var(--container)); display: grid; grid-template-columns: minmax(0, 1fr); gap: 4rem; margin: 0 auto; }
    .landing-content > *, .offers-section > * { min-width: 0; }
    .demo-banner { justify-self: start; margin: 1.25rem 0 -2.75rem; padding: .35rem .8rem; border-radius: var(--radius-full); border: 1.5px solid var(--cocoa); background: var(--cream); color: var(--ink); font-size: .8rem; font-weight: 700; }
    .inline-error { margin: -3rem 0 0; color: var(--muted); font-size: .85rem; }

    .steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
    .step { display: flex; gap: 1rem; padding: 1.35rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius-lg); background: var(--surface); animation: rise .55s cubic-bezier(.2,.9,.3,1.2) both; transition: transform .3s cubic-bezier(.2,.9,.3,1.4), box-shadow .3s; }
    .step:nth-child(2) { animation-delay: .08s; } .step:nth-child(3) { animation-delay: .16s; }
    .step:hover { transform: translate(-3px, -4px) rotate(-.6deg); box-shadow: var(--shadow-pop); }
    .step:hover .step__number { animation: wiggle .5s ease-in-out 2; }
    .step__number { width: 2.4rem; height: 2.4rem; flex: 0 0 auto; display: grid; place-items: center; border: 1.5px solid var(--cocoa); border-radius: 50%; background: var(--butter); color: var(--ink); font-family: var(--font-display); font-size: 1.1rem; font-weight: 800; }
    .step h3 { margin: .1rem 0 .3rem; font-size: 1.1rem; font-weight: 800; }
    .step p { margin: 0; color: var(--muted); font-size: .88rem; line-height: 1.55; }

    .offers-section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1rem; }
    .offers-heading { display: flex; align-items: flex-end; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: .25rem; }
    .offers-heading .eyebrow { margin-bottom: .35rem; }
    .offers-heading h2 { margin: 0; font-size: clamp(1.7rem, 3.4vw, 2.3rem); font-weight: 900; }
    .offers-heading__actions { display: flex; align-items: center; gap: .75rem; }

    .skeleton-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 1.25rem; }
    .offer-skeleton { display: flex; flex-direction: column; gap: .7rem; padding: 0 0 1rem; }
    .offer-skeleton span { display: block; height: 13rem; border-radius: var(--radius); }
    .offer-skeleton i { display: block; width: 70%; height: 1rem; margin-inline: .5rem; }
    .offer-skeleton b { display: block; width: 40%; height: 2.2rem; margin: .5rem .5rem 0; }

    .seller-cta {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1.5rem;
      overflow: hidden;
      padding: clamp(2rem, 5vw, 3.25rem);
      padding-inline: clamp(2rem, 9vw, 7rem);
      border: 1.5px solid var(--cocoa);
      border-radius: var(--radius-lg);
      background: radial-gradient(circle at 85% 20%, rgb(253 226 122 / 22%) 0, transparent 45%), var(--brand);
      color: var(--cream);
      box-shadow: var(--shadow-pop);
    }
    .seller-cta__copy, .seller-cta__button { position: relative; z-index: 1; }
    .seller-cta .eyebrow { color: var(--butter); }
    .seller-cta h2 { max-width: 30rem; margin: 0; color: var(--butter); font-family: var(--font-hand); font-size: clamp(2rem, 4.4vw, 2.9rem); font-weight: 400; letter-spacing: 0; line-height: 1.1; }
    .seller-cta p { max-width: 30rem; margin: .75rem 0 0; line-height: 1.6; }

    @media (max-width: 820px) { .steps { grid-template-columns: 1fr; } .landing-content { gap: 3rem; } }
  `,
})
export class LandingPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly catalog = inject(CatalogService);
  protected readonly skeletons = [1, 2, 3, 4];
  protected readonly steps = [
    { title: 'Repérez une offre', text: 'Les commerçants publient leurs invendus du jour avec au moins 30 % de remise.' },
    { title: 'Réservez en ligne', text: 'Ajoutez au panier et validez votre commande en quelques clics.' },
    { title: 'Récupérez ou recevez', text: 'Retrait en boutique ou livraison, selon ce que propose le commerce.' },
  ];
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
    const featured = ['vegetable mix', 'mystery dessert box'].map((title) =>
      offers.find((offer) => offer.title.toLowerCase() === title),
    );
    return featured.every((offer) => offer !== undefined) ? featured as Offer[] : offers.slice(0, 2);
  });

  protected readonly shopCount = computed(
    () => new Set(this.catalogState().offers.map((offer) => offer.sellerId)).size,
  );

  protected searchFromHero(search: string) {
    void this.router.navigate(['/marketplace'], { queryParams: { search: search || null } });
  }

  protected selectVendor(sellerId: string) {
    this.applyFilters({ ...this.filters(), sellerId });
  }

  protected applyFilters(filters: LandingFilters) {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.queryParams(filters),
    });
  }

  /** Un rayon du carrousel ouvre sa propre page ; sans catégorie liée, la liste complète. */
  protected selectCategory(selection: { id: string; label: string }) {
    const category = this.categoriesState().items.find((item) => item.id === selection.id);
    void this.router.navigate(category ? ['/categories', category.slug] : ['/categories']);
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
