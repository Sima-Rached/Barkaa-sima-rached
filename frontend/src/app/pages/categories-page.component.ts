import { BannerDecoComponent } from '../shared/banner-deco.component';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { CatalogService } from '../core/catalog.service';
import type { Category } from '../core/models';
import { offerIllustration } from '../core/offer-illustration';

/** Toutes les catégories, avec une photo et le nombre d’offres disponibles. */
@Component({
  selector: 'app-categories-page',
  imports: [BannerDecoComponent, RouterLink],
  template: `
    <section class="categories-page">
      <header class="categories-banner butter-band">
        <app-banner-deco [items]="['baguette', 'strawberry', 'carrot', 'apple']" />
        <div class="categories-banner__body">
          <p class="categories-banner__eyebrow">Catégories</p>
          <h1 class="hand-title">Que voulez-vous sauver aujourd’hui ?</h1>
          <p>Boulangerie, fruits et légumes, plats préparés… Choisissez un rayon pour voir les invendus disponibles près de chez vous.</p>
        </div>
        <p class="categories-banner__ar" lang="ar" dir="rtl" aria-hidden="true">الأصناف</p>
      </header>

      @if (categories() === null) {
        <div class="category-grid" aria-busy="true">
          @for (placeholder of [1, 2, 3, 4, 5, 6]; track placeholder) { <div class="category-card skeleton" aria-hidden="true"></div> }
        </div>
      } @else {
        <ul class="category-grid">
          @for (category of categories(); track category.id) {
            <li>
              <a class="category-card" [routerLink]="['/categories', category.slug]">
                <img [src]="photo(category)" alt="" loading="lazy" />
                <span class="category-card__shade" aria-hidden="true"></span>
                <span class="category-card__text">
                  <strong>{{ category.name }}</strong>
                  <small>{{ countLabel(category) }}</small>
                </span>
              </a>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .categories-page { width: min(100% - 2.5rem, var(--container)); margin: 1.5rem auto 3.5rem; display: grid; gap: 2rem; }
    .categories-banner { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding: clamp(2rem, 5vw, 3.25rem) clamp(4.5rem, 11vw, 8.5rem); color: var(--ink); text-align: center; animation: rise .6s cubic-bezier(.2,.9,.3,1.2) both; }
    .categories-banner__body { position: relative; z-index: 1; flex: 1; }
    .categories-banner__eyebrow { display: inline-block; margin: 0 0 .6rem; padding: .3rem .85rem; border: 1.5px solid var(--cocoa); border-radius: 999px; background: var(--cream); font-size: .74rem; font-weight: 800; letter-spacing: .16em; text-transform: uppercase; }
    .categories-banner h1 { margin: 0; font-size: clamp(2.3rem, 5.4vw, 3.6rem); line-height: 1.05; }
    .categories-banner p { max-width: 34rem; margin: .8rem auto 0; color: var(--ink-soft); font-size: 1.02rem; line-height: 1.55; }
    .categories-banner .categories-banner__ar { max-width: none; position: relative; z-index: 1; margin: 0 !important; color: var(--brand); font-family: "Aref Ruqaa", "Cairo", Tahoma, serif; font-size: clamp(2rem, 5vw, 3.4rem); font-weight: 700; line-height: 1; text-shadow: .05em .05em 0 var(--cream); white-space: nowrap; animation: wiggle 4s ease-in-out infinite; }
    .category-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 1.1rem; margin: 0; padding: 0; list-style: none; }
    .category-grid li { animation: rise .55s cubic-bezier(.2,.9,.3,1.2) both; }
    .category-grid li:nth-child(2) { animation-delay: .06s; } .category-grid li:nth-child(3) { animation-delay: .12s; } .category-grid li:nth-child(4) { animation-delay: .18s; } .category-grid li:nth-child(5) { animation-delay: .24s; } .category-grid li:nth-child(n + 6) { animation-delay: .3s; }
    .category-card { position: relative; display: block; aspect-ratio: 4 / 3; overflow: hidden; border: 1.5px solid var(--cocoa); border-radius: var(--radius-lg); background: var(--surface-2); color: var(--cream); text-decoration: none; transition: transform .3s cubic-bezier(.2,.9,.3,1.4), box-shadow .3s; }
    .category-card:hover, .category-card:focus-visible { transform: translate(-3px, -4px) rotate(-.8deg); box-shadow: var(--shadow-pop); }
    .category-card img { width: 100%; height: 100%; object-fit: cover; transition: transform .35s ease; }
    .category-card:hover img { transform: scale(1.05); }
    .category-card__shade { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 40%, rgb(74 40 16 / 85%) 100%); }
    .category-card__text { position: absolute; inset: auto 1.1rem 1rem; display: grid; gap: .15rem; }
    .category-card strong { font-family: var(--font-display); font-size: 1.4rem; font-weight: 800; }
    .category-card small { font-family: var(--font-display); font-style: italic; }
    .category-card small { opacity: .9; }
    .skeleton { animation: pulse 1.2s ease-in-out infinite alternate; }
    @keyframes pulse { to { opacity: .55; } }
    @media (max-width: 560px) { .categories-banner { flex-direction: column; padding-inline: 1.25rem; } }
  `,
})
export class CategoriesPageComponent {
  private readonly catalog = inject(CatalogService);

  protected readonly categories = toSignal<Category[] | null>(this.catalog.getCategories(), { initialValue: null });
  /** Nombre d’offres par nom de catégorie (le catalogue renvoie le nom, pas l’identifiant). */
  private readonly counts = toSignal(
    this.catalog.getOffers({ limit: '100' }).pipe(
      map((page) => {
        const counts = new Map<string, number>();
        for (const offer of page.items) counts.set(offer.categoryName, (counts.get(offer.categoryName) ?? 0) + 1);
        return counts;
      }),
      catchError(() => of(null)),
    ),
    { initialValue: null },
  );
  private readonly countByName = computed(() => this.counts());

  protected photo(category: Category) {
    return offerIllustration({ title: '', categoryName: category.name }).src;
  }

  protected countLabel(category: Category) {
    const counts = this.countByName();
    if (!counts) return 'Voir les offres';
    const count = counts.get(category.name) ?? 0;
    return count === 0 ? 'Aucune offre pour le moment' : `${count} offre${count > 1 ? 's' : ''} disponible${count > 1 ? 's' : ''}`;
  }
}
