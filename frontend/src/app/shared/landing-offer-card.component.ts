import { DecimalPipe } from '@angular/common';
import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { AddToCartResult } from '../core/cart.service';
import { CartService } from '../core/cart.service';
import type { Offer } from '../core/models';
import { offerIllustration } from '../core/offer-illustration';
import { DiscountPipe } from './pipes/discount.pipe';
import { TimeLeftPipe } from './pipes/time-left.pipe';

type CardOffer = Offer & {
  sellerLogoUrl?: string | null;
  kind?: string;
  itemMin?: number | null;
  itemMax?: number | null;
  distanceKm?: number | null;
  validityDate?: string | null;
};

@Component({
  selector: 'app-landing-offer-card',
  imports: [DecimalPipe, DiscountPipe, RouterLink, TimeLeftPipe],
  template: `
    <article class="landing-offer-card" [class.is-expired]="expired">
      <a class="card-media" [routerLink]="['/offers', offer().id]" [attr.aria-label]="'Voir le détail de ' + offer().title">
        @if (offer().images[0]; as image) {
          <img [src]="image.url" [alt]="image.altText || offer().title" />
        } @else if (illustration; as fallback) {
          <img [src]="fallback.src" [alt]="fallback.alt" />
        } @else {
          <span class="image-missing" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M4 7h16l-1.5 12.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5L4 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
          </span>
        }
        <span class="discount-label">-{{ offer() | discount }}%</span>
        <span class="time-chip" [class.time-chip--ended]="expired">{{ offer().expiresAt | timeLeft }}</span>
      </a>

      <div class="card-body">
        <div class="seller-row" [attr.aria-label]="'Vendeur : ' + offer().shopName">
          @if (offer().sellerLogoUrl && !logoFailed()) {
            <img class="seller-logo" [src]="offer().sellerLogoUrl" alt="" (error)="logoFailed.set(true)" />
          } @else {
            <span class="seller-initials" aria-hidden="true">{{ initials }}</span>
          }
          <span class="seller-name">{{ offer().shopName }}</span>
          <span class="seller-place">· {{ distanceLabel }}</span>
        </div>

        <h3><a [routerLink]="['/offers', offer().id]">{{ offer().title }}</a></h3>
        <p class="offer-kind">{{ kindLabel }}@if (offer().quantity > 0 && offer().quantity <= 3) { · <span class="low-stock">plus que {{ offer().quantity }}</span> }</p>

        <div class="card-foot">
          <div class="offer-prices">
            <strong>{{ offer().discountedPrice | number: '1.0-2' }} <small>TND</small></strong>
            <del>{{ offer().originalPrice | number: '1.0-2' }} TND</del>
          </div>
          <button class="add-cart-button" type="button" [disabled]="expired" (click)="addToCart()">
            @if (expired) {
              Terminée
            } @else {
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              Ajouter<span class="sr-only"> au panier</span>
            }
          </button>
        </div>

        @if (message()) {
          <p class="cart-feedback" [class.cart-feedback--warn]="warning()" role="status">{{ message() }}</p>
        }
      </div>
    </article>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    svg { fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .landing-offer-card {
      height: 100%;
      display: flex;
      flex-direction: column;
      animation: rise .5s cubic-bezier(.2,.9,.3,1.2) both;
    }
    .landing-offer-card.is-expired { opacity: .7; }
    .card-media {
      position: relative;
      aspect-ratio: 1 / 1;
      max-height: 15rem;
      display: grid;
      place-items: center;
      border: 1.5px solid var(--cocoa);
      border-radius: var(--radius);
      overflow: hidden;
      background: var(--surface-2);
      text-decoration: none;
      transition: transform .3s cubic-bezier(.2,.9,.3,1.4), box-shadow .3s;
    }
    .landing-offer-card:hover .card-media { transform: translate(-3px, -4px) rotate(-1deg); box-shadow: var(--shadow-pop); }
    .card-media img { width: 100%; height: 100%; object-fit: cover; transition: transform .5s ease; }
    .landing-offer-card:hover .card-media img { transform: scale(1.06); }
    .image-missing svg { width: 3rem; color: var(--line-strong); }
    .discount-label { position: absolute; top: .6rem; left: .6rem; padding: .25rem .6rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius-full); background: var(--butter); color: var(--ink); font-size: .78rem; font-weight: 800; transform: rotate(-4deg); transition: transform .3s cubic-bezier(.2,.9,.3,1.6); }
    .landing-offer-card:hover .discount-label { transform: rotate(4deg) scale(1.1); }
    .time-chip { position: absolute; top: .6rem; right: .6rem; padding: .25rem .6rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius-full); background: var(--cream); color: var(--brand); font-size: .72rem; font-weight: 700; }
    .time-chip--ended { color: var(--danger); }
    .card-body { flex: 1; display: flex; flex-direction: column; padding: .8rem .15rem 0; }
    .seller-row { display: flex; align-items: center; gap: .4rem; min-width: 0; color: var(--muted); font-size: .78rem; }
    .seller-logo, .seller-initials { width: 1.4rem; height: 1.4rem; flex: 0 0 auto; border: 1px solid var(--cocoa); border-radius: 50%; object-fit: cover; }
    .seller-initials { display: grid; place-items: center; background: var(--butter); color: var(--ink); font-size: .6rem; font-weight: 700; }
    .seller-name { overflow: hidden; color: var(--ink-soft); font-weight: 600; text-overflow: ellipsis; white-space: nowrap; }
    .seller-place { flex: 0 0 auto; white-space: nowrap; }
    h3 { margin: .45rem 0 .15rem; font-family: var(--font-display); font-size: 1.15rem; font-weight: 800; line-height: 1.2; }
    h3 a { color: var(--ink); text-decoration: none; background: linear-gradient(var(--butter-deep), var(--butter-deep)) no-repeat 0 100% / 0 .35em; transition: background-size .3s ease; }
    h3 a:hover { background-size: 100% .35em; }
    .offer-kind { margin: 0 0 .8rem; color: var(--muted); font-size: .8rem; }
    .low-stock { color: var(--warning); font-weight: 600; }
    .card-foot { display: flex; align-items: center; justify-content: space-between; gap: .5rem; margin-top: auto; }
    .offer-prices { display: grid; line-height: 1.15; }
    .offer-prices strong { color: var(--ink); font-family: var(--font-display); font-size: 1.3rem; font-style: italic; font-weight: 600; }
    .offer-prices small { font-size: .62em; font-weight: 700; }
    .offer-prices del { color: var(--muted); font-family: var(--font-display); font-size: .8rem; font-style: italic; }
    .add-cart-button {
      display: inline-flex;
      align-items: center;
      gap: .3rem;
      min-height: 2.4rem;
      padding: .4rem 1rem;
      border: 1.5px solid var(--cocoa);
      border-radius: var(--radius-full);
      background: var(--butter);
      color: var(--ink);
      font-size: .85rem;
      font-weight: 700;
      cursor: pointer;
      transition: transform .2s cubic-bezier(.2,.9,.3,1.4), box-shadow .2s, background .2s;
    }
    .add-cart-button svg { width: 1rem; transition: transform .3s ease; }
    .add-cart-button:hover:not(:disabled) { transform: translate(-2px, -2px); box-shadow: var(--shadow-pop); background: var(--butter-deep); }
    .add-cart-button:hover:not(:disabled) svg { transform: rotate(90deg); }
    .add-cart-button:active:not(:disabled) { transform: translate(0, 0) scale(.96); box-shadow: none; }
    .add-cart-button:disabled { border-color: var(--line-strong); background: var(--surface-2); color: var(--muted); cursor: not-allowed; }
    .cart-feedback { margin: .65rem 0 0; color: var(--brand); font-size: .78rem; font-weight: 600; animation: pop-in .35s ease both; }
    .cart-feedback--warn { color: var(--warning); }
    @media (max-width: 520px) {
      .card-media { aspect-ratio: 4 / 3; }
      .card-foot { flex-direction: column; align-items: stretch; }
      .add-cart-button { justify-content: center; }
      .seller-place { display: none; }
    }
  `,
})
export class LandingOfferCardComponent {
  readonly offer = input.required<CardOffer>();
  protected readonly warning = signal(false);
  protected readonly cart = inject(CartService);
  protected readonly message = signal('');
  protected readonly logoFailed = signal(false);

  protected get expired() {
    return this.cart.isExpired(this.offer());
  }

  protected get distanceLabel() {
    const { distanceKm, city } = this.offer();
    if (typeof distanceKm === 'number' && Number.isFinite(distanceKm)) {
      return distanceKm < 1
        ? `${Math.round(distanceKm * 1000)} m`
        : `${distanceKm.toLocaleString('fr', { maximumFractionDigits: 1 })} km`;
    }
    return city || 'Tunisie';
  }

  protected get kindLabel() {
    const { kind, itemMin, itemMax } = this.offer();
    if (kind?.toLowerCase() !== 'box') {
      return this.offer().categoryName || 'Article';
    }
    const min = itemMin ?? itemMax;
    const max = itemMax ?? itemMin;
    if (min == null || max == null) {
      return 'Box';
    }
    return min === max ? `Box · ${min} articles` : `Box · ${min}-${max} articles`;
  }

  protected get initials() {
    return this.offer().shopName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toLocaleUpperCase('fr');
  }

  protected get illustration() {
    return offerIllustration(this.offer());
  }

  protected addToCart() {
    const result = this.cart.add(this.offer());
    this.warning.set(result !== 'added');
    this.message.set(this.cartMessage(result));
  }

  private cartMessage(result: AddToCartResult) {
    switch (result) {
      case 'added':
        return 'Ajouté au panier.';
      case 'expired':
        return 'Terminée : cette offre n’est plus disponible.';
      case 'out-of-stock':
        return 'Cette offre est épuisée.';
      case 'stock-limit':
        return 'La quantité disponible est déjà dans le panier.';
      case 'fulfillment-conflict':
        return 'Cette offre ne partage aucun mode de réception avec les autres articles de ce commerçant.';
    }
  }
}
