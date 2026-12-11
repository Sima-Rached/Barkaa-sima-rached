import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { CatalogService } from '../core/catalog.service';
import { discountPercent } from '../core/demo-offers';
import type { Category, Offer } from '../core/models';
import { offerIllustration } from '../core/offer-illustration';
import { OfferGridComponent } from '../shared/offer-grid.component';

type SortKey = 'ending' | 'discount' | 'price';

interface CategoryState {
  loading: boolean;
  category: Category | null;
  categories: Category[];
  offers: Offer[];
  error: boolean;
}

/** Une catégorie : bannière photo, tri des offres et accès aux autres rayons. */
@Component({
  selector: 'app-category-page',
  imports: [OfferGridComponent, RouterLink],
  template: `
    @if (state(); as current) {
      <section class="category-page">
        <a class="back-link" routerLink="/categories">← Toutes les catégories</a>

        @if (!current.loading && !current.category) {
          <div class="state-card">
            <h1>Catégorie introuvable</h1>
            <p>Cette catégorie n’existe pas ou a été renommée.</p>
            <a class="button button--primary" routerLink="/categories">Voir les catégories</a>
          </div>
        } @else {
          <header class="category-hero">
            <img [src]="photo()" alt="" />
            <div class="category-hero__shade" aria-hidden="true"></div>
            <div class="category-hero__text">
              <p class="category-hero__eyebrow">Catégorie</p>
              <h1>{{ current.category?.name ?? '…' }}</h1>
              @if (!current.loading) {
                <p>{{ current.offers.length }} offre{{ current.offers.length > 1 ? 's' : '' }} à sauver près de chez vous</p>
              }
            </div>
          </header>

          <div class="toolbar">
            <div class="sort" role="group" aria-label="Trier les offres">
              <span>Trier :</span>
              @for (option of sortOptions; track option.key) {
                <button type="button" [class.is-active]="sort() === option.key" [attr.aria-pressed]="sort() === option.key" (click)="sort.set(option.key)">{{ option.label }}</button>
              }
            </div>
            <a class="map-link" routerLink="/marketplace" [queryParams]="{ categoryId: current.category?.id }">Voir sur la carte →</a>
          </div>

          @if (current.loading) {
            <div class="state-card" role="status">Chargement des offres…</div>
          } @else if (current.error) {
            <div class="state-card" role="alert">Les offres ne sont pas disponibles pour le moment.</div>
          } @else if (sorted().length === 0) {
            <div class="state-card">
              <h2>Aucune offre dans cette catégorie pour le moment</h2>
              <p>Les commerçants publient leurs invendus au fil de la journée : revenez un peu plus tard.</p>
              <a class="button button--secondary" routerLink="/marketplace">Voir tout le marché</a>
            </div>
          } @else {
            <app-offer-grid [offers]="sorted()" />
          }

          @if (others().length) {
            <nav class="others" aria-label="Autres catégories">
              <h2>Autres catégories</h2>
              <div>
                @for (category of others(); track category.id) {
                  <a [routerLink]="['/categories', category.slug]">{{ category.name }}</a>
                }
              </div>
            </nav>
          }
        }
      </section>
    }
  `,
  styles: `
    :host { display: block; }
    .category-page { width: min(100% - 2.5rem, var(--container)); margin: 0 auto; padding: 1.5rem 0 3.5rem; display: grid; gap: 1.25rem; }
    .back-link { color: var(--brand-dark); font-weight: 700; text-decoration: none; }
    .category-hero { position: relative; min-height: 15rem; overflow: hidden; border: 1.5px solid var(--cocoa); border-radius: var(--radius-lg); background: var(--cocoa); color: var(--cream); box-shadow: var(--shadow-pop); animation: rise .6s cubic-bezier(.2,.9,.3,1.2) both; }
    .category-hero img { animation: hero-zoom 18s ease-in-out infinite alternate; }
    @keyframes hero-zoom { to { transform: scale(1.08); } }
    .category-hero img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .category-hero__shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgb(74 40 16 / 88%) 0%, rgb(74 40 16 / 45%) 55%, transparent 100%); }
    .category-hero__text { position: relative; display: grid; align-content: end; min-height: 15rem; padding: clamp(1.25rem, 4vw, 2.5rem); }
    .category-hero__eyebrow { justify-self: start; margin: 0 0 .5rem; padding: .25rem .8rem; border: 1.5px solid var(--cocoa); border-radius: 999px; background: var(--butter); color: var(--ink); font-size: .78rem; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; opacity: .9; }
    .category-hero h1 { margin: 0; color: var(--butter); font-family: var(--font-hand); font-size: clamp(2.4rem, 6vw, 3.8rem); font-weight: 400; letter-spacing: 0; }
    .category-hero p { margin: .4rem 0 0; }
    .toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem; }
    .sort { display: flex; flex-wrap: wrap; align-items: center; gap: .45rem; }
    .sort span { color: var(--muted); font-size: .88rem; }
    .sort button { min-height: 2.3rem; padding: .25rem .9rem; border: 1px solid var(--line); border-radius: var(--radius-full); background: var(--surface); color: var(--ink-soft); font: inherit; font-size: .86rem; font-weight: 600; cursor: pointer; }
    .sort button.is-active { border-color: var(--brand); background: var(--brand); color: #fff; }
    .map-link { color: var(--brand-dark); font-size: .9rem; font-weight: 700; }
    .state-card { display: grid; gap: .6rem; justify-items: start; padding: 1.5rem; border: 1px dashed var(--line-strong); border-radius: var(--radius); background: var(--surface); }
    .state-card h1, .state-card h2, .state-card p { margin: 0; }
    .others h2 { margin: 1rem 0 .6rem; font-size: 1.1rem; }
    .others div { display: flex; flex-wrap: wrap; gap: .5rem; }
    .others a { display: inline-block; padding: .45rem .95rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius-full); background: var(--cream); color: var(--ink); font-size: .9rem; font-weight: 700; text-decoration: none; transition: transform .2s cubic-bezier(.2,.9,.3,1.4), box-shadow .2s, background .2s; }
    .others a:hover { background: var(--butter); transform: translate(-1px, -2px) rotate(-1deg); box-shadow: 2px 3px 0 var(--cocoa); }
    .others a:hover { background: var(--brand-soft); }
  `,
})
export class CategoryPageComponent {
  private readonly catalog = inject(CatalogService);
  private readonly route = inject(ActivatedRoute);

  protected readonly sortOptions: Array<{ key: SortKey; label: string }> = [
    { key: 'ending', label: 'Bientôt terminées' },
    { key: 'discount', label: 'Meilleure remise' },
    { key: 'price', label: 'Prix le plus bas' },
  ];
  protected readonly sort = signal<SortKey>('ending');

  protected readonly state = toSignal(
    combineLatest([this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')), this.catalog.getCategories()]).pipe(
      switchMap(([slug, categories]) => {
        const category = categories.find((item) => item.slug === slug) ?? null;
        if (!category) {
          return of<CategoryState>({ loading: false, category: null, categories, offers: [], error: false });
        }
        return this.catalog.getOffers({ categoryId: category.id, limit: '100' }).pipe(
          map((page): CategoryState => ({ loading: false, category, categories, offers: page.items, error: false })),
          startWith<CategoryState>({ loading: true, category, categories, offers: [], error: false }),
          catchError(() => of<CategoryState>({ loading: false, category, categories, offers: [], error: true })),
        );
      }),
    ),
    { initialValue: { loading: true, category: null, categories: [], offers: [], error: false } satisfies CategoryState },
  );

  protected readonly photo = computed(
    () => offerIllustration({ title: '', categoryName: this.state().category?.name ?? '' }).src,
  );

  protected readonly others = computed(() => {
    const current = this.state().category;
    return this.state().categories.filter((category) => category.id !== current?.id);
  });

  protected readonly sorted = computed(() => {
    const offers = [...this.state().offers];
    switch (this.sort()) {
      case 'discount':
        return offers.sort((a, b) => discountPercent(b) - discountPercent(a));
      case 'price':
        return offers.sort((a, b) => a.discountedPrice - b.discountedPrice);
      default:
        return offers.sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime());
    }
  });
}
