import { Component, ElementRef, computed, input, output, viewChild } from '@angular/core';
import type { Offer } from '../core/models';

interface Vendor {
  sellerId: string;
  name: string;
  logoUrl: string | null;
}

@Component({
  selector: 'app-vendor-carousel',
  template: `
    <section class="vendor-section" aria-labelledby="vendor-title">
      <h2 class="section-chip" id="vendor-title">Par Vendeur</h2>
      <div class="vendor-layout">
        <div class="vendor-arrows">
          <button type="button" aria-label="Défiler les commerces vers le haut" (click)="scroll(-1)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg>
          </button>
          <button type="button" aria-label="Défiler les commerces vers le bas" (click)="scroll(1)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
          </button>
        </div>
        <div
          #track
          class="vendor-track"
          role="group"
          aria-label="Commerces présents dans les offres"
          (keydown)="onKeydown($event)"
        >
          @for (vendor of vendors(); track vendor.sellerId) {
            <button
              type="button"
              class="vendor-logo"
              [class.is-selected]="vendor.sellerId === selectedSellerId()"
              [attr.aria-pressed]="vendor.sellerId === selectedSellerId()"
              [attr.aria-label]="'Commerce : ' + vendor.name"
              [attr.title]="vendor.name"
              (click)="select(vendor)"
            >
              @if (vendor.logoUrl) {
                <img [src]="vendor.logoUrl" alt="" />
              } @else {
                <span aria-hidden="true">{{ initials(vendor.name) }}</span>
              }
            </button>
          } @empty {
            <span class="vendor-empty">Les commerces s’afficheront avec les offres.</span>
          }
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
        seen.set(offer.sellerId, { sellerId: offer.sellerId, name: offer.shopName, logoUrl: offer.sellerLogoUrl ?? null });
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
