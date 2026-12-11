import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SellerOffer, SellerOffersService, isExpired } from '../core/seller-offers.service';
import { DiscountPipe } from '../shared/pipes/discount.pipe';
import { TimeLeftPipe } from '../shared/pipes/time-left.pipe';

@Component({
  selector: 'app-seller-offers-page',
  imports: [DecimalPipe, DiscountPipe, RouterLink, TimeLeftPipe],
  template: `
    <section class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Espace vendeur</p>
          <h1>Mes offres</h1>
          <p>Publiez, modifiez ou retirez vos invendus du jour.</p>
        </div>
        <a class="button button--primary" routerLink="/seller/offers/new">
          <span aria-hidden="true">+</span> Nouvelle offre
        </a>
      </header>

      <div class="stats">
        <article class="card"><span>Offres publiées</span><strong>{{ service.offers().length }}</strong></article>
        <article class="card"><span>Actives en ce moment</span><strong>{{ service.activeCount() }}</strong></article>
        <article class="card"><span>Unités en stock</span><strong>{{ totalUnits() }}</strong></article>
      </div>

      @if (feedback()) {
        <p class="form-success" role="status">{{ feedback() }}</p>
      }
      @if (deleteError()) {
        <p class="form-error" role="alert">{{ deleteError() }}</p>
      }

      @if (service.loading()) {
        <div class="state-card" role="status"><span class="loader"></span>Chargement de vos offres…</div>
      } @else if (service.error()) {
        <div class="state-card state-card--error" role="alert">
          <h2>Offres indisponibles</h2>
          <p>{{ service.error() }}</p>
          <button class="button button--secondary" type="button" (click)="service.load()">Réessayer</button>
        </div>
      } @else if (service.offers().length === 0) {
        <div class="state-card">
          <h2>Aucune offre pour le moment</h2>
          <p>Créez votre première offre : elle apparaîtra immédiatement sur le marché.</p>
          <a class="button button--primary" routerLink="/seller/offers/new">Créer une offre</a>
        </div>
      } @else {
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th scope="col">Offre</th>
                <th scope="col">Prix</th>
                <th scope="col">Stock</th>
                <th scope="col">Disponibilité</th>
                <th scope="col">Statut</th>
                <th scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              @for (offer of service.offers(); track offer.id) {
                <tr>
                  <td>
                    <strong class="offer-title">{{ offer.title }}</strong>
                    <small class="muted">{{ offer.categoryName }}</small>
                  </td>
                  <td class="nowrap">
                    <strong>{{ offer.discountedPrice | number: '1.2-2' }} TND</strong>
                    <span class="badge badge--accent">-{{ offer | discount }}%</span>
                  </td>
                  <td>{{ offer.quantity }}</td>
                  <td class="nowrap">{{ offer.expiresAt | timeLeft }}</td>
                  <td>
                    <span class="badge" [class.badge--muted]="statusOf(offer) !== 'Active'" [class.badge--danger]="statusOf(offer) === 'Expirée'">
                      {{ statusOf(offer) }}
                    </span>
                  </td>
                  <td class="actions">
                    @if (pendingDeleteId() === offer.id) {
                      <span class="confirm">Supprimer ?</span>
                      <button class="button button--danger button--sm" type="button" [disabled]="deleting()" (click)="confirmDelete(offer)">Oui</button>
                      <button class="button button--secondary button--sm" type="button" (click)="pendingDeleteId.set(null)">Non</button>
                    } @else {
                      <a class="button button--secondary button--sm" [routerLink]="['/seller/offers', offer.id, 'edit']">Modifier</a>
                      <button class="button button--ghost button--sm danger-text" type="button" (click)="pendingDeleteId.set(offer.id)">Supprimer</button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
  styles: `
    .stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
    .stats .card { display: grid; gap: .25rem; padding: 1.1rem 1.25rem; }
    .stats span { color: var(--muted); font-size: .85rem; }
    .stats strong { font-size: 1.75rem; font-weight: 800; letter-spacing: -.03em; }
    .offer-title { display: block; }
    .muted { color: var(--muted); }
    .nowrap { white-space: nowrap; }
    .nowrap .badge { margin-left: .4rem; }
    .actions { display: flex; align-items: center; justify-content: flex-end; gap: .4rem; white-space: nowrap; }
    .confirm { color: var(--danger); font-size: .85rem; font-weight: 600; }
    .danger-text { color: var(--danger); }
    .danger-text:hover:not(:disabled) { background: var(--danger-pale); }
    @media (max-width: 640px) { .stats { grid-template-columns: 1fr; } }
  `,
})
export class SellerOffersPageComponent implements OnInit {
  protected readonly service = inject(SellerOffersService);
  protected readonly pendingDeleteId = signal<string | null>(null);
  protected readonly deleting = signal(false);
  protected readonly deleteError = signal<string | null>(null);
  protected readonly feedback = signal<string | null>(null);
  protected readonly totalUnits = computed(() =>
    this.service.offers().reduce((total, offer) => total + offer.quantity, 0),
  );

  ngOnInit() {
    this.service.load();
  }

  protected statusOf(offer: SellerOffer) {
    if (isExpired(offer)) return 'Expirée';
    return offer.status === 'ACTIVE' ? 'Active' : 'Inactive';
  }

  protected confirmDelete(offer: SellerOffer) {
    this.deleting.set(true);
    this.deleteError.set(null);
    this.service.remove(offer.id).subscribe({
      next: () => {
        this.feedback.set(`« ${offer.title} » a été supprimée.`);
        this.pendingDeleteId.set(null);
        this.deleting.set(false);
      },
      error: () => {
        this.deleteError.set('La suppression a échoué. Une offre déjà commandée ne peut pas être supprimée : passez-la en « Inactive ».');
        this.pendingDeleteId.set(null);
        this.deleting.set(false);
      },
    });
  }
}
