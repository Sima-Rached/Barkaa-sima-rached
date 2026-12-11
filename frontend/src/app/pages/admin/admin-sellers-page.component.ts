import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import type { Offer } from '../../core/models';
import {
  SellerProfileService,
  sellerStatusLabels,
  type AdminSeller,
  type SellerStatus,
} from '../../core/seller-profile.service';
import { AdminNavComponent } from '../../shared/admin-nav.component';
import { OfferMapComponent } from '../../shared/offer-map.component';

/** Administration des commerçants : validation, suspension, localisation. */
@Component({
  selector: 'app-admin-sellers-page',
  imports: [AdminNavComponent, DatePipe, OfferMapComponent],
  template: `
    <section class="admin-page">
      <p class="eyebrow">Administration</p>
      <h1>Commerçants</h1>
      <app-admin-nav />

      <div class="filters" role="group" aria-label="Filtrer par statut">
        @for (option of filters; track option.value) {
          <button type="button" [class.is-active]="filter() === option.value" [attr.aria-pressed]="filter() === option.value" (click)="filter.set(option.value)">
            {{ option.label }} <span>{{ count(option.value) }}</span>
          </button>
        }
      </div>

      @if (message()) { <p class="notice notice--ok" role="status">{{ message() }}</p> }
      @if (error()) { <p class="notice notice--error" role="alert">{{ error() }}</p> }

      @if (loading()) {
        <div class="state-card" role="status">Chargement des commerçants…</div>
      } @else if (visible().length === 0) {
        <div class="state-card">Aucun commerçant dans cette catégorie.</div>
      } @else {
        <app-offer-map [offers]="mapPoints()" />
        <ul class="seller-list">
          @for (seller of visible(); track seller.id) {
            <li class="seller-card">
              <div class="seller-card__main">
                <div class="seller-card__title">
                  <h2>{{ seller.shopName }}</h2>
                  <span class="badge-status badge-status--{{ seller.status.toLowerCase() }}">{{ statusLabels[seller.status] }}</span>
                </div>
                <p>{{ seller.ownerName }} · <a [href]="'mailto:' + seller.email">{{ seller.email }}</a>@if (seller.phone) { · {{ seller.phone }} }</p>
                <p>{{ seller.address || 'Adresse non renseignée' }}@if (seller.city) { , {{ seller.city }} }</p>
                <small>
                  {{ seller.latitude !== null ? 'Position enregistrée' : 'Pas de position sur la carte' }}
                  · {{ seller.offerCount }} offre(s) · Inscrit le {{ seller.createdAt | date: 'd MMM y' }}
                </small>
              </div>
              <div class="seller-card__actions">
                @if (seller.status !== 'APPROVED') {
                  <button type="button" class="button button--primary button--sm" [disabled]="busy() === seller.id || !seller.city" [attr.title]="seller.city ? null : 'Une ville est requise pour valider'" (click)="setStatus(seller, 'APPROVED')">Valider</button>
                }
                @if (seller.status !== 'SUSPENDED') {
                  <button type="button" class="button button--secondary button--sm" [disabled]="busy() === seller.id" (click)="setStatus(seller, 'SUSPENDED')">Suspendre</button>
                }
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .admin-page { width: min(100% - 2.5rem, var(--container)); margin: 0 auto; padding: 2.5rem 0 3.5rem; display: grid; gap: 1rem; }
    h1 { margin: 0; font-size: clamp(2rem, 4.5vw, 3rem); letter-spacing: -.03em; }
    .eyebrow { margin: 0; }
    .filters { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: .5rem; }
    .filters button { display: inline-flex; gap: .45rem; align-items: center; min-height: 2.4rem; padding: .3rem .95rem; border: 1px solid var(--line); border-radius: var(--radius-full); background: var(--surface); color: var(--ink-soft); font: inherit; font-size: .88rem; font-weight: 600; cursor: pointer; }
    .filters button span { padding: .05rem .45rem; border-radius: var(--radius-full); background: var(--surface-2); font-size: .78rem; }
    .filters button.is-active { border-color: var(--brand); background: var(--brand-pale); color: var(--brand-darker); }
    .notice { margin: 0; padding: .75rem 1rem; border-radius: var(--radius-sm); }
    .notice--ok { background: var(--brand-pale); color: var(--brand-darker); }
    .notice--error { background: var(--danger-pale); color: var(--danger); }
    .state-card { padding: 1.25rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); color: var(--muted); }
    .seller-list { display: grid; gap: .75rem; margin: 0; padding: 0; list-style: none; }
    .seller-card { display: flex; justify-content: space-between; gap: 1rem; padding: 1.1rem 1.25rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
    .seller-card__main { display: grid; gap: .3rem; min-width: 0; }
    .seller-card__title { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem; }
    .seller-card h2 { margin: 0; font-size: 1.1rem; }
    .seller-card p { margin: 0; color: var(--ink-soft); font-size: .9rem; overflow-wrap: anywhere; }
    .seller-card a { color: var(--brand-dark); }
    .seller-card small { color: var(--muted); }
    .seller-card__actions { display: flex; flex-direction: column; gap: .45rem; flex: 0 0 auto; }
    .badge-status { padding: .15rem .6rem; border-radius: var(--radius-full); font-size: .75rem; font-weight: 700; }
    .badge-status--pending { background: #fef3c7; color: #92400e; }
    .badge-status--approved { background: var(--brand-pale); color: var(--brand-darker); }
    .badge-status--suspended { background: var(--danger-pale); color: #991b1b; }
    @media (max-width: 600px) { .seller-card { flex-direction: column; } .seller-card__actions { flex-direction: row; } }
  `,
})
export class AdminSellersPageComponent implements OnInit {
  private readonly sellers = inject(SellerProfileService);

  protected readonly statusLabels = sellerStatusLabels;
  protected readonly filters: Array<{ value: SellerStatus | ''; label: string }> = [
    { value: 'PENDING', label: 'À valider' },
    { value: 'APPROVED', label: 'Validés' },
    { value: 'SUSPENDED', label: 'Suspendus' },
    { value: '', label: 'Tous' },
  ];
  protected readonly all = signal<AdminSeller[]>([]);
  protected readonly filter = signal<SellerStatus | ''>('PENDING');
  protected readonly loading = signal(true);
  protected readonly busy = signal<string | null>(null);
  protected readonly message = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);

  protected readonly visible = computed(() =>
    this.filter() ? this.all().filter((seller) => seller.status === this.filter()) : this.all(),
  );

  /** La carte attend des offres : un point par boutique localisée. */
  protected readonly mapPoints = computed(() =>
    this.visible().map(
      (seller): Offer => ({
        id: seller.id,
        sellerId: seller.id,
        title: seller.shopName,
        description: null,
        originalPrice: 0,
        discountedPrice: 0,
        quantity: 0,
        expiresAt: '',
        categoryName: '',
        shopName: statusLabels(seller.status),
        city: seller.city,
        latitude: seller.latitude,
        longitude: seller.longitude,
        fulfillmentMethods: [],
        images: [],
      }),
    ),
  );

  ngOnInit() {
    this.load();
  }

  protected count(status: SellerStatus | '') {
    return status ? this.all().filter((seller) => seller.status === status).length : this.all().length;
  }

  protected setStatus(seller: AdminSeller, status: 'APPROVED' | 'SUSPENDED') {
    this.busy.set(seller.id);
    this.message.set(null);
    this.error.set(null);
    this.sellers.setStatus(seller.id, status).subscribe({
      next: () => {
        this.busy.set(null);
        this.message.set(`${seller.shopName} : ${status === 'APPROVED' ? 'boutique validée' : 'boutique suspendue'}.`);
        this.all.update((list) => list.map((item) => (item.id === seller.id ? { ...item, status } : item)));
      },
      error: (error: unknown) => {
        this.busy.set(null);
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 409
            ? 'Une ville est requise avant de valider cette boutique.'
            : 'L’action a échoué. Réessayez.',
        );
      },
    });
  }

  private load() {
    this.loading.set(true);
    this.sellers.listAll().subscribe({
      next: (list) => {
        this.all.set(list);
        this.loading.set(false);
        // S’il n’y a rien à valider, montrer directement tous les commerçants.
        if (!list.some((seller) => seller.status === 'PENDING')) this.filter.set('');
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Les commerçants n’ont pas pu être chargés.');
      },
    });
  }
}

function statusLabels(status: SellerStatus) {
  return sellerStatusLabels[status];
}
