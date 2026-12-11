import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Offer } from '../core/models';
import { offerIllustration } from '../core/offer-illustration';
import { DiscountPipe } from './pipes/discount.pipe';
import { TimeLeftPipe } from './pipes/time-left.pipe';

@Component({
  selector: 'app-daily-offers',
  imports: [DecimalPipe, DiscountPipe, RouterLink, TimeLeftPipe],
  template: `
    <section class="daily" aria-labelledby="daily-title">
      <div class="section-head">
        <p class="eyebrow">À ne pas manquer</p>
        <h2 id="daily-title">Offres du jour</h2>
      </div>
      <div class="daily-grid">
        @for (offer of offers().slice(0, 2); track offer.id; let index = $index) {
          <a class="daily-card" [class.daily-card--alt]="index === 1" [routerLink]="['/offers', offer.id]" [attr.aria-label]="'Voir l’offre ' + offer.title">
            <div class="daily-copy">
              <span class="discount-star">-{{ offer | discount }}%</span>
              <strong class="daily-title">{{ offer.title }}</strong>
              <span class="daily-meta">{{ offer.shopName }} · {{ offer.expiresAt | timeLeft }}</span>
              <span class="daily-price">
                <strong>{{ offer.discountedPrice | number: '1.0-2' }} <small>TND</small></strong>
                <del>{{ offer.originalPrice | number: '1.0-2' }} TND</del>
              </span>
              <span class="daily-cta">Voir l’offre <span aria-hidden="true">→</span></span>
            </div>
            @if (illustration(offer); as image) {
              <img class="daily-image" [src]="image.src" [alt]="image.alt" />
            }
          </a>
        } @empty {
          <div class="daily-empty">Aucune offre du jour disponible pour le moment.</div>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .section-head { margin-bottom: 1.25rem; }
    .section-head .eyebrow { margin-bottom: .35rem; }
    h2 { margin: 0; font-size: clamp(1.7rem, 3.4vw, 2.3rem); font-weight: 900; }
    .daily-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; }
    .daily-card {
      position: relative;
      min-height: 15rem;
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, .85fr);
      align-items: center;
      gap: 1rem;
      overflow: hidden;
      padding: 1.75rem;
      border: 1.5px solid var(--cocoa);
      border-radius: var(--radius-lg);
      background: var(--butter);
      color: var(--ink);
      text-decoration: none;
      animation: rise .6s cubic-bezier(.2,.9,.3,1.2) both;
      transition: transform .3s cubic-bezier(.2,.9,.3,1.4), box-shadow .3s;
    }
    .daily-card--alt { background: var(--brand-pale); animation-delay: .1s; }
    .daily-card:hover { transform: translate(-3px, -4px) rotate(-.5deg); box-shadow: var(--shadow-pop); }
    .daily-copy { position: relative; z-index: 1; display: grid; justify-items: start; gap: .55rem; }
    .discount-star { padding: .3rem .7rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius-full); background: var(--cream); color: var(--ink); font-size: .82rem; font-weight: 800; transform: rotate(-4deg); }
    .daily-card:hover .discount-star { animation: wiggle .5s ease-in-out 2; }
    .daily-title { font-family: var(--font-display); font-size: clamp(1.35rem, 2.4vw, 1.75rem); font-weight: 900; letter-spacing: -.02em; line-height: 1.15; }
    .daily-meta { color: var(--ink-soft); font-size: .86rem; }
    .daily-price { display: flex; align-items: baseline; gap: .6rem; margin-top: .25rem; }
    .daily-price strong { font-family: var(--font-display); font-size: 1.9rem; font-style: italic; font-weight: 700; }
    .daily-price small { font-size: .55em; font-weight: 700; }
    .daily-price del { color: var(--ink-soft); font-family: var(--font-display); font-size: .9rem; font-style: italic; }
    .daily-cta { margin-top: .4rem; color: var(--brand); font-size: .9rem; font-weight: 800; transition: letter-spacing .25s ease; }
    .daily-card:hover .daily-cta { letter-spacing: .03em; }
    .daily-image { width: 100%; height: 11rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius); object-fit: cover; box-shadow: var(--shadow-pop); transition: transform .35s cubic-bezier(.2,.9,.3,1.4); }
    .daily-card:hover .daily-image { transform: scale(1.04) rotate(2deg); }
    .daily-empty { grid-column: 1 / -1; min-height: 9rem; display: grid; place-items: center; border: 1px dashed var(--line-strong); border-radius: var(--radius); color: var(--muted); }
    @media (max-width: 820px) { .daily-grid { grid-template-columns: 1fr; } }
    @media (max-width: 480px) { .daily-card { padding: 1.25rem; min-height: 12rem; } .daily-image { height: 7rem; } }
  `,
})
export class DailyOffersComponent {
  /** Offres mises en avant (catalogue non filtré) ; seules les deux premières sont affichées. */
  readonly offers = input<Offer[]>([]);

  protected illustration(offer: Offer) {
    return offer.images[0]
      ? { src: offer.images[0].url, alt: offer.images[0].altText || offer.title }
      : offerIllustration(offer);
  }
}
