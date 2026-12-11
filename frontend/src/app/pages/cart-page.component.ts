import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';

@Component({
  selector: 'app-cart-page',
  imports: [DecimalPipe, RouterLink],
  template: `
    <section class="cart-page">
      <a class="back-link" routerLink="/marketplace">← Continuer mes achats</a>
      <h1>Mon panier <span>({{ cart.count() }})</span></h1>
      @if (cart.lines().length === 0) {
        <div class="empty-state">
          <span aria-hidden="true">🧺</span>
          <h2>Votre panier est vide</h2>
          <p>Ajoutez des offres pour préparer votre commande.</p>
          <a class="button button--primary" routerLink="/marketplace">Explorer les offres</a>
        </div>
      } @else {
        @if (message()) {
          <p class="cart-message" role="status">{{ message() }}</p>
        }
        <div class="cart-layout">
          <div class="cart-groups">
            @if (cart.groups().length > 1) {
              <p class="cart-note">Votre panier contient {{ cart.groups().length }} commerçants : une commande sera créée pour chacun.</p>
            }
            @for (group of cart.groups(); track group.sellerId) {
              <section class="cart-group" [attr.aria-label]="'Articles de ' + group.shopName">
                <header class="cart-group__head">
                  <h2>{{ group.shopName }}</h2>
                  <span>{{ group.subtotal | number: '1.2-2' }} DT · {{ methodsLabel(group.fulfillmentMethods) }}</span>
                </header>
                <div class="cart-lines">
                @for (line of group.lines; track line.offer.id) {
                  <article class="cart-line">
                    <div class="cart-line__info">
                      <a [routerLink]="['/offers', line.offer.id]">{{ line.offer.title }}</a>
                      <p>{{ line.offer.discountedPrice | number: '1.2-2' }} DT l’unité</p>
                      <small>{{ cart.isExpired(line.offer) ? 'Terminée — retirez cette offre du panier' : 'Stock disponible : ' + line.offer.quantity }}</small>
                    </div>
                    <div class="quantity-control" [attr.aria-label]="'Quantité pour ' + line.offer.title">
                      <button type="button" [disabled]="line.quantity <= 1" (click)="setQuantity(line.offer.id, line.quantity - 1)" aria-label="Diminuer la quantité">−</button>
                      <input
                        type="number"
                        min="1"
                        [max]="line.offer.quantity"
                        [value]="line.quantity"
                        [attr.aria-label]="'Quantité pour ' + line.offer.title"
                        (change)="updateQuantity(line.offer.id, $event)"
                      />
                      <button type="button" [disabled]="line.quantity >= line.offer.quantity" (click)="setQuantity(line.offer.id, line.quantity + 1)" aria-label="Augmenter la quantité">+</button>
                    </div>
                    <strong class="line-total">{{ line.offer.discountedPrice * line.quantity | number: '1.2-2' }} DT</strong>
                    <button class="remove-button" type="button" (click)="remove(line.offer.id)">Retirer</button>
                  </article>
                }
                </div>
              </section>
            }
          </div>
          <aside class="summary">
            <h2>Récapitulatif</h2>
            <p><span>Sous-total estimé</span><strong>{{ cart.subtotal() | number: '1.2-2' }} DT</strong></p>
            <small>Le stock et les prix seront revérifiés par le serveur à la commande.</small>
            @if (hasExpired()) {
              <p role="status">Retirez les offres terminées avant de commander.</p>
            } @else {
              <a class="button button--primary" routerLink="/checkout">Passer à la commande</a>
            }
          </aside>
        </div>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .cart-page { width: min(100% - 2.5rem, var(--container)); min-height: 32rem; margin: 0 auto; padding: 2.5rem 0 3rem; }
    h1 { margin: 0 0 1.5rem; font-size: clamp(2.2rem, 5vw, 3.5rem); letter-spacing: -.035em; }
    h1 span { color: var(--muted); font-size: .55em; }
    .back-link { display: inline-block; margin-bottom: 1.2rem; color: var(--green-dark); font-weight: 700; text-decoration: none; }
    .empty-state { display: grid; min-height: 21rem; place-items: center; align-content: center; padding: 2rem; border: 1px dashed var(--line); border-radius: var(--radius); background: var(--surface-2); text-align: center; }
    .empty-state > span { font-size: 3rem; }
    .empty-state h2 { margin: .7rem 0 .25rem; }
    .empty-state p { margin: 0 0 1.1rem; color: var(--muted); }
    .cart-layout { display: grid; grid-template-columns: minmax(0, 1fr) 19rem; align-items: start; gap: 1.5rem; }
    .cart-groups { display: grid; gap: 1.25rem; }
    .cart-note { margin: 0; padding: .7rem 1rem; border-radius: var(--radius-sm); background: var(--accent-pale); color: #9a3412; font-size: .88rem; }
    .cart-group { display: grid; gap: .6rem; }
    .cart-group__head { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: .5rem; }
    .cart-group__head h2 { margin: 0; font-size: 1.1rem; }
    .cart-group__head span { color: var(--muted); font-size: .85rem; }
    .cart-lines { display: grid; gap: .75rem; }
    .cart-line { display: grid; grid-template-columns: minmax(0, 1fr) auto auto auto; align-items: center; gap: 1rem; padding: 1rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius); background: var(--surface); }
    .cart-line__info a { color: var(--ink); font-weight: 750; text-decoration: none; }
    .cart-line__info p { margin: .35rem 0; color: var(--muted); font-size: .85rem; }
    .cart-line__info small { color: var(--muted); font-size: .75rem; }
    .quantity-control { display: flex; align-items: center; gap: .25rem; }
    .quantity-control button { width: 2rem; height: 2rem; border: 1.5px solid var(--cocoa); border-radius: 50%; background: var(--surface); color: var(--green-dark); cursor: pointer; }
    .quantity-control button:disabled { opacity: .4; cursor: not-allowed; }
    .quantity-control input { width: 3rem; height: 2rem; border: 1.5px solid var(--line-strong); border-radius: 999px; background: var(--cream); text-align: center; }
    .line-total { white-space: nowrap; }
    .remove-button { border: 0; background: transparent; color: var(--danger); font-weight: 700; cursor: pointer; }
    .summary { display: grid; gap: .9rem; padding: 1.2rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius); background: var(--surface); }
    .summary h2 { margin: 0; font-size: 1.15rem; }
    .summary p { display: flex; justify-content: space-between; gap: 1rem; margin: 0; }
    .summary small { color: var(--muted); line-height: 1.5; }
    .cart-message { margin: 0 0 1rem; padding: .75rem 1rem; border-radius: var(--radius-sm); background: var(--green-pale); color: var(--green-dark); }
    @media (max-width: 760px) { .cart-layout { grid-template-columns: 1fr; } .summary { order: -1; } }
    @media (max-width: 560px) { .cart-page { width: min(100% - 2.5rem, var(--container)); } .cart-line { grid-template-columns: minmax(0, 1fr) auto; } .cart-line__info { grid-column: 1 / -1; } .line-total { grid-column: 1; } .remove-button { justify-self: end; } }
  `,
})
export class CartPageComponent {
  protected readonly cart = inject(CartService);
  protected readonly message = signal('');

  protected methodsLabel(methods: string[]) {
    if (methods.length === 2) return 'retrait ou livraison';
    return methods[0] === 'DELIVERY' ? 'livraison' : 'retrait en magasin';
  }

  protected hasExpired() {
    return this.cart.lines().some((line) => this.cart.isExpired(line.offer));
  }

  protected setQuantity(offerId: string, quantity: number) {
    if (!this.cart.setQuantity(offerId, quantity)) {
      this.message.set('La quantité doit rester comprise entre 1 et le stock disponible.');
      return;
    }
    this.message.set('');
  }

  protected updateQuantity(offerId: string, event: Event) {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }
    this.setQuantity(offerId, target.valueAsNumber);
  }

  protected remove(offerId: string) {
    this.cart.remove(offerId);
    this.message.set('');
  }
}
