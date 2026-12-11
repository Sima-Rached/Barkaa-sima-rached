import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith } from 'rxjs';
import { DashboardService, dashboardErrorMessage } from '../core/dashboard.service';
import type { SellerDashboard } from '../core/dashboard.service';
import { orderStatusLabels } from '../core/models';

interface DashboardState {
  loading: boolean;
  dashboard: SellerDashboard | null;
  error: string | null;
}

@Component({
  selector: 'app-seller-dashboard',
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    @if (state(); as current) {
      @if (current.loading) {
        <div class="state-card" role="status">Chargement de votre tableau de bord…</div>
      } @else if (current.error) {
        <div class="state-card state-card--error" role="alert">
          <h2>Tableau de bord indisponible</h2><p>{{ current.error }}</p>
          <a class="button button--secondary button--sm" routerLink="/seller/shop">Voir l’état de ma boutique</a>
        </div>
      } @else if (current.dashboard; as dashboard) {
        <section class="dashboard" aria-labelledby="seller-dashboard-title">
          <h2 id="seller-dashboard-title">Activité de {{ dashboard.shopName }}</h2>
          <div class="metrics">
            <article><span>Offres actives</span><strong>{{ dashboard.stats.activeOffers }} / {{ dashboard.stats.totalOffers }}</strong></article>
            <article><span>Unités disponibles</span><strong>{{ dashboard.stats.availableUnits }}</strong></article>
            <article><span>Commandes</span><strong>{{ dashboard.stats.totalOrders }}</strong></article>
            <article><span>Ventes terminées</span><strong>{{ dashboard.stats.revenue | number: '1.2-2' }} DT</strong></article>
          </div>
          <section class="panel">
            <h3>Offres actives et autres offres</h3>
            <div class="bar-row">
              <span>Actives</span><div class="bar-track"><span class="bar" [style.width.%]="offerPercent(dashboard.stats.activeOffers, dashboard.stats.totalOffers)"></span></div>
              <strong>{{ dashboard.stats.activeOffers }}</strong>
            </div>
            <div class="bar-row">
              <span>Autres</span><div class="bar-track"><span class="bar bar--muted" [style.width.%]="offerPercent(dashboard.stats.totalOffers - dashboard.stats.activeOffers, dashboard.stats.totalOffers)"></span></div>
              <strong>{{ dashboard.stats.totalOffers - dashboard.stats.activeOffers }}</strong>
            </div>
          </section>
          <div class="columns">
            <section class="panel">
              <div class="panel-head"><h3>Mes offres récentes</h3><a class="button button--secondary button--sm" routerLink="/seller/offers">Gérer</a></div>
              @if (dashboard.offers.length) {
                <ul class="list">
                  @for (offer of dashboard.offers; track offer.id) {
                    <li><span><strong>{{ offer.title }}</strong><small>{{ offer.quantity }} unité(s) · {{ offer.status === 'ACTIVE' ? 'Active' : 'Inactive' }}</small></span><strong>{{ offer.discountedPrice | number: '1.2-2' }} DT</strong></li>
                  }
                </ul>
              } @else {
                <p class="empty">Vous n’avez pas encore publié d’offre. <a routerLink="/seller/offers/new">Créer une offre</a></p>
              }
            </section>
            <section class="panel">
              <h3>Commandes récentes</h3>
              @if (dashboard.recentOrders.length) {
                <ul class="list">
                  @for (order of dashboard.recentOrders; track order.id) {
                    <li><span><strong>#{{ order.id.slice(0, 8) }}</strong><small>{{ order.createdAt | date: 'd MMM y' }} · {{ statusLabels[order.status] }} · {{ order.fulfillmentMethod === 'PICKUP' ? 'Retrait' : 'Livraison' }}</small></span><strong>{{ order.totalAmount | number: '1.2-2' }} DT</strong></li>
                  }
                </ul>
              } @else {
                <p class="empty">Aucune commande reçue pour le moment.</p>
              }
            </section>
          </div>
        </section>
      }
    }
  `,
  styles: `
    :host { display: block; }
    .dashboard { display: grid; gap: 1.25rem; margin-top: 2rem; }
    .dashboard > h2 { font-size: 1.3rem; font-weight: 800; }
    h2, h3 { margin: 0; letter-spacing: -.03em; }
    .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: .8rem; }
    .metrics article, .panel, .state-card { padding: 1rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow-sm); }
    .metrics article { display: grid; gap: .45rem; }
    .metrics span, .list small, .empty { color: var(--muted); font-size: .82rem; }
    .metrics article { padding: 1.25rem; }
    .metrics strong { font-size: 1.75rem; font-weight: 800; letter-spacing: -.03em; }
    .panel { display: grid; align-content: start; gap: .9rem; }
    .bar-row { display: grid; grid-template-columns: 5rem 1fr 2rem; align-items: center; gap: .7rem; font-size: .85rem; }
    .bar-track { height: .7rem; overflow: hidden; border-radius: 999px; background: var(--green-pale); }
    @keyframes grow-bar { from { transform: scaleX(0); } }
    .bar { display: block; height: 100%; border-radius: inherit; background: var(--brand); transform-origin: left; animation: grow-bar .9s cubic-bezier(.2,.9,.3,1.1) both; }
    .bar--muted { background: var(--line-strong); }
    .columns { display: grid; grid-template-columns: repeat(2, 1fr); gap: .8rem; }
    .list { display: grid; gap: .8rem; margin: 0; padding: 0; list-style: none; }
    .list li, .list li > span { display: flex; align-items: center; justify-content: space-between; gap: .6rem; }
    .list li > span { align-items: flex-start; flex-direction: column; }
    .empty { margin: 0; }
    .panel-head { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
    .state-card { display: grid; min-height: 11rem; place-items: center; align-content: center; gap: .6rem; text-align: center; }
    .state-card h2, .state-card p { margin: 0; }
    .state-card p { color: var(--muted); }
    .state-card--error { border-color: var(--danger); background: var(--danger-pale); }
    @media (max-width: 760px) { .metrics { grid-template-columns: repeat(2, 1fr); } .columns { grid-template-columns: 1fr; } }
  `,
})
export class SellerDashboardComponent {
  private readonly dashboardService = inject(DashboardService);
  protected readonly statusLabels = orderStatusLabels;
  protected readonly state = toSignal(
    this.dashboardService.getSeller().pipe(
      map((dashboard): DashboardState => ({ loading: false, dashboard, error: null })),
      startWith({ loading: true, dashboard: null, error: null } satisfies DashboardState),
      catchError((error: unknown) =>
        of({ loading: false, dashboard: null, error: dashboardErrorMessage(error) }),
      ),
    ),
    { initialValue: { loading: true, dashboard: null, error: null } as DashboardState },
  );

  protected offerPercent(value: number, total: number) {
    return total === 0 ? 0 : (value / total) * 100;
  }
}
