import { Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import type { Offer } from '../core/models';

interface Vendor {
  sellerId: string;
  name: string;
  logoUrl: string | null;
}

@Component({
  selector: 'app-vendor-carousel',
  template: `
    <section class="vendors" aria-labelledby="vendor-title">
      <h3 id="vendor-title" class="sr-only">Filtrer par commerce</h3>
      <div #track class="vendor-track" role="group" aria-label="Commerces présents dans les offres" (keydown)="onKeydown($event)">
        <button type="button" class="vendor-chip" [class.is-selected]="!selectedSellerId()" [attr.aria-pressed]="!selectedSellerId()" (click)="vendorSelected.emit('')">
          Tous les commerces
        </button>
        @for (vendor of vendors(); track vendor.sellerId) {
          <button
            type="button"
            class="vendor-chip vendor-logo"
            [class.is-selected]="vendor.sellerId === selectedSellerId()"
            [attr.aria-pressed]="vendor.sellerId === selectedSellerId()"
            [attr.aria-label]="'Commerce : ' + vendor.name"
            (click)="select(vendor)"
          >
            @if (vendor.logoUrl && !failedLogos().has(vendor.sellerId)) {
              <img [src]="vendor.logoUrl" alt="" (error)="markFailed(vendor.sellerId)" />
            } @else {
              <span class="initials" aria-hidden="true">{{ initials(vendor.name) }}</span>
            }
            <span>{{ vendor.name }}</span>
          </button>
        }
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .vendor-track { display: flex; gap: .5rem; overflow-x: auto; padding: .15rem .1rem .5rem; scrollbar-width: none; }
    .vendor-track::-webkit-scrollbar { display: none; }
    .vendor-chip {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
      gap: .5rem;
      min-height: 2.5rem;
      padding: .3rem .95rem;
      border: 1.5px solid var(--cocoa);
      border-radius: var(--radius-full);
      background: var(--surface);
      color: var(--ink-soft);
      font-size: .86rem;
      font-weight: 500;
      cursor: pointer;
      transition: transform .25s cubic-bezier(.2,.9,.3,1.4), box-shadow .25s, background .15s ease, color .15s ease;
    }
    .vendor-chip:has(.initials), .vendor-chip:has(img) { padding-left: .3rem; }
    .vendor-chip:hover { transform: translate(-1px, -2px); box-shadow: 2px 3px 0 var(--cocoa); }
    .vendor-chip.is-selected { background: var(--brand); color: var(--cream); }
    .initials, .vendor-chip img { width: 1.9rem; height: 1.9rem; display: grid; place-items: center; border-radius: 50%; border: 1px solid var(--cocoa); background: var(--butter); color: var(--ink); font-size: .7rem; font-weight: 700; object-fit: cover; }
    .vendor-chip.is-selected .initials { background: rgb(255 255 255 / 18%); color: #fff; }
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
  protected readonly failedLogos = signal(new Set<string>());

  protected markFailed(sellerId: string) {
    this.failedLogos.update((ids) => new Set(ids).add(sellerId));
  }

  private readonly track = viewChild<ElementRef<HTMLDivElement>>('track');

  protected initials(name: string) {
    return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join('').toLocaleUpperCase('fr');
  }

  protected select(vendor: Vendor) {
    this.vendorSelected.emit(vendor.sellerId === this.selectedSellerId() ? '' : vendor.sellerId);
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      this.focusSibling(event, event.key === 'ArrowRight' ? 1 : -1);
    }
  }

  protected scroll(direction: number) {
    this.track()?.nativeElement.scrollBy({ left: direction * 240, behavior: 'smooth' });
  }

  private focusSibling(event: KeyboardEvent, step: number) {
    const buttons = Array.from(this.track()?.nativeElement.querySelectorAll('button') ?? []);
    const index = buttons.indexOf(event.target as HTMLButtonElement);
    buttons[index + step]?.focus();
  }
}
