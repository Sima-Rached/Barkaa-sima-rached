import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Offer } from '../core/models';
import { offerIllustration } from '../core/offer-illustration';
import { RevealDirective } from './reveal.directive';

@Component({
  selector: 'app-daily-offers',
  imports: [DecimalPipe, RouterLink, RevealDirective],
  template: `
    <section class="daily-section" aria-labelledby="daily-title">
      <div class="section-head" appReveal>
        <h2 class="section-chip" id="daily-title">Offres Du Jour</h2>
      </div>
      <div class="daily-grid">
        @for (offer of offers().slice(0, 2); track offer.id) {
          <a class="daily-card" appReveal [routerLink]="['/offers', offer.id]" [attr.aria-label]="'Voir l’offre ' + offer.title">
            <span class="discount-star">{{ discount(offer) }}<small>%</small><span class="sr-only"> de réduction</span></span>
            <span class="daily-copy">
              <strong class="daily-title">{{ offer.title }}</strong>
              <span class="daily-meta">{{ meta(offer) }}</span>
            </span>
            <span class="daily-price">
              <del>{{ offer.originalPrice | number: '1.0-2' }} <small>TND</small></del>
              <strong>{{ offer.discountedPrice | number: '1.0-2' }} <small>TND</small></strong>
            </span>
            @if (illustration(offer); as image) {
              <img class="daily-image" [src]="image.src" [alt]="image.alt" />
            } @else {
              <span class="daily-image-placeholder">Image indisponible</span>
            }
            <span class="daily-cta" aria-hidden="true">Voir l’offre <span>→</span></span>
          </a>
        } @empty {
          <div class="daily-empty" appReveal>Aucune offre du jour disponible.</div>
        }
      </div>
    </section>
  `,
})
export class DailyOffersComponent {
  /** Stable featured offers (unfiltered); only the first two are displayed. */
  readonly offers = input<Offer[]>([]);

  protected discount(offer: Offer) {
    return offer.originalPrice > 0
      ? Math.round((1 - offer.discountedPrice / offer.originalPrice) * 100)
      : 0;
  }

  protected meta(offer: Offer) {
    const parts: string[] = [];
    if (offer.kind === 'box' && offer.itemMin != null && offer.itemMax != null) {
      parts.push(offer.itemMin === offer.itemMax ? `${offer.itemMin} articles` : `${offer.itemMin}-${offer.itemMax} articles`);
    }
    const until = new Date(offer.expiresAt);
    if (!Number.isNaN(until.getTime())) {
      parts.push(`disponible jusqu’à ${until.toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' })}`);
    }
    return parts.join(' · ');
  }

  protected illustration(offer: Offer) {
    return offer.images[0]
      ? { src: offer.images[0].url, alt: offer.images[0].altText || offer.title }
      : offerIllustration(offer);
  }
}
