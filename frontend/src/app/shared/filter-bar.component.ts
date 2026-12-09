import { Component, input, output } from '@angular/core';
import type { Category } from '../core/models';

export interface LandingFilters {
  search: string;
  city: string;
  categoryId: string;
  region: string;
  maxPrice: string;
  minDiscount: string;
  sellerId: string;
  availableToday: string;
}

@Component({
  selector: 'app-filter-bar',
  template: `
    <form class="landing-filters" aria-label="Filtres des offres" (submit)="submit($event)">
      <div class="filter-search">
        <input name="search" type="search" aria-label="Recherche" [value]="filters().search" placeholder="Pain, oranges, pâtisserie…" />
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m15.5 15.5 5 5"></path></svg>
      </div>
      <input name="city" aria-label="Ville" [value]="filters().city" placeholder="Ville, ex. La Marsa" />
      <select name="categoryId" aria-label="Catégorie" [value]="filters().categoryId">
        <option value="">Toutes catégories</option>
        @for (category of categories(); track category.id) {
          <option [value]="category.id">{{ category.name }}</option>
        }
      </select>
      <select name="region" aria-label="Zone" [value]="filters().region">
        <option value="">Toutes zones</option>
        <option value="grand-tunis">Grand Tunis</option>
        <option value="Tunis">Tunis</option>
        <option value="Ariana">Ariana</option>
        <option value="Ben Arous">Ben Arous</option>
        <option value="Manouba">Manouba</option>
      </select>
      <select name="availableToday" aria-label="Disponibilité" [value]="filters().availableToday">
        <option value="">Toutes disponibilités</option>
        <option value="true">Disponible aujourd’hui</option>
      </select>
      <input name="maxPrice" type="number" min="0" step="0.5" aria-label="Prix maximum en TND" [value]="filters().maxPrice" placeholder="Max TND" />
      <select name="minDiscount" aria-label="Remise minimale" [value]="filters().minDiscount">
        <option value="">Toutes remises</option>
        <option value="30">30 % et plus</option>
        <option value="50">50 % et plus</option>
        <option value="60">60 % et plus</option>
        <option value="70">70 % et plus</option>
      </select>
      <button class="filter-submit" type="submit">Voir les offres</button>
    </form>
  `,
})
export class FilterBarComponent {
  readonly categories = input<Category[]>([]);
  readonly filters = input.required<LandingFilters>();
  readonly filtersChange = output<LandingFilters>();

  protected submit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    const values = new FormData(form);
    this.filtersChange.emit({
      search: values.get('search')?.toString().trim() ?? '',
      city: values.get('city')?.toString().trim() ?? '',
      categoryId: values.get('categoryId')?.toString() ?? '',
      region: values.get('region')?.toString() ?? '',
      maxPrice: values.get('maxPrice')?.toString() ?? '',
      minDiscount: values.get('minDiscount')?.toString() ?? '',
      sellerId: this.filters().sellerId,
      availableToday: values.get('availableToday') ? 'true' : '',
    });
  }
}
