import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, catchError, map, of, startWith, switchMap } from 'rxjs';
import { DashboardService, dashboardErrorMessage } from '../core/dashboard.service';
import type { AdminDashboard } from '../core/dashboard.service';

interface DashboardState {
  loading: boolean;
  dashboard: AdminDashboard | null;
  error: string | null;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [DatePipe],
  template: `
    @if (state(); as current) {
      @if (current.loading) {
        <div class="state-card" role="status">Chargement du tableau de bord…</div>
      } @else if (current.error) {
        <div class="state-card state-card--error" role="alert">
          <h2>Tableau de bord indisponible</h2><p>{{ current.error }}</p>
        </div>
      } @else if (current.dashboard; as dashboard) {
        <section class="dashboard" aria-labelledby="admin-dashboard-title">
          <h2 id="admin-dashboard-title">Vue d’ensemble de la plateforme</h2>
          <div class="metrics">
            <article><span>Utilisateurs</span><strong>{{ dashboard.stats.totalUsers }}</strong></article>
            <article><span>Offres</span><strong>{{ dashboard.stats.totalOffers }}</strong></article>
            <article><span>Commandes</span><strong>{{ dashboard.stats.totalOrders }}</strong></article>
            <article><span>Vendeurs à examiner</span><strong>{{ dashboard.stats.pendingSellers }}</strong></article>
          </div>
          <section class="panel">
            <h3>Répartition des comptes</h3>
            @for (role of roles; track role.key) {
              <div class="bar-row">
                <span>{{ role.label }}</span>
                <div class="bar-track"><span class="bar" [style.width.%]="rolePercent(dashboard, role.key)"></span></div>
                <strong>{{ dashboard.stats[role.key] }}</strong>
              </div>
            }
          </section>
          <section class="panel">
            <h3>Utilisateurs récents</h3>
            @if (dashboard.recentUsers.length) {
              <ul class="seller-list">
                @for (user of dashboard.recentUsers; track user.id) {
                  <li>
                    <div><strong>{{ user.firstName }} {{ user.lastName }}</strong><small>{{ roleLabel(user.role) }} · Inscription le {{ user.createdAt | date: 'd MMM y' }}</small></div>
                  </li>
                }
              </ul>
            } @else {
              <p class="empty">Aucun utilisateur enregistré.</p>
            }
          </section>
          <section class="panel">
            <h3>Demandes vendeur en attente</h3>
            @if (actionMessage()) { <p class="success" role="status">{{ actionMessage() }}</p> }
            @if (actionError()) { <p class="error" role="alert">{{ actionError() }}</p> }
            @if (dashboard.pendingSellers.length) {
              <ul class="seller-list">
                @for (seller of dashboard.pendingSellers; track seller.id) {
                  <li>
                    <div><strong>{{ seller.shopName }}</strong><small>{{ seller.city || 'Ville non renseignée' }} · Demande du {{ seller.createdAt | date: 'd MMM y' }}</small></div>
                    <div class="actions">
                      <button type="button" (click)="setSellerStatus(seller.id, 'APPROVED')" [disabled]="pendingAction() === seller.id">Approuver</button>
                      <button class="button--muted" type="button" (click)="setSellerStatus(seller.id, 'SUSPENDED')" [disabled]="pendingAction() === seller.id">Suspendre</button>
                    </div>
                  </li>
                }
              </ul>
            } @else {
              <p class="empty">Aucune demande vendeur à examiner.</p>
            }
          </section>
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
    .metrics span, .seller-list small, .empty { color: var(--muted); font-size: .82rem; }
    .metrics article { padding: 1.25rem; }
    .metrics strong { font-size: 1.75rem; font-weight: 800; letter-spacing: -.03em; }
    .panel { display: grid; gap: .9rem; }
    .bar-row { display: grid; grid-template-columns: 7rem 1fr 2rem; align-items: center; gap: .7rem; font-size: .85rem; }
    .bar-track { height: .7rem; overflow: hidden; border-radius: 999px; background: var(--green-pale); }
    @keyframes grow-bar { from { transform: scaleX(0); } }
    .bar { display: block; height: 100%; border-radius: inherit; background: var(--brand); transform-origin: left; animation: grow-bar .9s cubic-bezier(.2,.9,.3,1.1) both; }
    .seller-list { display: grid; gap: .8rem; margin: 0; padding: 0; list-style: none; }
    .seller-list li { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-top: .8rem; border-top: 1px solid var(--line); }
    .seller-list li > div:first-child { display: grid; gap: .3rem; }
    .actions { display: flex; gap: .5rem; }
    button { min-height: 2.5rem; padding: .5rem .75rem; border: 0; border-radius: var(--radius-sm); background: var(--green); color: white; font: inherit; font-size: .82rem; font-weight: 750; cursor: pointer; }
    button:disabled { opacity: .55; cursor: wait; }
    .button--muted { background: var(--surface-2); color: var(--ink); }
    .empty { margin: 0; }
    .success { margin: 0; color: var(--green-dark); font-size: .88rem; }
    .error { margin: 0; color: var(--danger); font-size: .88rem; }
    .state-card { display: grid; min-height: 11rem; place-items: center; align-content: center; gap: .6rem; text-align: center; }
    .state-card h2, .state-card p { margin: 0; }
    .state-card p { color: var(--muted); }
    .state-card--error { border-color: var(--danger); background: var(--danger-pale); }
    @media (max-width: 760px) { .metrics { grid-template-columns: repeat(2, 1fr); } .seller-list li { align-items: flex-start; flex-direction: column; } }
  `,
})
export class AdminDashboardComponent {
  private readonly dashboardService = inject(DashboardService);
  private readonly refresh$ = new BehaviorSubject<void>(undefined);
  protected readonly pendingAction = signal<string | null>(null);
  protected readonly actionMessage = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly roles = [
    { key: 'customers', label: 'Clients' },
    { key: 'sellers', label: 'Vendeurs' },
    { key: 'admins', label: 'Administrateurs' },
  ] as const;
  protected readonly state = toSignal(
    this.refresh$.pipe(
      switchMap(() =>
        this.dashboardService.getAdmin().pipe(
          map((dashboard): DashboardState => ({ loading: false, dashboard, error: null })),
          startWith({ loading: true, dashboard: null, error: null } satisfies DashboardState),
          catchError((error: unknown) =>
            of({ loading: false, dashboard: null, error: dashboardErrorMessage(error) }),
          ),
        ),
      ),
    ),
    { initialValue: { loading: true, dashboard: null, error: null } as DashboardState },
  );

  protected rolePercent(dashboard: AdminDashboard, role: 'customers' | 'sellers' | 'admins') {
    return dashboard.stats.totalUsers === 0
      ? 0
      : (dashboard.stats[role] / dashboard.stats.totalUsers) * 100;
  }

  protected roleLabel(role: AdminDashboard['recentUsers'][number]['role']) {
    return role === 'CUSTOMER'
      ? 'Client'
      : role === 'SELLER'
        ? 'Vendeur'
        : 'Administrateur';
  }

  protected setSellerStatus(sellerId: string, status: 'APPROVED' | 'SUSPENDED') {
    this.pendingAction.set(sellerId);
    this.actionError.set(null);
    this.actionMessage.set(null);
    this.dashboardService.updateSellerStatus(sellerId, status).subscribe({
      next: () => {
        this.actionMessage.set(status === 'APPROVED' ? 'Vendeur approuvé.' : 'Demande vendeur suspendue.');
        this.refresh$.next();
        this.pendingAction.set(null);
      },
      error: (error: unknown) => {
        this.actionError.set(
          error instanceof HttpErrorResponse ? dashboardErrorMessage(error) : 'La mise à jour a échoué.',
        );
        this.pendingAction.set(null);
      },
    });
  }
}
