import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import type { Category } from '../core/models';
import { scrollBehavior } from './motion';
import { RevealDirective } from './reveal.directive';

interface CategoryItem {
  label: string;
  image: string;
  imageAlt: string;
  match: string[];
  categoryId: string;
}

@Component({
  selector: 'app-category-carousel',
  imports: [RevealDirective],
  template: `
    <section class="category-section" id="categories" aria-labelledby="category-title">
      <div class="section-head" appReveal>
        <h2 class="section-chip" id="category-title">Par Catégorie</h2>
      </div>
      <div class="carousel-frame">
        <button class="carousel-arrow" type="button" aria-label="Défiler les catégories vers la gauche" (click)="scroll(-1)">←</button>
        <div
          #track
          class="category-track"
          style="scroll-snap-type: x proximity; overflow-x: auto; touch-action: pan-x;"
          (keydown)="onKeydown($event)"
        >
          @for (item of items; track item.label) {
            <button
              class="category-item"
              type="button"
              appReveal
              style="scroll-snap-align: start;"
              [class.is-selected]="item.categoryId !== '' && item.categoryId === selectedCategoryId()"
              [attr.aria-pressed]="item.categoryId !== '' && item.categoryId === selectedCategoryId()"
              (click)="select(item)"
            >
              <span class="category-image"><img [src]="item.image" [alt]="item.imageAlt" /></span>
              <span>{{ item.label }}</span>
            </button>
          }
        </div>
        <button class="carousel-arrow" type="button" aria-label="Défiler les catégories vers la droite" (click)="scroll(1)">→</button>
      </div>
    </section>
  `,
})
export class CategoryCarouselComponent {
  readonly categories = input<Category[]>([]);
  readonly selectedCategoryId = input('');
  readonly categorySelected = output<{ id: string; label: string }>();
  private readonly track = viewChild<ElementRef<HTMLDivElement>>('track');

  private readonly definitions = [
    { label: 'Légumes & Fruits', image: '/images/landing/category-vegetables.png', imageAlt: 'Illustration de légumes et fruits', match: ['fruit', 'légume', 'legume'] },
    { label: 'Viandes', image: '/images/landing/category-meat.png', imageAlt: 'Illustration de viande', match: ['viande', 'boucher'] },
    { label: 'Viennoiserie', image: '/images/landing/category-bakery.png', imageAlt: 'Illustration de viennoiseries', match: ['viennoiser', 'boulanger', 'pain'] },
    { label: 'Douceurs', image: '/images/landing/category-desserts.png', imageAlt: 'Illustration de desserts', match: ['douceur', 'dessert', 'pâtisserie', 'patisserie'] },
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
    this.track()?.nativeElement.scrollBy({ left: direction * 250, behavior: scrollBehavior() });
  }

  private normalize(value: string) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
  }
}
