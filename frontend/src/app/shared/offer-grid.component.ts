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
})
export class OfferGridComponent {
  readonly offers = input<Offer[]>([]);
}
