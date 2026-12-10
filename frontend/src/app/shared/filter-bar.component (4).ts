import { Component, computed, input, output, signal } from '@angular/core';
import type { Category } from '../core/models';
import { RevealDirective } from './reveal.directive';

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

interface ActiveFilter {
  key: keyof LandingFilters;
  label: string;
}

const EMPTY: LandingFilters = {
  search: '',
  city: '',
  categoryId: '',
  region: '',
  maxPrice: '',
  minDiscount: '',
  sellerId: '',
  availableToday: '',
};

@Component({
  selector: 'app-filter-bar',
  imports: [RevealDirective],
  template: `
    <section class="filters" aria-label="Recherche et filtres" appReveal>
      <button
        class="filters-toggle"
        type="button"
        aria-controls="landing-filters"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
        Filtres
        @if (active().length) {
          <span class="filters-toggle__count">{{ active().length }}</span>
        }
      </button>

      <form
        id="landing-filters"
        class="landing-filters"
        [class.is-open]="open()"
        aria-label="Filtres des offres"
        (submit)="submit($event)"
      >
        <label class="field field--search">
          <span>Recherche</span>
          <span class="filter-search">
            <input name="search" type="search" [value]="filters().search" placeholder="Pain, oranges, pâtisserie…" />
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"></circle><path d="m15.5 15.5 5 5"></path></svg>
          </span>
        </label>
        <label class="field field--city">
          <span>Ville</span>
          <input name="city" [value]="filters().city" placeholder="Ex. La Marsa" />
        </label>
        <label class="field field--category">
          <span>Catégorie</span>
          <select name="categoryId" [value]="filters().categoryId">
            <option value="">Toutes catégories</option>
            @for (category of categories(); track category.id) {
              <option [value]="category.id">{{ category.name }}</option>
            }
          </select>
        </label>
        <label class="field field--region">
          <span>Zone</span>
          <select name="region" [value]="filters().region">
            <option value="">Toutes zones</option>
            <option value="grand-tunis">Grand Tunis</option>
            <option value="Tunis">Tunis</option>
            <option value="Ariana">Ariana</option>
            <option value="Ben Arous">Ben Arous</option>
            <option value="Manouba">Manouba</option>
          </select>
        </label>
        <label class="field field--wide">
          <span>Disponibilité</span>
          <select name="availableToday" [value]="filters().availableToday">
            <option value="">Toutes disponibilités</option>
            <option value="true">Disponible aujourd’hui</option>
          </select>
        </label>
        <label class="field field--wide">
          <span>Prix maximum</span>
          <input name="maxPrice" type="number" min="0" step="0.5" [value]="filters().maxPrice" placeholder="Max TND" />
        </label>
        <label class="field field--wide">
          <span>Remise minimale</span>
          <select name="minDiscount" [value]="filters().minDiscount">
            <option value="">Toutes remises</option>
            <option value="30">30 % et plus</option>
            <option value="50">50 % et plus</option>
            <option value="60">60 % et plus</option>
            <option value="70">70 % et plus</option>
          </select>
        </label>
        <button class="filter-submit" type="submit">Voir les offres</button>
      </form>

      @if (active().length) {
        <div class="active-filters" role="group" aria-label="Filtres actifs">
          @for (chip of active(); track chip.key) {
            <button class="filter-chip" type="button" [attr.aria-label]="'Retirer le filtre ' + chip.label" (click)="remove(chip.key)">
              {{ chip.label }} <span aria-hidden="true">×</span>
            </button>
          }
          <button class="filter-reset" type="button" (click)="reset()">Réinitialiser les filtres</button>
        </div>
      }
    </section>
  `,
})
export class FilterBarComponent {
  readonly categories = input<Category[]>([]);
  readonly filters = input.required<LandingFilters>();
  readonly filtersChange = output<LandingFilters>();
  protected readonly open = signal(false);

  protected readonly active = computed<ActiveFilter[]>(() => {
    const f = this.filters();
    const chips: ActiveFilter[] = [];
    if (f.search) chips.push({ key: 'search', label: `« ${f.search} »` });
    if (f.city) chips.push({ key: 'city', label: f.city });
    if (f.categoryId) {
      const name = this.categories().find((category) => category.id === f.categoryId)?.name;
      chips.push({ key: 'categoryId', label: name ?? 'Catégorie' });
    }
    if (f.region) chips.push({ key: 'region', label: f.region === 'grand-tunis' ? 'Grand Tunis' : f.region });
    if (f.availableToday) chips.push({ key: 'availableToday', label: 'Disponible aujourd’hui' });
    if (f.maxPrice) chips.push({ key: 'maxPrice', label: `Max ${f.maxPrice} TND` });
    if (f.minDiscount) chips.push({ key: 'minDiscount', label: `−${f.minDiscount} % et plus` });
    if (f.sellerId) chips.push({ key: 'sellerId', label: 'Commerce sélectionné' });
    return chips;
  });

  protected remove(key: keyof LandingFilters) {
    this.filtersChange.emit({ ...this.filters(), [key]: '' });
  }

  protected reset() {
    this.open.set(false);
    this.filtersChange.emit({ ...EMPTY });
  }

  protected submit(event: SubmitEvent) {
    event.preventDefault();
    this.open.set(false);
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
