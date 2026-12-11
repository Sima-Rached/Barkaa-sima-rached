import { DecimalPipe } from '@angular/common';
import { Component, ElementRef, effect, inject, input, output, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import type { Offer } from '../core/models';
import { offerIllustration } from '../core/offer-illustration';

/**
 * Panier coulissant (ouvert depuis l’icône panier de l’en-tête).
 * Il lit et modifie le même CartService que la page /cart : mêmes règles de stock et d’expiration.
 */
@Component({
  selector: 'app-cart-drawer',
  imports: [DecimalPipe, RouterLink],
  template: `
    <div class="backdrop" [class.is-open]="open()" (click)="closed.emit()" aria-hidden="true"></div>
    <aside
      class="drawer"
      [class.is-open]="open()"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      [attr.aria-hidden]="!open()"
      [attr.inert]="open() ? null : ''"
    >
      <header class="drawer__head">
        <h2 id="drawer-title">Votre panier</h2>
        @for (count of [cart.count()]; track count) {
          <span class="drawer__count" aria-label="articles">{{ count }}</span>
        }
        <button #closeButton type="button" class="drawer__close" aria-label="Fermer le panier" (click)="closed.emit()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </header>

      <p class="drawer__promo">Au moins 30 % de remise sur chaque offre !</p>

      @if (cart.lines().length === 0) {
        <div class="drawer__empty">
          <span aria-hidden="true">🧺</span>
          <p>Votre panier est vide.</p>
          <a class="button button--primary" routerLink="/marketplace" (click)="closed.emit()">Explorer les offres</a>
        </div>
      } @else {
        <ul class="drawer__lines">
          @for (line of cart.lines(); track line.offer.id; let index = $index) {
            <li class="line" [style.animation-delay.ms]="index * 60">
              <img class="line__image" [src]="image(line.offer)" alt="" />
              <div class="line__info">
                <a class="line__title" [routerLink]="['/offers', line.offer.id]" (click)="closed.emit()">{{ line.offer.title }}</a>
                <span class="line__meta">{{ line.offer.shopName }} · {{ line.offer.discountedPrice | number: '1.2-2' }} DT</span>
                @if (cart.isExpired(line.offer)) { <span class="line__expired">Terminée — à retirer</span> }
                <div class="stepper" role="group" [attr.aria-label]="'Quantité pour ' + line.offer.title">
                  <button type="button" aria-label="Diminuer la quantité" [disabled]="line.quantity <= 1" (click)="cart.setQuantity(line.offer.id, line.quantity - 1)">−</button>
                  <span aria-live="polite">{{ line.quantity }}</span>
                  <button type="button" aria-label="Augmenter la quantité" [disabled]="line.quantity >= line.offer.quantity" (click)="cart.setQuantity(line.offer.id, line.quantity + 1)">+</button>
                </div>
              </div>
              <div class="line__side">
                <em class="line__total">{{ line.offer.discountedPrice * line.quantity | number: '1.2-2' }} DT</em>
                <button type="button" class="line__remove" (click)="cart.remove(line.offer.id)">Retirer</button>
              </div>
            </li>
          }
        </ul>

        <footer class="drawer__foot">
          @if (cart.groups().length > 1) {
            <p class="drawer__note">{{ cart.groups().length }} commerçants : une commande sera créée pour chacun.</p>
          }
          <a class="button button--secondary drawer__btn" routerLink="/cart" (click)="closed.emit()">Voir le panier ({{ cart.count() }})</a>
          @if (hasExpired()) {
            <p class="drawer__warn" role="status">Retirez les offres terminées avant de commander.</p>
          } @else {
            <a class="button button--primary drawer__btn" routerLink="/checkout" (click)="closed.emit()">
              Commander – {{ cart.subtotal() | number: '1.2-2' }} DT
            </a>
          }
          <p class="drawer__fine">Le stock et les prix sont revérifiés au moment de la commande.</p>
          <button type="button" class="drawer__continue" (click)="closed.emit()">
            Continuer mes achats <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </footer>
      }
    </aside>
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 100; pointer-events: none; }
    svg { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .backdrop { position: absolute; inset: 0; background: rgb(58 31 11 / 45%); opacity: 0; transition: opacity .3s ease; }
    .backdrop.is-open { opacity: 1; pointer-events: auto; }
    .drawer {
      position: absolute; top: 0; right: 0; bottom: 0;
      width: min(27rem, 100%);
      display: flex; flex-direction: column;
      padding: 1.6rem 1.5rem 1.25rem;
      border-left: 1.5px solid var(--cocoa);
      background: var(--cream);
      box-shadow: -20px 0 50px -20px rgb(58 31 11 / 45%);
      transform: translateX(105%);
      transition: transform .45s cubic-bezier(.22, 1.2, .36, 1);
      pointer-events: auto;
    }
    .drawer.is-open { transform: translateX(0); }
    .drawer__head { display: flex; align-items: center; gap: .7rem; }
    .drawer__head h2 { margin: 0; font-size: 1.6rem; font-weight: 800; }
    .drawer__count { display: inline-grid; place-items: center; min-width: 1.9rem; height: 1.9rem; padding: 0 .4rem; border-radius: 50%; background: var(--brand); color: var(--cream); font-size: .85rem; font-weight: 700; animation: pop-in .4s var(--ease-bounce); }
    .drawer__close { display: grid; place-items: center; width: 2.4rem; height: 2.4rem; margin-left: auto; border: 0; border-radius: 50%; background: var(--brand); color: var(--cream); cursor: pointer; transition: transform .3s var(--ease-bounce); }
    .drawer__close:hover { transform: rotate(90deg) scale(1.08); }
    .drawer__close svg { width: 1.2rem; }
    .drawer__promo { margin: 1.2rem 0 1rem; padding: .7rem 1rem; border-radius: var(--radius-sm); background: var(--butter); color: var(--brand); font-size: .9rem; font-weight: 600; text-align: center; }
    .drawer__empty { display: grid; justify-items: center; gap: .6rem; margin: auto 0; text-align: center; color: var(--muted); }
    .drawer__empty span { font-size: 3rem; animation: wiggle 2.4s ease-in-out infinite; }
    .drawer__empty p { margin: 0 0 .4rem; }
    .drawer__lines { flex: 1; display: grid; align-content: start; gap: 1.2rem; overflow-y: auto; margin: 0 -.5rem; padding: .3rem .5rem 1rem; list-style: none; }
    .line { display: grid; grid-template-columns: 5.2rem minmax(0, 1fr) auto; gap: .9rem; animation: rise .35s ease-out both; }
    .line__image { width: 5.2rem; height: 5.2rem; object-fit: cover; border: 1.5px solid var(--cocoa); border-radius: var(--radius-sm); background: #fff; transition: transform .25s var(--ease-bounce); }
    .line:hover .line__image { transform: rotate(-3deg) scale(1.04); }
    .line__info { display: grid; align-content: start; gap: .25rem; min-width: 0; }
    .line__title { color: var(--ink); font-family: var(--font-display); font-size: 1.05rem; font-weight: 700; line-height: 1.25; text-decoration: none; }
    .line__title:hover { color: var(--brand); }
    .line__meta { color: var(--muted); font-size: .8rem; }
    .line__expired { color: var(--danger); font-size: .78rem; font-weight: 600; }
    .stepper { display: inline-flex; align-items: center; gap: .2rem; justify-self: start; margin-top: .35rem; padding: .15rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius-full); }
    .stepper button { width: 1.9rem; height: 1.9rem; border: 0; border-radius: 50%; background: transparent; color: var(--cocoa); font-size: 1.1rem; cursor: pointer; transition: background .15s ease; }
    .stepper button:hover:not(:disabled) { background: var(--butter); }
    .stepper button:disabled { opacity: .35; cursor: not-allowed; }
    .stepper span { min-width: 1.4rem; text-align: center; font-weight: 700; }
    .line__side { display: grid; align-content: space-between; justify-items: end; }
    .line__total { color: var(--ink-soft); font-family: var(--font-display); font-size: .98rem; white-space: nowrap; }
    .line__remove { padding: 0; border: 0; background: none; color: var(--brand); font-size: .82rem; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
    .drawer__foot { display: grid; gap: .65rem; padding-top: 1rem; border-top: 1.5px solid var(--line); }
    .drawer__btn { width: 100%; min-height: 3rem; }
    .drawer__note { margin: 0; color: var(--ink-soft); font-size: .82rem; text-align: center; }
    .drawer__warn { margin: 0; color: var(--danger); font-size: .85rem; text-align: center; }
    .drawer__fine { margin: .2rem 0 0; color: var(--muted); font-size: .78rem; }
    .drawer__continue { display: inline-flex; align-items: center; gap: .4rem; justify-self: end; padding: .2rem 0; border: 0; background: none; color: var(--ink); font-family: var(--font-display); font-size: 1.05rem; font-weight: 700; cursor: pointer; }
    .drawer__continue svg { width: 1.1rem; transition: transform .2s ease; }
    .drawer__continue:hover svg { transform: translateX(4px); }
  `,
})
export class CartDrawerComponent {
  readonly open = input(false);
  readonly closed = output<void>();
  protected readonly cart = inject(CartService);
  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');

  constructor() {
    // Au clavier : le focus va sur « Fermer » à l’ouverture.
    effect(() => {
      if (this.open()) setTimeout(() => this.closeButton()?.nativeElement.focus(), 50);
    });
  }

  protected image(offer: Offer) {
    return offer.images[0]?.url ?? offerIllustration(offer).src;
  }

  protected hasExpired() {
    return this.cart.lines().some((line) => this.cart.isExpired(line.offer));
  }
}
