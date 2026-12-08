import { Component, ElementRef, computed, input, output, viewChild } from '@angular/core';
import type { Offer } from '../core/models';

interface Vendor {
  sellerId: string;
  name: string;
}

@Component({
  selector: 'app-vendor-carousel',
  template: `
    <section class="vendor-section" aria-labelledby="vendor-title">
      <h2 class="section-chip" id="vendor-title">Par Vendeur</h2>
      <div class="vendor-layout">
        <div
          #track
          class="vendor-track"
          aria-label="Commerces présents dans les offres"
          style="scroll-snap-type: y proximity; overflow-y: auto; touch-action: pan-y;"
          (keydown)="onKeydown($event)"
        >
          @for (vendor of vendors(); track vendor.sellerId) {
            <button
              type="button"
              class="vendor-logo"
              style="scroll-snap-align: start;"
              [class.is-selected]="vendor.sellerId === selectedSellerId()"
              [attr.aria-pressed]="vendor.sellerId === selectedSellerId()"
              [attr.aria-label]="'Commerce : ' + vendor.name"
              (click)="select(vendor)"
            >
              <span aria-hidden="true">{{ initials(vendor.name) }}</span>
            </button>
          } @empty {
            <span class="vendor-empty">Les commerces s’afficheront avec les offres.</span>
          }
        </div>
        <div class="vendor-arrows">
          <button type="button" aria-label="Défiler les commerces vers le haut" (click)="scroll(-1)">⌃</button>
          <button type="button" aria-label="Défiler les commerces vers le bas" (click)="scroll(1)">⌄</button>
        </div>
      </div>
    </section>
  `,
})
export class VendorCarouselComponent {
  readonly offers = input<Offer[]>([]);
  readonly selectedSellerId = input('');
  readonly vendorSelected = output<string>();
  protected readonly vendors = computed<Vendor[]>(() => {
    const seen = new Map<string, Vendor>();
    for (const offer of this.offers()) {
      if (!seen.has(offer.sellerId)) {
        seen.set(offer.sellerId, { sellerId: offer.sellerId, name: offer.shopName });
      }
    }
    return [...seen.values()];
  });
  private readonly track = viewChild<ElementRef<HTMLDivElement>>('track');

  protected initials(name: string) {
    return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toLocaleUpperCase('fr');
  }

  protected select(vendor: Vendor) {
    this.vendorSelected.emit(vendor.sellerId === this.selectedSellerId() ? '' : vendor.sellerId);
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.focusSibling(event, event.key === 'ArrowDown' ? 1 : -1);
    }
  }

  protected scroll(direction: number) {
    this.track()?.nativeElement.scrollBy({ top: direction * 110, behavior: 'smooth' });
  }

  private focusSibling(event: KeyboardEvent, step: number) {
    const buttons = Array.from(this.track()?.nativeElement.querySelectorAll('button') ?? []);
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    buttons[index + step]?.focus();
  }
}
