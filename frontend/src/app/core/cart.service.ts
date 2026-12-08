import { Injectable, computed, signal } from '@angular/core';
import type { FulfillmentMethod, Offer } from './models';

export interface CartLine {
  offer: Offer;
  quantity: number;
}

export type AddToCartResult =
  | 'added'
  | 'expired'
  | 'out-of-stock'
  | 'stock-limit'
  | 'seller-conflict'
  | 'fulfillment-conflict';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly lineState = signal<CartLine[]>([]);

  readonly lines = this.lineState.asReadonly();
  readonly count = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  readonly subtotal = computed(() =>
    this.lines().reduce((sum, line) => sum + line.offer.discountedPrice * line.quantity, 0),
  );
  readonly availableFulfillmentMethods = computed<FulfillmentMethod[]>(() => {
    const lines = this.lines();
    if (lines.length === 0) {
      return [];
    }
    return (['PICKUP', 'DELIVERY'] as const).filter((method) =>
      lines.every((line) => line.offer.fulfillmentMethods.includes(method)),
    );
  });

  isExpired(offer: Offer, now = Date.now()) {
    const time = new Date(offer.expiresAt).getTime();
    return Number.isNaN(time) || time <= now;
  }

  /** Empties the cart then adds the offer (used after a seller conflict). */
  clearAndAdd(offer: Offer): AddToCartResult {
    if (this.isExpired(offer)) {
      return 'expired';
    }
    if (offer.quantity < 1) {
      return 'out-of-stock';
    }
    if (!offer.fulfillmentMethods.some((method) => method === 'PICKUP' || method === 'DELIVERY')) {
      return 'fulfillment-conflict';
    }
    this.clear();
    return this.add(offer);
  }

  add(offer: Offer): AddToCartResult {
    if (this.isExpired(offer)) {
      return 'expired';
    }
    if (offer.quantity < 1) {
      return 'out-of-stock';
    }

    const lines = this.lineState();
    if (lines.some((line) => line.offer.sellerId !== offer.sellerId)) {
      return 'seller-conflict';
    }
    if (
      !(['PICKUP', 'DELIVERY'] as const).some((method) =>
        [...lines.map((line) => line.offer), offer].every((item) =>
          item.fulfillmentMethods.includes(method),
        ),
      )
    ) {
      return 'fulfillment-conflict';
    }

    const existing = lines.find((line) => line.offer.id === offer.id);
    if (existing && existing.quantity >= offer.quantity) {
      this.lineState.update((current) =>
        current.map((line) =>
          line.offer.id === offer.id
            ? { offer, quantity: Math.min(line.quantity, offer.quantity) }
            : line,
        ),
      );
      return 'stock-limit';
    }

    this.lineState.update((current) => {
      const line = current.find((item) => item.offer.id === offer.id);
      return line
        ? current.map((item) =>
            item.offer.id === offer.id
              ? { offer, quantity: Math.min(item.quantity + 1, offer.quantity) }
              : item,
          )
        : [...current, { offer, quantity: 1 }];
    });
    return 'added';
  }

  setQuantity(offerId: string, quantity: number) {
    const line = this.lineState().find((item) => item.offer.id === offerId);
    if (!line || !Number.isInteger(quantity) || quantity < 1 || quantity > line.offer.quantity) {
      return false;
    }
    this.lineState.update((current) =>
      current.map((item) => (item.offer.id === offerId ? { ...item, quantity } : item)),
    );
    return true;
  }

  remove(offerId: string) {
    this.lineState.update((current) => current.filter((line) => line.offer.id !== offerId));
  }

  clear() {
    this.lineState.set([]);
  }
}
