import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Category } from '../core/models';

interface CategoryItem {
  label: string;
  image: string;
  imageAlt: string;
  match: string[];
  categoryId: string;
}

@Component({
  selector: 'app-category-carousel',
  imports: [RouterLink],
  template: `
    <section class="categories" id="categories" aria-labelledby="category-title">
      <div class="section-head">
        <div>
          <p class="eyebrow">Explorer</p>
          <h2 id="category-title">Par catégorie</h2>
        </div>
        <div class="arrows">
          <a class="all-link" routerLink="/categories">Toutes les catégories →</a>
          <button type="button" aria-label="Défiler les catégories vers la gauche" (click)="scroll(-1)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6" /></svg>
          </button>
          <button type="button" aria-label="Défiler les catégories vers la droite" (click)="scroll(1)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
          </button>
        </div>
      </div>
      <div #track class="track" (keydown)="onKeydown($event)">
        @for (item of items; track item.label; let index = $index) {
          <button
            class="category-item"
            type="button"
            [class.is-selected]="item.categoryId !== '' && item.categoryId === selectedCategoryId()"
            [attr.aria-pressed]="item.categoryId !== '' && item.categoryId === selectedCategoryId()"
            (click)="select(item)"
          >
            <span class="category-image" [style.background]="tints[index % tints.length]">
              <img [src]="item.image" [alt]="item.imageAlt" />
            </span>
            <span class="category-label">{{ item.label }}</span>
          </button>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    svg { width: 1.1rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
    .categories { padding: 1rem 0 0; }
    .section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1.25rem; }
    .section-head .eyebrow { margin-bottom: .35rem; }
    h2 { margin: 0; font-size: clamp(1.7rem, 3.4vw, 2.3rem); font-weight: 900; }
    .arrows { display: flex; align-items: center; gap: .5rem; }
    .all-link { margin-right: .5rem; color: var(--brand); font-size: .9rem; font-weight: 700; text-decoration: none; white-space: nowrap; }
    .arrows button { width: 2.5rem; height: 2.5rem; display: grid; place-items: center; border: 1.5px solid var(--cocoa); border-radius: 50%; background: var(--cream); color: var(--ink); cursor: pointer; transition: transform .2s cubic-bezier(.2,.9,.3,1.4), background .2s, box-shadow .2s; }
    .arrows button:hover { background: var(--butter); transform: translate(-1px, -2px); box-shadow: 2px 3px 0 var(--cocoa); }
    .track { display: grid; grid-auto-columns: minmax(9.5rem, 1fr); grid-auto-flow: column; gap: 1rem; overflow-x: auto; padding: .25rem .1rem 1rem; scroll-snap-type: x proximity; scrollbar-width: none; }
    .track::-webkit-scrollbar { display: none; }
    .category-item {
      display: grid;
      justify-items: center;
      gap: .75rem;
      padding: 1rem .75rem 1.1rem;
      border: 1.5px solid var(--cocoa);
      border-radius: var(--radius-lg);
      background: var(--surface);
      color: var(--ink);
      cursor: pointer;
      scroll-snap-align: start;
      transition: transform .3s cubic-bezier(.2,.9,.3,1.4), box-shadow .3s, background .2s;
    }
    .category-item:hover { transform: translate(-2px, -4px); box-shadow: var(--shadow-pop); }
    .category-item.is-selected { background: var(--butter); box-shadow: var(--shadow-pop); }
    .category-image { width: 5rem; aspect-ratio: 1; display: grid; place-items: center; overflow: visible; border: 1.5px solid var(--cocoa); border-radius: 50%; }
    .category-image img { width: 88%; height: 88%; object-fit: contain; filter: drop-shadow(0 6px 5px rgb(74 40 16 / 22%)); transition: transform .35s cubic-bezier(.2,.9,.3,1.6); }
    .category-item:hover .category-image img { transform: scale(1.18) rotate(-8deg) translateY(-4px); }
    .category-label { font-family: var(--font-display); font-size: .95rem; font-weight: 700; }
    @media (max-width: 600px) { .arrows button { display: none; } .track { grid-auto-columns: 8rem; gap: .65rem; } .category-image { width: 4rem; } }
  `,
})
export class CategoryCarouselComponent {
  readonly categories = input<Category[]>([]);
  readonly selectedCategoryId = input('');
  readonly categorySelected = output<{ id: string; label: string }>();
  private readonly track = viewChild<ElementRef<HTMLDivElement>>('track');
  protected readonly tints = ['#fde27a', '#f9d3c0', '#fbeab8', '#f5c6d4', '#d4e3b3', '#fff3c4'];

  private readonly definitions = [
    { label: 'Légumes & Fruits', image: '/images/deco/carrot.png', imageAlt: 'Carottes fraîches', match: ['fruit', 'légume', 'legume'] },
    { label: 'Viandes', image: '/images/landing/category-meat.png', imageAlt: 'Illustration de viande', match: ['viande', 'boucher'] },
    { label: 'Viennoiserie', image: '/images/deco/croissant.png', imageAlt: 'Croissant', match: ['viennoiser', 'boulanger', 'pain'] },
    { label: 'Douceurs', image: '/images/deco/cupcake.png', imageAlt: 'Cupcake au chocolat', match: ['douceur', 'dessert', 'pâtisserie', 'patisserie'] },
    { label: 'Boissons', image: '/images/landing/category-drinks.png', imageAlt: 'Illustration de boissons', match: ['boisson', 'drink'] },
    { label: 'Épicerie', image: '/images/landing/market-bag.webp', imageAlt: 'Sac de courses avec des produits d’épicerie', match: ['épicerie', 'epicerie'] },
  ];

  get items(): CategoryItem[] {
    const categories = this.categories();
    return this.definitions.map((definition) => {
      const match = categories.find((category) => {
        const name = this.normalize(category.name);
        return definition.match.some((word) => name.includes(this.normalize(word)));
      });
      return { ...definition, categoryId: match?.id ?? '' };
    });
  }

  protected select(item: CategoryItem) {
    const active = item.categoryId !== '' && item.categoryId === this.selectedCategoryId();
    this.categorySelected.emit(active ? { id: '', label: '' } : { id: item.categoryId, label: item.label });
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const buttons = Array.from(this.track()?.nativeElement.querySelectorAll('button') ?? []);
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    buttons[index + (event.key === 'ArrowRight' ? 1 : -1)]?.focus();
  }

  protected scroll(direction: number) {
    this.track()?.nativeElement.scrollBy({ left: direction * 250, behavior: 'smooth' });
  }

  private normalize(value: string) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
  }
}
