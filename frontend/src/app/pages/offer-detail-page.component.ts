import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { CatalogService } from '../core/catalog.service';
import { CartService } from '../core/cart.service';
import type { Offer } from '../core/models';
import { offerIllustration } from '../core/offer-illustration';
import { OfferMapComponent } from '../shared/offer-map.component';
import { DiscountPipe } from '../shared/pipes/discount.pipe';
import { TimeLeftPipe } from '../shared/pipes/time-left.pipe';

interface OfferDetailState {
  loading: boolean;
  offer: Offer | null;
  error: string | null;
}

@Component({
  selector: 'app-offer-detail-page',
  imports: [DatePipe, DecimalPipe, DiscountPipe, OfferMapComponent, RouterLink, TimeLeftPipe],
  template: `
    <section class="page detail">
      <a class="back-link" routerLink="/marketplace">← Retour aux offres</a>
      @if (state(); as current) {
        @if (current.loading) {
          <div class="state-card" role="status"><span class="loader"></span>Chargement de l’offre…</div>
        } @else if (current.error || !current.offer) {
          <div class="state-card state-card--error" role="alert">
            <h1>Cette offre n’est pas accessible</h1>
            <p>{{ current.error ?? 'L’offre demandée est introuvable.' }}</p>
            <a class="button button--primary" routerLink="/marketplace">Voir les autres offres</a>
          </div>
        } @else {
          <article class="offer-detail">
            <div class="offer-visual">
              <span class="badge offer-visual__category">{{ current.offer.categoryName }}</span>
              <span class="offer-visual__discount">-{{ current.offer | discount }}%</span>
              @if (illustration(current.offer); as image) {
                <img [src]="image.src" [alt]="image.alt" />
              }
            </div>
            <div class="offer-info">
              <p class="eyebrow">{{ current.offer.shopName }}@if (current.offer.city) { · {{ current.offer.city }} }</p>
              <h1>{{ current.offer.title }}</h1>
              <p class="offer-info__description">{{ current.offer.description || 'Un bon produit proposé par votre commerçant de proximité.' }}</p>
              @if (current.offer.kind === 'box') {
                <ul class="box-info">
                  <li>Box · {{ current.offer.itemMin }}–{{ current.offer.itemMax }} articles</li>
                  <li>Contenu possible : {{ current.offer.possibleItems?.join(', ') }}</li>
                  <li>Allergènes : {{ current.offer.allergens?.length ? current.offer.allergens?.join(', ') : 'aucun déclaré' }}</li>
                </ul>
              }
              <div class="price-box">
                <div class="price">
                  <strong>{{ current.offer.discountedPrice | number: '1.2-2' }} <small>TND</small></strong>
                  <del>{{ current.offer.originalPrice | number: '1.2-2' }} TND</del>
                  <span class="badge badge--accent">Vous économisez {{ current.offer.originalPrice - current.offer.discountedPrice | number: '1.0-2' }} TND</span>
                </div>
                <div class="detail-facts">
                  <p><span class="fact-icon" aria-hidden="true">📦</span><strong>{{ current.offer.quantity }}</strong>&nbsp;disponible(s)</p>
                  <p><span class="fact-icon" aria-hidden="true">⏱</span>{{ current.offer.expiresAt | timeLeft }} · jusqu’au {{ current.offer.expiresAt | date: 'd MMMM, HH:mm' }}</p>
                  <p><span class="fact-icon" aria-hidden="true">🛍</span>{{ fulfillmentLabel(current.offer.fulfillmentMethods) }}</p>
                </div>
                @if (cartMessage()) { <p class="form-error" role="status">{{ cartMessage() }}</p> }
                <button
                  class="button button--primary button--lg add-button"
                  type="button"
                  [disabled]="current.offer.quantity < 1 || cart.isExpired(current.offer)"
                  (click)="addToCart(current.offer)"
                >
                  {{ cart.isExpired(current.offer) ? 'Terminée' : current.offer.quantity > 0 ? 'Ajouter au panier' : 'Offre épuisée' }}
                </button>
              </div>
              @if (current.offer.latitude !== null && current.offer.longitude !== null) {
                <section class="shop-location" aria-labelledby="shop-location-title">
                  <div class="shop-location__head">
                    <h2 id="shop-location-title">Où se trouve {{ current.offer.shopName }} ?</h2>
                    <a [href]="'https://www.openstreetmap.org/?mlat=' + current.offer.latitude + '&mlon=' + current.offer.longitude + '#map=16/' + current.offer.latitude + '/' + current.offer.longitude" target="_blank" rel="noopener noreferrer">Ouvrir dans OpenStreetMap ↗</a>
                  </div>
                  <app-offer-map [offers]="[current.offer]" />
                </section>
              }
            </div>
          </article>
        }
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .back-link { display: inline-block; margin-bottom: 1.5rem; color: var(--muted); font-size: .9rem; font-weight: 500; text-decoration: none; }
    .back-link:hover { color: var(--ink); }
    .offer-detail { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(2rem, 5vw, 4rem); align-items: start; }
    .offer-visual { position: sticky; top: 6rem; display: grid; min-height: 30rem; place-items: center; overflow: hidden; border: 1.5px solid var(--cocoa); border-radius: var(--radius-lg); background: var(--surface-2); box-shadow: var(--shadow-pop); animation: rise .6s cubic-bezier(.2,.9,.3,1.2) both; }
    .shop-location { margin-top: 1.5rem; }
    .shop-location__head { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: .5rem; margin-bottom: .6rem; }
    .shop-location h2 { margin: 0; font-size: 1.1rem; }
    .shop-location a { color: var(--brand-dark); font-size: .88rem; font-weight: 600; }
    .offer-visual img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .offer-visual__category, .offer-visual__discount { z-index: 1; }
    .offer-visual__category { position: absolute; top: 1.1rem; left: 1.1rem; background: #fff; }
    .offer-visual__discount { position: absolute; top: 1.1rem; right: 1.1rem; padding: .4rem .8rem; border-radius: var(--radius-full); background: var(--accent); color: #fff; font-weight: 800; }
    .offer-info h1 { margin: 0; font-size: clamp(2rem, 4.5vw, 3rem); font-weight: 800; letter-spacing: -.04em; }
    .offer-info__description { margin: 1rem 0 1.5rem; color: var(--ink-soft); font-size: 1.02rem; line-height: 1.7; }
    .box-info { margin: 0 0 1.5rem; padding-left: 1.1rem; color: var(--ink-soft); line-height: 1.8; }
    .price-box { padding: 1.5rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius-lg); background: var(--surface); box-shadow: var(--shadow-sm); }
    .price { display: flex; align-items: baseline; flex-wrap: wrap; gap: .75rem; padding-bottom: 1.1rem; border-bottom: 1px solid var(--line); }
    .price strong { font-size: 2.2rem; font-weight: 800; letter-spacing: -.03em; }
    .price strong small { font-size: 1rem; }
    .price del { color: var(--muted); }
    .detail-facts { display: grid; gap: .7rem; padding: 1.1rem 0; }
    .detail-facts p { display: flex; align-items: center; gap: .6rem; margin: 0; color: var(--ink-soft); font-size: .92rem; }
    .fact-icon { width: 2rem; height: 2rem; display: grid; place-items: center; border-radius: .6rem; background: var(--surface-2); font-size: .95rem; }
    .add-button { width: 100%; }
    @media (max-width: 820px) { .offer-detail { grid-template-columns: 1fr; } .offer-visual { position: static; min-height: 20rem; } }
  `,
})
export class OfferDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogService);
  protected readonly cart = inject(CartService);
  protected readonly cartMessage = signal('');

  protected readonly state = toSignal(
    this.route.paramMap.pipe(
      map((params) => params.get('id')),
      switchMap((id) => {
        if (!id) {
          return of({ loading: false, offer: null, error: 'Identifiant d’offre manquant.' });
        }
        return this.catalog.getOffer(id).pipe(
          map((offer): OfferDetailState => ({ loading: false, offer, error: null })),
          startWith({ loading: true, offer: null, error: null } satisfies OfferDetailState),
          catchError((error: unknown) =>
            of({
              loading: false,
              offer: null,
              error:
                error instanceof HttpErrorResponse && error.status === 0
                  ? 'Le serveur est injoignable. Vérifiez que l’API est démarrée.'
                  : error instanceof Error
                    ? error.message
                    : 'Une erreur inattendue est survenue.',
            } satisfies OfferDetailState),
          ),
        );
      }),
    ),
    { initialValue: { loading: true, offer: null, error: null } as OfferDetailState },
  );

  protected illustration(offer: Offer) {
    return offer.images[0]
      ? { src: offer.images[0].url, alt: offer.images[0].altText || offer.title }
      : offerIllustration(offer);
  }

  protected fulfillmentLabel(methods: string[]) {
    const labels = methods.map((method) => (method === 'DELIVERY' ? 'Livraison' : method === 'PICKUP' ? 'Retrait en boutique' : method));
    return labels.join(' · ') || 'Retrait en boutique';
  }

  protected addToCart(offer: Offer) {
    const result = this.cart.add(offer);
    if (result === 'added') {
      void this.router.navigateByUrl('/cart');
      return;
    }
    this.cartMessage.set(
      result === 'expired'
        ? 'Cette offre est terminée.'
        : result === 'stock-limit'
          ? 'La quantité maximale disponible est déjà dans votre panier.'
          : result === 'fulfillment-conflict'
            ? 'Cette offre ne partage aucun mode de réception avec les autres articles de ce commerçant.'
            : 'Cette offre n’a plus de stock disponible.',
    );
  }
}
