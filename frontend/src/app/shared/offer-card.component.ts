import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Offer } from '../core/models';

@Component({
  selector: 'app-offer-card',
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <article class="offer-card">
      <a class="offer-card__visual" [routerLink]="['/offers', offer().id]" [attr.aria-label]="'Voir ' + offer().title">
        <span class="offer-card__category">{{ offer().categoryName }}</span>
        <span class="offer-card__emoji" aria-hidden="true">{{ emoji }}</span>
        <span class="offer-card__discount">−{{ discount }}%</span>
      </a>
      <div class="offer-card__body">
        <div class="offer-card__title-row">
          <h3><a [routerLink]="['/offers', offer().id]">{{ offer().title }}</a></h3>
          @if (offer().quantity <= 3) {
            <span class="offer-card__stock">Plus que {{ offer().quantity }}</span>
          }
        </div>
        <p class="offer-card__seller">{{ offer().shopName }} @if (offer().city) { <span>· {{ offer().city }}</span> }</p>
        <div class="offer-card__bottom">
          <p class="offer-card__price">
            <strong>{{ offer().discountedPrice | number: '1.2-2' }} <small>TND</small></strong>
            <del>{{ offer().originalPrice | number: '1.2-2' }} TND</del>
          </p>
          <span class="offer-card__expiry">Jusqu’au {{ offer().expiresAt | date: 'd MMM' }}</span>
        </div>
      </div>
    </article>
  `,
  styles: `
    :host { display: block; }
    .offer-card { overflow: hidden; border: 1px solid var(--line); border-radius: 1rem; background: var(--surface); transition: transform .18s ease, box-shadow .18s ease; }
    .offer-card:hover { transform: translateY(-3px); box-shadow: var(--shadow); }
    .offer-card__visual { position: relative; display: grid; min-height: 12.5rem; place-items: center; overflow: hidden; background: linear-gradient(135deg, #f4eddd, #e6eddf); text-decoration: none; }
    .offer-card:nth-child(3n + 2) .offer-card__visual { background: linear-gradient(135deg, #f1e8df, #f7e6d0); }
    .offer-card:nth-child(3n) .offer-card__visual { background: linear-gradient(135deg, #e9eee2, #dce8d8); }
    .offer-card__category, .offer-card__discount { position: absolute; z-index: 1; top: .8rem; padding: .38rem .6rem; border-radius: 999px; font-size: .72rem; font-weight: 750; }
    .offer-card__category { left: .8rem; background: rgb(255 255 255 / 85%); color: var(--ink-soft); }
    .offer-card__discount { right: .8rem; background: var(--green); color: white; }
    .offer-card__emoji { filter: drop-shadow(0 .7rem .8rem rgb(34 51 35 / 15%)); font-size: 5.7rem; transition: transform .2s ease; }
    .offer-card:hover .offer-card__emoji { transform: scale(1.08) rotate(-4deg); }
    .offer-card__body { padding: 1rem 1rem .95rem; }
    .offer-card__title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: .5rem; }
    .offer-card h3 { margin: 0; font-size: 1rem; line-height: 1.35; }
    .offer-card h3 a { color: var(--ink); text-decoration: none; }
    .offer-card h3 a:hover { color: var(--green-dark); }
    .offer-card__stock { flex: 0 0 auto; color: #a2541d; font-size: .7rem; font-weight: 700; }
    .offer-card__seller { margin: .45rem 0 1rem; color: var(--muted); font-size: .82rem; }
    .offer-card__bottom { display: flex; align-items: flex-end; justify-content: space-between; gap: .5rem; }
    .offer-card__price { display: flex; align-items: baseline; gap: .5rem; margin: 0; }
    .offer-card__price strong { color: var(--green-dark); font-size: 1.2rem; }
    .offer-card__price strong small { font-size: .72rem; }
    .offer-card__price del { color: #929b93; font-size: .77rem; }
    .offer-card__expiry { color: var(--muted); font-size: .72rem; white-space: nowrap; }
  `,
})
export class OfferCardComponent {
  readonly offer = input.required<Offer>();

  get discount() {
    const { originalPrice, discountedPrice } = this.offer();
    return originalPrice > 0
      ? Math.round((1 - discountedPrice / originalPrice) * 100)
      : 0;
  }

  get emoji() {
    const text = `${this.offer().categoryName} ${this.offer().title}`.toLowerCase();
    if (text.includes('fruit') || text.includes('orange') || text.includes('agrume')) return '🍊';
    if (text.includes('pain') || text.includes('boulanger') || text.includes('bakery')) return '🥖';
    if (text.includes('légume') || text.includes('legume') || text.includes('salade')) return '🥬';
    if (text.includes('lait') || text.includes('fromage') || text.includes('yaourt')) return '🧀';
    if (text.includes('fleur')) return '💐';
    return '🧺';
  }
}
