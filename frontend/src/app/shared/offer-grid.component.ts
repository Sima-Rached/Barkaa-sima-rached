import { Component, input } from '@angular/core';
import type { Offer } from '../core/models';
import { LandingOfferCardComponent } from './landing-offer-card.component';

@Component({
  selector: 'app-offer-grid',
  imports: [LandingOfferCardComponent],
  template: `
    <div class="offer-grid">
      @for (offer of offers(); track offer.id) {
        <app-landing-offer-card [offer]="offer" />
      }
    </div>
  `,
  styles: `
    .offer-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: 1.25rem; }
    @media (max-width: 520px) { .offer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .75rem; } }
    @media (max-width: 380px) { .offer-grid { grid-template-columns: 1fr; } }
  `,
})
export class OfferGridComponent {
  readonly offers = input<Offer[]>([]);
}
