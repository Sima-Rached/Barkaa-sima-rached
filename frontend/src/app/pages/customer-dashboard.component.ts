import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith } from 'rxjs';
import { DashboardService, dashboardErrorMessage } from '../core/dashboard.service';
import type { CustomerDashboard } from '../core/dashboard.service';
import { orderStatusLabels } from '../core/models';

interface DashboardState {
  loading: boolean;
  dashboard: CustomerDashboard | null;
  error: string | null;
}

@Component({
  selector: 'app-customer-dashboard',
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    @if (state(); as current) {
      @if (current.loading) {
        <div class="state-card" role="status">Chargement de votre tableau de bord…</div>
      } @else if (current.error) {
        <div class="state-card state-card--error" role="alert">
          <h2>Tableau de bord indisponible</h2><p>{{ current.error }}</p>
        </div>
      } @else if (current.dashboard; as dashboard) {
        <section class="dashboard" aria-labelledby="customer-dashboard-title">
          <h2 id="customer-dashboard-title">Votre activité</h2>
          <div class="metrics">
            <article><span>Commandes</span><strong>{{ dashboard.stats.totalOrders }}</strong></article>
            <article><span>En attente</span><strong>{{ dashboard.stats.pendingOrders }}</strong></article>
            <article><span>Total commandé</span><strong>{{ dashboard.stats.totalOrdered | number: '1.2-2' }} DT</strong></article>
          </div>

          @if (dashboard.recentOrders.length) {
            <section class="panel">
              <h3>Commandes récentes</h3>
              <div class="order-chart" aria-label="Montant des commandes récentes">
                @for (order of dashboard.recentOrders; track order.id) {
                  <div class="chart-column">
                    <span class="bar" [style.height.%]="barHeight(order.totalAmount, dashboard.recentOrders)" [attr.title]="order.totalAmount + ' DT'"></span>
                    <small>{{ order.createdAt | date: 'd MMM' }}</small>
                  </div>
                }
              </div>
              <ul class="order-list">
                @for (order of dashboard.recentOrders; track order.id) {
                  <li>
                    <span><strong>#{{ order.id.slice(0, 8) }}</strong><small>{{ order.createdAt | date: 'd MMM y' }} · {{ statusLabels[order.status] }}</small></span>
                    <strong>{{ order.totalAmount | number: '1.2-2' }} DT</strong>
                  </li>
                }
              </ul>
              <a class="text-link" routerLink="/orders">Voir toutes mes commandes →</a>
            </section>
          } @else {
            <div class="state-card">
              <h3>Aucune commande pour le moment</h3>
              <p>Vos commandes apparaîtront ici après leur confirmation.</p>
              <a class="button" routerLink="/marketplace">Découvrir les offres</a>
            </div>
          }
        </section>
      }
    }
  `,
  styles: `
    :host { display: block; }
    .dashboard { display: grid; gap: 1.25rem; margin-top: 2rem; }
    .dashboard > h2 { font-size: 1.3rem; font-weight: 800; }
    h2, h3 { margin: 0; letter-spacing: -.03em; }
    .metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: .8rem; }
    .metrics article, .panel, .state-card { padding: 1rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow-sm); }
    .metrics article { display: grid; gap: .45rem; }
    .metrics span, .chart-column small, .order-list small { color: var(--muted); font-size: .82rem; }
    .metrics article { padding: 1.25rem; }
    .metrics strong { font-size: 1.75rem; font-weight: 800; letter-spacing: -.03em; }
    .panel { display: grid; gap: 1rem; }
    .order-chart { display: flex; height: 7rem; align-items: end; gap: 1rem; padding: 0 0 .4rem; border-bottom: 1px solid var(--line); }
    .chart-column { display: grid; width: 2.4rem; height: 100%; justify-items: center; align-content: end; gap: .35rem; }
    .bar { width: 1.2rem; min-height: .2rem; border-radius: .35rem .35rem 0 0; background: var(--green); }
    .order-list { display: grid; gap: .75rem; margin: 0; padding: 0; list-style: none; }
    .order-list li, .order-list li > span { display: flex; align-items: center; justify-content: space-between; gap: .7rem; }
    .order-list li > span { align-items: flex-start; flex-direction: column; }
    .text-link { color: var(--green-dark); font-weight: 750; text-decoration: none; }
    .state-card { display: grid; min-height: 11rem; place-items: center; align-content: center; gap: .6rem; text-align: center; }
    .state-card h2, .state-card h3, .state-card p { margin: 0; }
    .state-card p { color: var(--muted); }
    .state-card--error { border-color: var(--danger); background: var(--danger-pale); }
    @media (max-width: 600px) { .metrics { grid-template-columns: 1fr; } }
  `,
})
export class CustomerDashboardComponent {
  private readonly dashboardService = inject(DashboardService);
  protected readonly statusLabels = orderStatusLabels;
  protected readonly state = toSignal(
    this.dashboardService.getCustomer().pipe(
      map((dashboard): DashboardState => ({ loading: false, dashboard, error: null })),
      startWith({ loading: true, dashboard: null, error: null } satisfies DashboardState),
      catchError((error: unknown) =>
        of({ loading: false, dashboard: null, error: dashboardErrorMessage(error) }),
      ),
    ),
    { initialValue: { loading: true, dashboard: null, error: null } as DashboardState },
  );

  protected barHeight(amount: number, orders: CustomerDashboard['recentOrders']) {
    const maxAmount = Math.max(...orders.map((order) => order.totalAmount), 0);
    return maxAmount === 0 ? 0 : (amount / maxAmount) * 100;
  }
}
