import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { AddToCartResult } from '../core/cart.service';
import { CartService } from '../core/cart.service';
import type { Offer } from '../core/models';
import { offerIllustration } from '../core/offer-illustration';
import { RevealDirective } from './reveal.directive';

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
  imports: [DatePipe, DecimalPipe, RouterLink, RevealDirective],
  template: `
    <article class="landing-offer-card" appReveal>
      <div class="offer-top">
        <div class="offer-meta">
          <span>{{ distanceLabel }}</span>
          <span class="offer-meta__sep" aria-hidden="true"></span>
          @if (expired) {
            <span class="offer-ended">Terminée</span>
          } @else {
            <span>jusqu’à {{ offer().expiresAt | date: 'HH:mm' }}</span>
          }
        </div>
        <span class="seller-pill" [attr.aria-label]="'Vendeur : ' + offer().shopName">
          @if (offer().sellerLogoUrl; as logo) {
            <img class="seller-logo" [src]="logo" alt="" />
          } @else {
            <span class="seller-initials" aria-hidden="true">{{ initials }}</span>
          }
          <span class="seller-name">{{ offer().shopName }}</span>
        </span>
      </div>
      <a class="landing-offer-image" [routerLink]="['/offers', offer().id]" [attr.aria-label]="'Voir le détail de ' + offer().title">
        @if (offer().images[0]; as image) {
          <img [src]="image.url" [alt]="image.altText || offer().title" />
        } @else if (illustration; as fallback) {
          <img [src]="fallback.src" [alt]="fallback.alt" />
        } @else {
          <span class="image-missing">Image non disponible</span>
        }
      </a>
      <h3><a [routerLink]="['/offers', offer().id]">{{ offer().title }}</a></h3>
      <p class="offer-kind">{{ kindLabel }}</p>
      <div class="offer-prices">
        <del>{{ offer().originalPrice | number: '1.0-2' }} TND</del>
        <strong>{{ offer().discountedPrice | number: '1.0-2' }} <small>TND</small></strong>
        <span class="discount-label">−{{ discount }}%</span>
      </div>
      <button
        class="add-cart-button"
        type="button"
        [class.is-added]="justAdded()"
        [disabled]="expired"
        (click)="addToCart()"
      >
        @if (justAdded() && !expired) {
          <span class="btn-label--added">Ajouté ✓</span>
        } @else {
          {{ expired ? 'Terminée' : 'Ajouter au panier' }}
        }
      </button>
      @if (message()) {
        <p class="cart-feedback" role="status">{{ message() }}</p>
      }
      @if (conflict()) {
        <button class="replace-cart-button" type="button" (click)="replaceCart()">
          Vider le panier et ajouter
        </button>
      }
    </article>
  `,
})
export class LandingOfferCardComponent {
  readonly offer = input.required<CardOffer>();
  protected readonly conflict = signal(false);
  protected readonly cart = inject(CartService);
  protected readonly message = signal('');
  protected readonly justAdded = signal(false);
  private addedTimer: ReturnType<typeof setTimeout> | undefined;

  protected get discount() {
    const { originalPrice, discountedPrice } = this.offer();
    return originalPrice > 0
      ? Math.round((1 - discountedPrice / originalPrice) * 100)
      : 0;
  }

  protected get expired() {
    return this.cart.isExpired(this.offer());
  }

  protected get distanceLabel() {
    const { distanceKm, city } = this.offer();
    if (typeof distanceKm === 'number' && Number.isFinite(distanceKm)) {
      return distanceKm < 1
        ? `à ${Math.round(distanceKm * 1000)} m`
        : `à ${distanceKm.toLocaleString('fr', { maximumFractionDigits: 1 })} km`;
    }
    return city || 'Distance inconnue';
  }

  protected get kindLabel() {
    const { kind, itemMin, itemMax } = this.offer();
    if (kind?.toLowerCase() !== 'box') {
      return 'Article';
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
    this.conflict.set(result === 'seller-conflict');
    this.message.set(this.cartMessage(result));
    this.flashAdded(result === 'added');
  }

  protected replaceCart() {
    const result = this.cart.clearAndAdd(this.offer());
    this.conflict.set(false);
    this.message.set(this.cartMessage(result));
    this.flashAdded(result === 'added');
  }

  private flashAdded(added: boolean) {
    clearTimeout(this.addedTimer);
    this.justAdded.set(added);
    if (added) {
      this.addedTimer = setTimeout(() => this.justAdded.set(false), 1800);
    }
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
      case 'seller-conflict':
        return 'Votre panier contient des articles d’un autre vendeur. Vous pouvez le vider pour ajouter cette offre.';
      case 'fulfillment-conflict':
        return 'Les modes de réception ne sont pas compatibles avec le panier.';
    }
  }
}
