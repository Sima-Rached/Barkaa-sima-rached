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
      <label>
        <span>Recherche</span>
        <input name="search" [value]="filters().search" placeholder="Produit, commerçant…" />
      </label>
      <label>
        <span>Ville</span>
        <input name="city" [value]="filters().city" placeholder="Ex. La Marsa" />
      </label>
      <label>
        <span>Catégorie</span>
        <select name="categoryId" [value]="filters().categoryId">
          <option value="">Toutes</option>
          @for (category of categories(); track category.id) {
            <option [value]="category.id">{{ category.name }}</option>
          }
        </select>
      </label>
      <label>
        <span>Zone</span>
        <select name="region" [value]="filters().region">
          <option value="">Toutes les zones</option>
          <option value="grand-tunis">Grand Tunis</option>
          <option value="Tunis">Tunis</option>
          <option value="Ariana">Ariana</option>
          <option value="Ben Arous">Ben Arous</option>
          <option value="Manouba">Manouba</option>
        </select>
      </label>
      <label class="filter-open">
        <span>Disponible aujourd’hui</span>
        <span><input name="availableToday" type="checkbox" value="true" [checked]="filters().availableToday === 'true'" /> Oui</span>
      </label>
      <label>
        <span>Prix max (TND)</span>
        <input name="maxPrice" type="number" min="0" step="0.5" [value]="filters().maxPrice" placeholder="Max TND" />
      </label>
      <label>
        <span>Remise minimale</span>
        <select name="minDiscount" [value]="filters().minDiscount">
          <option value="">Toutes</option>
          <option value="30">30 %</option>
          <option value="50">50 %</option>
          <option value="60">60 %</option>
          <option value="70">70 %</option>
        </select>
      </label>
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
