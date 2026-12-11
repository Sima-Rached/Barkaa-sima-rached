import { AsyncPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, distinctUntilChanged, map, of, startWith, switchMap, tap, BehaviorSubject } from 'rxjs';
import { CatalogService } from '../core/catalog.service';
import type { Category, OfferPage } from '../core/models';
import { OfferGridComponent } from '../shared/offer-grid.component';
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
  imports: [AsyncPipe, ReactiveFormsModule, OfferGridComponent, OfferMapComponent],
  template: `
    <section class="page marketplace">
      <header class="page-header">
        <div>
          <p class="eyebrow">Le marché Barkaa</p>
          <h1>Les bonnes trouvailles du moment</h1>
          <p>Des produits frais et de qualité, sauvés près de chez vous.</p>
        </div>
      </header>

      <form class="filters" [formGroup]="filterForm" (ngSubmit)="applyFilters()">
        <label class="filter-search">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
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
        <label>
          <span class="sr-only">Prix maximum en dinars</span>
          <input formControlName="maxPrice" type="number" min="0" step="0.5" placeholder="Prix max (TND)" />
        </label>
        <button class="button button--primary" type="submit">Filtrer</button>
      </form>

      <div class="toolbar">
        <div class="toolbar__location">
          <button class="button button--secondary button--sm" type="button" (click)="useCurrentLocation()">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"></path><circle cx="12" cy="9.5" r="2.5"></circle></svg>
            Autour de moi ({{ radiusKm }} km)
          </button>
          @if (hasLocationFilter()) {
            <button class="button button--ghost button--sm" type="button" (click)="clearLocation()">Retirer ma position</button>
          }
          @if (locationMessage()) {
            <p role="status">{{ locationMessage() }}</p>
          }
        </div>
        @if (state().page; as page) {
          <span class="badge badge--muted">{{ page.pagination.total }} offre{{ page.pagination.total > 1 ? 's' : '' }}</span>
        }
      </div>

      @if (state(); as current) {
        @if (current.loading) {
          <div class="state-card" role="status"><span class="loader"></span>Recherche des offres…</div>
        } @else if (current.error) {
          <div class="state-card state-card--error" role="alert">
            <h2>Les offres ne sont pas disponibles pour le moment</h2>
            <p>{{ current.error }}</p>
            <button class="button button--secondary" type="button" (click)="reload()">Réessayer</button>
          </div>
        } @else if (!current.page?.items?.length) {
          <div class="state-card">
            <h2>Aucune offre pour ces critères</h2>
            <p>Essayez une autre ville ou élargissez votre recherche.</p>
            <button class="button button--secondary" type="button" (click)="clearFilters()">Effacer les filtres</button>
          </div>
        } @else if (current.page; as page) {
          <app-offer-map [offers]="page.items" />
          <app-offer-grid [offers]="page.items" />
          @if (page.pagination.total > page.pagination.limit) {
            <nav class="pagination" aria-label="Pagination">
              <button class="button button--secondary button--sm" type="button" [disabled]="page.pagination.page <= 1" (click)="changePage(page.pagination.page - 1)">← Précédent</button>
              <span>Page {{ page.pagination.page }} sur {{ pages(page.pagination.total, page.pagination.limit) }}</span>
              <button class="button button--secondary button--sm" type="button" [disabled]="page.pagination.page >= pages(page.pagination.total, page.pagination.limit)" (click)="changePage(page.pagination.page + 1)">Suivant →</button>
            </nav>
          }
        }
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    svg { width: 1rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .filters {
      display: grid;
      grid-template-columns: minmax(12rem, 2fr) repeat(4, minmax(0, 1fr)) auto;
      gap: .5rem;
      padding: .5rem;
      border: 1.5px solid var(--cocoa);
      border-radius: var(--radius-lg);
      background: var(--surface);
      box-shadow: var(--shadow-pop);
    }
    .filters label { position: relative; display: flex; min-width: 0; }
    .filters input, .filters select { width: 100%; min-width: 0; border-color: var(--line-strong); background: var(--cream); font-size: .88rem; }
    .filter-search svg { position: absolute; top: 50%; left: .8rem; width: 1.05rem; color: var(--muted); transform: translateY(-50%); pointer-events: none; }
    .filter-search input { padding-left: 2.4rem; }
    .toolbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: .75rem; margin: 1rem 0 1.5rem; }
    .toolbar__location { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; }
    .toolbar__location p { margin: 0; color: var(--muted); font-size: .85rem; }
    app-offer-map { display: block; margin-bottom: 1.5rem; }
    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 2.5rem; color: var(--muted); font-size: .88rem; }
    @media (max-width: 1000px) { .filters { grid-template-columns: repeat(3, minmax(0, 1fr)); } .filter-search { grid-column: span 3; } }
    @media (max-width: 600px) { .filters { grid-template-columns: 1fr 1fr; } .filter-search, .filters button { grid-column: 1 / -1; } }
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
  /** Rayon de « Autour de moi » : distance de marche ou court trajet. */
  protected readonly radiusKm = 5;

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
        radiusKm: location ? String(this.radiusKm) : '',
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
        this.locationMessage.set(`Offres recherchées dans un rayon de ${this.radiusKm} km autour de vous, les plus proches d’abord.`);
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
