import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith } from 'rxjs';
import { OrdersService } from '../core/orders.service';
import type { Order, OrderStatus } from '../core/models';

interface OrdersState {
  loading: boolean;
  orders: Order[];
  error: string | null;
}

const statusLabels: Record<OrderStatus, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  PREPARING: 'En préparation',
  READY_FOR_PICKUP: 'Prête à retirer',
  OUT_FOR_DELIVERY: 'En livraison',
  COMPLETED: 'Terminée',
  CANCELLED: 'Annulée',
};

@Component({
  selector: 'app-orders-page',
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <section class="orders-page">
      <a class="back-link" routerLink="/account">← Mon compte</a>
      <h1>Mes commandes</h1>
      @if (state(); as current) {
        @if (current.loading) {
          <div class="state-card" role="status">Chargement de vos commandes…</div>
        } @else if (current.error) {
          <div class="state-card state-card--error" role="alert">
            <h2>Historique indisponible</h2>
            <p>{{ current.error }}</p>
            <a class="button button--outline" routerLink="/marketplace">Retour au marché</a>
          </div>
        } @else if (current.orders.length === 0) {
          <div class="state-card">
            <h2>Aucune commande pour le moment</h2>
            <p>Vos commandes apparaîtront ici après leur confirmation.</p>
            <a class="button button--primary" routerLink="/marketplace">Découvrir les offres</a>
          </div>
        } @else {
          <div class="order-list">
            @for (order of current.orders; track order.id) {
              <article class="order-card">
                <header>
                  <div>
                    <h2>Commande <span>#{{ order.id.slice(0, 8) }}</span></h2>
                    <p>{{ order.createdAt | date: 'd MMMM y, HH:mm' }}</p>
                  </div>
                  <span class="status">{{ statusLabels[order.status] }}</span>
                </header>
                <p class="fulfillment">
                  {{ order.fulfillmentMethod === 'PICKUP' ? 'Retrait en magasin' : 'Livraison' }}
                  @if (order.deliveryAddress) { · {{ order.deliveryAddress }} }
                </p>
                <ul>
                  @for (item of order.items; track item.id) {
                    <li>
                      <span>{{ item.quantity }} × {{ item.offerTitle }} <small>— {{ item.shopName }}</small></span>
                      <strong>{{ item.lineTotal | number: '1.2-2' }} DT</strong>
                    </li>
                  }
                </ul>
                <footer><span>Paiement simulé</span><strong>Total : {{ order.totalAmount | number: '1.2-2' }} DT</strong></footer>
              </article>
            }
          </div>
        }
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .orders-page { width: min(100% - 3rem, 66rem); min-height: 32rem; margin: 0 auto; padding: 2.5rem 0 3rem; }
    h1 { margin: 0 0 1.5rem; font-size: clamp(2.2rem, 5vw, 3.5rem); letter-spacing: -.06em; }
    .back-link { display: inline-block; margin-bottom: 1.2rem; color: var(--green-dark); font-weight: 700; text-decoration: none; }
    .order-list { display: grid; gap: 1rem; }
    .order-card, .state-card { padding: 1.25rem; border: 1px solid var(--line); border-radius: .9rem; background: white; }
    .order-card header, .order-card footer, .order-card li { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
    .order-card header { align-items: flex-start; }
    .order-card h2 { margin: 0; font-size: 1.1rem; }
    .order-card h2 span, .order-card header p, .fulfillment { color: var(--muted); font-size: .85rem; }
    .order-card header p { margin: .35rem 0 0; }
    .status { padding: .35rem .65rem; border-radius: 999px; background: var(--green-pale); color: var(--green-dark); font-size: .78rem; font-weight: 750; }
    .fulfillment { margin: 1rem 0; }
    .order-card ul { display: grid; gap: .65rem; margin: 0; padding: .8rem 0; border-top: 1px solid var(--line); list-style: none; }
    .order-card li { font-size: .9rem; }
    .order-card li small { color: var(--muted); }
    .order-card footer { padding-top: .8rem; border-top: 1px solid var(--line); }
    .order-card footer span { color: var(--muted); font-size: .8rem; }
    .state-card { display: grid; min-height: 17rem; place-items: center; align-content: center; gap: .6rem; text-align: center; }
    .state-card h2, .state-card p { margin: 0; }
    .state-card p { color: var(--muted); }
    .state-card--error { border-color: #edc0b9; background: #fff8f6; }
    .button { display: inline-flex; min-height: 2.7rem; align-items: center; justify-content: center; padding: .6rem .9rem; border: 1px solid var(--line); border-radius: .6rem; color: var(--green-dark); font-weight: 700; text-decoration: none; }
    .button--primary { border-color: var(--green); background: var(--green); color: white; }
    @media (max-width: 560px) { .orders-page { width: min(100% - 2rem, 66rem); } .order-card { padding: 1rem; } .order-card li { align-items: flex-start; } }
  `,
})
export class OrdersPageComponent {
  private readonly ordersService = inject(OrdersService);
  protected readonly statusLabels = statusLabels;

  protected readonly state = toSignal(
    this.ordersService.getMine().pipe(
      map((orders): OrdersState => ({ loading: false, orders, error: null })),
      startWith({ loading: true, orders: [], error: null } satisfies OrdersState),
      catchError((error: unknown) =>
        of({
          loading: false,
          orders: [],
          error:
            error instanceof HttpErrorResponse && error.status === 403
              ? 'Cette page est réservée aux comptes client.'
              : error instanceof HttpErrorResponse && error.status === 0
                ? 'Le serveur est injoignable. Vérifiez que l’API est démarrée.'
                : error instanceof Error
                  ? error.message
                  : 'Une erreur inattendue est survenue.',
        } satisfies OrdersState),
      ),
    ),
    { initialValue: { loading: true, orders: [], error: null } as OrdersState },
  );
}
