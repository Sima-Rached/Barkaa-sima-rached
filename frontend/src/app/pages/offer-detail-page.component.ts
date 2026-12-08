import { DatePipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { CatalogService } from '../core/catalog.service';
import { CartService } from '../core/cart.service';
import type { Offer } from '../core/models';

interface OfferDetailState {
  loading: boolean;
  offer: Offer | null;
  error: string | null;
}

@Component({
  selector: 'app-offer-detail-page',
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <section class="detail">
      <a class="back-link" routerLink="/marketplace">← Retour aux offres</a>
      @if (state(); as current) {
        @if (current.loading) {
          <div class="detail-state" role="status"><span class="loader"></span>Chargement de l’offre…</div>
        } @else if (current.error || !current.offer) {
          <div class="detail-state" role="alert">
            <span class="state-icon" aria-hidden="true">!</span>
            <h1>Cette offre n’est pas accessible</h1>
            <p>{{ current.error ?? 'L’offre demandée est introuvable.' }}</p>
            <a class="button button--primary" routerLink="/marketplace">Voir les autres offres</a>
          </div>
        } @else {
          <article class="offer-detail">
            <div class="offer-visual">
              <span class="offer-visual__category">{{ current.offer.categoryName }}</span>
              <span class="offer-visual__emoji" aria-hidden="true">{{ emoji(current.offer) }}</span>
              <span class="offer-visual__discount">−{{ discount(current.offer) }}%</span>
            </div>
            <div class="offer-info">
              <p class="eyebrow">{{ current.offer.shopName }} @if (current.offer.city) { · {{ current.offer.city }} }</p>
              <h1>{{ current.offer.title }}</h1>
              <p class="offer-info__description">{{ current.offer.description || 'Un bon produit proposé par votre commerçant de proximité.' }}</p>
              @if (current.offer.kind === 'box') {
                <p>Box · {{ current.offer.itemMin }}–{{ current.offer.itemMax }} articles</p>
                <p>Contenu possible : {{ current.offer.possibleItems?.join(', ') }}</p>
                <p>Allergènes : {{ current.offer.allergens?.length ? current.offer.allergens?.join(', ') : 'aucun déclaré' }}</p>
              }
              <div class="price">
                <strong>{{ current.offer.discountedPrice | number: '1.2-2' }} <small>DT</small></strong>
                <del>{{ current.offer.originalPrice | number: '1.2-2' }} DT</del>
              </div>
              <div class="detail-facts">
                <p><span aria-hidden="true">▦</span><strong>{{ current.offer.quantity }}</strong> disponible(s)</p>
                <p><span aria-hidden="true">◷</span> Offre valable jusqu’au <strong>{{ current.offer.expiresAt | date: 'd MMMM y' }}</strong></p>
                <p><span aria-hidden="true">⌖</span> {{ current.offer.fulfillmentMethods.join(' · ') || 'Retrait en magasin' }}</p>
              </div>
              @if (cartMessage()) { <p class="checkout-note" role="status">{{ cartMessage() }}</p> }
              <button
                class="button button--primary"
                type="button"
                [disabled]="current.offer.quantity < 1 || cart.isExpired(current.offer)"
                (click)="addToCart(current.offer)"
              >
                {{ cart.isExpired(current.offer) ? 'Terminée' : current.offer.quantity > 0 ? 'Ajouter au panier' : 'Offre épuisée' }}
              </button>
              <a class="continue-link" routerLink="/marketplace">Continuer à explorer</a>
            </div>
          </article>
        }
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .detail { width: min(100% - 3rem, 76rem); margin: 0 auto; padding: 2rem 0 1rem; }
    .back-link { display: inline-block; margin-bottom: 1.5rem; color: var(--green-dark); font-size: .9rem; font-weight: 700; text-decoration: none; }
    .offer-detail { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .9fr); gap: clamp(2rem, 6vw, 5rem); align-items: center; }
    .offer-visual { position: relative; display: grid; min-height: 32rem; place-items: center; overflow: hidden; border-radius: 1.4rem; background: radial-gradient(circle at 50% 40%, #f6e5bb 0, #f1e7d5 39%, #e8eee1 100%); }
    .offer-visual__category, .offer-visual__discount { position: absolute; top: 1.2rem; padding: .5rem .75rem; border-radius: 999px; font-size: .8rem; font-weight: 750; }
    .offer-visual__category { left: 1.2rem; background: white; color: var(--ink-soft); }
    .offer-visual__discount { right: 1.2rem; background: var(--green); color: white; }
    .offer-visual__emoji { filter: drop-shadow(0 1.3rem 1rem rgb(35 55 38 / 16%)); font-size: clamp(9rem, 19vw, 15rem); }
    .eyebrow { margin: 0 0 .7rem; color: var(--green); font-size: .8rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
    .offer-info h1 { margin: 0; font-size: clamp(2.3rem, 5vw, 4rem); line-height: 1.02; letter-spacing: -.065em; }
    .offer-info__description { margin: 1rem 0 1.2rem; color: var(--ink-soft); font-size: 1.02rem; line-height: 1.7; }
    .price { display: flex; align-items: baseline; gap: .8rem; padding: 1rem 0; border-bottom: 1px solid var(--line); }
    .price strong { color: var(--green-dark); font-size: 2rem; }
    .price strong small { font-size: 1rem; }
    .price del { color: var(--muted); }
    .detail-facts { display: grid; gap: .75rem; padding: 1rem 0; }
    .detail-facts p { display: flex; align-items: center; gap: .6rem; margin: 0; color: var(--ink-soft); font-size: .92rem; }
    .detail-facts span { color: var(--green); font-size: 1.15rem; }
    .checkout-note { margin: .4rem 0 1rem; color: var(--muted); font-size: .82rem; line-height: 1.5; }
    .continue-link { display: inline-block; margin-left: .8rem; color: var(--green-dark); font-size: .9rem; font-weight: 700; text-decoration: none; }
    .button { display: inline-flex; min-height: 2.9rem; align-items: center; justify-content: center; padding: .7rem 1.15rem; border: 0; border-radius: .65rem; background: var(--green); color: white; font-weight: 750; text-decoration: none; }
    .button:hover { background: var(--green-dark); }
    .detail-state { display: flex; min-height: 24rem; align-items: center; justify-content: center; flex-direction: column; border: 1px dashed #cbd6c7; border-radius: 1rem; background: #f8faf5; text-align: center; }
    .detail-state h1 { margin: .8rem 0 .35rem; font-size: 1.5rem; }
    .detail-state p { margin: 0 0 1rem; color: var(--muted); }
    .state-icon { display: grid; width: 3rem; aspect-ratio: 1; place-items: center; border-radius: 50%; background: #f9e1dc; color: #a44337; font-weight: 800; }
    .loader { width: 1.5rem; aspect-ratio: 1; margin-bottom: .8rem; border: 3px solid #dce7d9; border-top-color: var(--green); border-radius: 50%; animation: spin .75s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 760px) { .offer-detail { grid-template-columns: 1fr; gap: 1.7rem; } .offer-visual { min-height: 23rem; } }
    @media (max-width: 480px) { .detail { width: min(100% - 2rem, 76rem); } .offer-visual { min-height: 19rem; } }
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

  protected discount(offer: Offer) {
    return offer.originalPrice > 0
      ? Math.round((1 - offer.discountedPrice / offer.originalPrice) * 100)
      : 0;
  }

  protected emoji(offer: Offer) {
    const text = `${offer.categoryName} ${offer.title}`.toLowerCase();
    if (text.includes('fruit') || text.includes('orange') || text.includes('agrume')) return '🍊';
    if (text.includes('pain') || text.includes('boulanger')) return '🥖';
    if (text.includes('légume') || text.includes('legume') || text.includes('salade')) return '🥬';
    if (text.includes('lait') || text.includes('fromage') || text.includes('yaourt')) return '🧀';
    return '🧺';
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
        : result === 'seller-conflict'
        ? 'Terminez ou videz votre panier avant de choisir un autre commerçant.'
        : result === 'stock-limit'
          ? 'La quantité maximale disponible est déjà dans votre panier.'
          : result === 'fulfillment-conflict'
            ? 'Cette offre ne partage aucun mode de réception avec votre panier.'
            : 'Cette offre n’a plus de stock disponible.',
    );
  }
}
