import { AsyncPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, distinctUntilChanged, map, of, startWith, switchMap, tap, BehaviorSubject } from 'rxjs';
import { CatalogService } from '../core/catalog.service';
import type { Category, OfferPage } from '../core/models';
import { OfferCardComponent } from '../shared/offer-card.component';
import { OfferMapComponent } from '../shared/offer-map.component';

interface LocationFilter {
  latitude: string;
  longitude: string;
}

interface MarketplaceState {
  loading: boolean;
  page: OfferPage | null;
  error: string | null;
}

@Component({
  selector: 'app-marketplace-page',
  imports: [AsyncPipe, ReactiveFormsModule, RouterLink, OfferCardComponent, OfferMapComponent],
  template: `
    <section class="marketplace">
      <div class="page-heading">
        <div>
          <p class="eyebrow">Le marché Barkaa</p>
          <h1>Les bonnes trouvailles <em>du moment</em></h1>
          <p class="page-heading__intro">Des produits frais et de qualité, sauvés près de chez vous.</p>
        </div>
        <a class="back-link" routerLink="/">← Accueil</a>
      </div>

      <form class="filters" [formGroup]="filterForm" (ngSubmit)="applyFilters()">
        <label class="filter-search">
          <span aria-hidden="true">⌕</span>
          <span class="sr-only">Rechercher une offre</span>
          <input formControlName="search" placeholder="Produit, commerçant…" />
        </label>
        <label>
          <span class="sr-only">Catégorie</span>
          <select formControlName="categoryId">
            <option value="">Toutes les catégories</option>
            @for (category of categories$ | async; track category.id) {
              <option [value]="category.id">{{ category.name }}</option>
            }
          </select>
        </label>
        <label>
          <span class="sr-only">Région</span>
          <select formControlName="region">
            <option value="">Toutes les régions</option>
            <option value="grand-tunis">Grand Tunis</option>
          </select>
        </label>
        <label>
          <span class="sr-only">Ville</span>
          <input formControlName="city" placeholder="Ville (ex. La Marsa)" />
        </label>
        <label class="price-filter">
          <span class="sr-only">Prix maximum en dinars</span>
          <input formControlName="maxPrice" type="number" min="0" step="0.5" placeholder="Prix max (DT)" />
        </label>
        <button class="button button--primary" type="submit">Filtrer</button>
      </form>
      <div class="location-actions">
        <button class="button button--outline" type="button" (click)="useCurrentLocation()">
          Trouver autour de moi (25 km)
        </button>
        @if (hasLocationFilter()) {
          <button class="text-button" type="button" (click)="clearLocation()">Retirer ma position</button>
        }
        @if (locationMessage()) {
          <p role="status">{{ locationMessage() }}</p>
        }
      </div>

      @if (state(); as current) {
        @if (current.loading) {
          <div class="state-card" role="status"><span class="loader"></span>Recherche des offres…</div>
        } @else if (current.error) {
          <div class="state-card state-card--error" role="alert">
            <span class="state-icon" aria-hidden="true">!</span>
            <h2>Les offres ne sont pas disponibles pour le moment</h2>
            <p>{{ current.error }}</p>
            <button class="button button--outline" type="button" (click)="reload()">Réessayer</button>
          </div>
        } @else if (!current.page?.items?.length) {
          <div class="state-card">
            <span class="state-icon" aria-hidden="true">⌕</span>
            <h2>Aucune offre pour ces critères</h2>
            <p>Essayez une autre ville ou élargissez votre recherche.</p>
            <button class="button button--outline" type="button" (click)="clearFilters()">Effacer les filtres</button>
          </div>
        } @else {
          <div class="results-heading">
            <p><strong>{{ current.page?.pagination?.total }}</strong> offres à découvrir</p>
            <span>Des trouvailles ajoutées près de vous</span>
          </div>
          @if (current.page; as page) {
            <app-offer-map [offers]="page.items" />
          }
          <div class="offer-grid">
            @for (offer of current.page?.items; track offer.id) {
              <app-offer-card [offer]="offer" />
            }
          </div>
          @if (current.page; as page) {
            @if (page.pagination.total > page.pagination.limit) {
              <nav class="pagination" aria-label="Pagination">
                <button class="button button--outline" type="button" [disabled]="page.pagination.page <= 1" (click)="changePage(page.pagination.page - 1)">← Précédent</button>
                <span>Page {{ page.pagination.page }} sur {{ pages(page.pagination.total, page.pagination.limit) }}</span>
                <button class="button button--outline" type="button" [disabled]="page.pagination.page >= pages(page.pagination.total, page.pagination.limit)" (click)="changePage(page.pagination.page + 1)">Suivant →</button>
              </nav>
            }
          }
        }
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .marketplace { width: min(100% - 3rem, 76rem); margin: 0 auto; padding: 3rem 0 1rem; }
    .page-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 2rem; }
    .eyebrow { margin: 0 0 .7rem; color: var(--green); font-size: .76rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
    h1 { margin: 0; font-size: clamp(2.2rem, 5vw, 3.75rem); line-height: 1.05; letter-spacing: -.065em; }
    h1 em { color: var(--green); font-style: normal; }
    .page-heading__intro { margin: .8rem 0 0; color: var(--muted); line-height: 1.6; }
    .back-link { color: var(--green-dark); font-size: .88rem; font-weight: 700; text-decoration: none; white-space: nowrap; }
    .filters { display: grid; grid-template-columns: minmax(12rem, 1.6fr) minmax(10rem, 1fr) minmax(9rem, 1fr) minmax(8rem, .8fr) minmax(8rem, .8fr) auto; gap: .65rem; margin-bottom: .8rem; padding: .75rem; border: 1px solid var(--line); border-radius: .9rem; background: white; }
    .filters label { display: flex; min-width: 0; align-items: center; gap: .45rem; }
    .filters input, .filters select { width: 100%; min-width: 0; height: 2.8rem; padding: 0 .75rem; border: 1px solid transparent; border-radius: .55rem; background: #f7f8f5; color: var(--ink); outline-color: #9dbc9c; }
    .filter-search { padding-left: .5rem; color: var(--green); font-size: 1.25rem; }
    .filter-search input { padding-left: .2rem; }
    .button { display: inline-flex; min-height: 2.75rem; align-items: center; justify-content: center; padding: .65rem .95rem; border: 0; border-radius: .6rem; font-weight: 750; cursor: pointer; white-space: nowrap; }
    .button--primary { background: var(--green); color: white; }
    .button--primary:hover:not(:disabled) { background: var(--green-dark); }
    .button--outline { border: 1px solid var(--line); background: white; color: var(--green-dark); }
    .button:disabled { opacity: .5; cursor: not-allowed; }
    .location-actions { display: flex; align-items: center; flex-wrap: wrap; gap: .75rem; margin-bottom: 1.75rem; }
    .location-actions p { margin: 0; color: var(--muted); font-size: .85rem; }
    .text-button { padding: .5rem; border: 0; background: transparent; color: var(--green-dark); font-size: .85rem; font-weight: 700; cursor: pointer; }
    .results-heading { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin: 0 0 1.15rem; color: var(--muted); font-size: .88rem; }
    .results-heading p { margin: 0; }
    .results-heading strong { color: var(--ink); }
    .offer-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.1rem; }
    .state-card { display: flex; min-height: 17rem; align-items: center; justify-content: center; flex-direction: column; padding: 2rem; border: 1px dashed #cbd6c7; border-radius: 1rem; background: #f8faf5; text-align: center; }
    .state-card h2 { margin: .8rem 0 .35rem; font-size: 1.2rem; }
    .state-card p { max-width: 31rem; margin: 0 0 1.1rem; color: var(--muted); line-height: 1.5; }
    .state-card--error { border-color: #edc0b9; background: #fff8f6; }
    .state-icon { display: grid; width: 3rem; aspect-ratio: 1; place-items: center; border-radius: 50%; background: var(--green-pale); color: var(--green); font-size: 1.5rem; font-weight: 800; }
    .state-card--error .state-icon { background: #f9e1dc; color: #a44337; }
    .loader { width: 1.5rem; aspect-ratio: 1; margin-bottom: .8rem; border: 3px solid #dce7d9; border-top-color: var(--green); border-radius: 50%; animation: spin .75s linear infinite; }
    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 2rem; color: var(--muted); font-size: .87rem; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 1000px) { .offer-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } .filters { grid-template-columns: repeat(4, minmax(0, 1fr)); } .filter-search { grid-column: span 2; } }
    @media (max-width: 720px) { .offer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .filters { grid-template-columns: repeat(2, minmax(0, 1fr)); } .filter-search { grid-column: span 2; } .filters button { grid-column: span 2; } }
    @media (max-width: 480px) { .marketplace { width: min(100% - 2rem, 76rem); padding-top: 2.2rem; } .page-heading { align-items: flex-start; flex-direction: column; } .offer-grid { gap: .7rem; } .results-heading span { display: none; } .pagination { gap: .45rem; font-size: .75rem; } .pagination .button { padding: .55rem; font-size: .77rem; } }
  `,
})
export class MarketplacePageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogService);
  private readonly formBuilder = inject(FormBuilder).nonNullable;
  protected readonly locationFilter = new BehaviorSubject<LocationFilter | null>(null);
  protected readonly locationMessage = signal('');
  protected readonly hasLocationFilter = signal(false);

  protected readonly filterForm = this.formBuilder.group({
    search: '',
    categoryId: '',
    region: '',
    city: '',
    maxPrice: '',
  });

  protected readonly categories$ = this.catalog.getCategories().pipe(catchError(() => of([] as Category[])));

  protected readonly state = toSignal(
    combineLatest([this.route.queryParamMap, this.locationFilter]).pipe(
      map(([params, location]) => ({
        search: params.get('search') ?? '',
        categoryId: params.get('categoryId') ?? '',
        region: params.get('region') ?? '',
        city: params.get('city') ?? '',
        maxPrice: params.get('maxPrice') ?? '',
        page: params.get('page') ?? '1',
        limit: '12',
        refresh: params.get('refresh') ?? '',
        latitude: location?.latitude ?? '',
        longitude: location?.longitude ?? '',
        radiusKm: location ? '25' : '',
      })),
      distinctUntilChanged((previous, current) => JSON.stringify(previous) === JSON.stringify(current)),
      tap(({ search, categoryId, region, city, maxPrice }) =>
        this.filterForm.patchValue({ search, categoryId, region, city, maxPrice }, { emitEvent: false }),
      ),
      switchMap(({ refresh: _refresh, ...filters }) =>
        this.catalog.getOffers(filters).pipe(
          map((page): MarketplaceState => ({ loading: false, page, error: null })),
          startWith({ loading: true, page: null, error: null } satisfies MarketplaceState),
          catchError((error: unknown) =>
            of({
              loading: false,
              page: null,
              error: this.errorMessage(error),
            } satisfies MarketplaceState),
          ),
        ),
      ),
    ),
    { initialValue: { loading: true, page: null, error: null } as MarketplaceState },
  );

  protected applyFilters() {
    const form = this.filterForm.getRawValue();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { ...form, page: 1 },
      queryParamsHandling: 'merge',
    });
  }

  protected clearFilters() {
    this.filterForm.reset({ search: '', categoryId: '', region: '', city: '', maxPrice: '' });
    this.clearLocation();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { search: null, categoryId: null, region: null, city: null, maxPrice: null, page: null },
      queryParamsHandling: 'merge',
    });
  }

  protected useCurrentLocation() {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.locationMessage.set('La géolocalisation est indisponible. Saisissez votre ville pour filtrer les offres.');
      return;
    }

    this.locationMessage.set('Recherche de votre position…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        this.locationFilter.next({
          latitude: String(coords.latitude),
          longitude: String(coords.longitude),
        });
        this.hasLocationFilter.set(true);
        this.filterForm.patchValue({ city: '' });
        this.locationMessage.set('Offres recherchées dans un rayon de 25 km autour de vous.');
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { city: null, page: 1 },
          queryParamsHandling: 'merge',
        });
      },
      () => {
        this.locationMessage.set('Position non disponible. Vous pouvez saisir votre ville manuellement.');
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
    );
  }

  protected clearLocation() {
    this.locationFilter.next(null);
    this.hasLocationFilter.set(false);
    this.locationMessage.set('');
  }

  protected reload() {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { refresh: Date.now() },
      queryParamsHandling: 'merge',
    });
  }

  protected changePage(page: number) {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page },
      queryParamsHandling: 'merge',
    });
  }

  protected pages(total: number, limit: number) {
    return Math.max(1, Math.ceil(total / limit));
  }

  private errorMessage(error: unknown) {
    if (error instanceof HttpErrorResponse && error.status === 0) {
      return 'Le serveur est injoignable. Vérifiez que l’API est démarrée.';
    }
    return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
  }
}
