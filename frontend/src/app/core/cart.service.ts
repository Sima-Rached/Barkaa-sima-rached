import { Injectable, computed, signal } from '@angular/core';
import type { FulfillmentMethod, Offer } from './models';

export interface CartLine {
  offer: Offer;
  quantity: number;
}

/** Les articles d’un même commerçant : ils forment une commande à part au moment de payer. */
export interface CartGroup {
  sellerId: string;
  shopName: string;
  lines: CartLine[];
  subtotal: number;
  /** Modes de réception communs à toutes les offres de ce commerçant. */
  fulfillmentMethods: FulfillmentMethod[];
}

export type AddToCartResult =
  | 'added'
  | 'expired'
  | 'out-of-stock'
  | 'stock-limit'
  | 'fulfillment-conflict';

const METHODS = ['PICKUP', 'DELIVERY'] as const;

function commonMethods(offers: Offer[]): FulfillmentMethod[] {
  return METHODS.filter((method) => offers.every((offer) => offer.fulfillmentMethods.includes(method)));
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly lineState = signal<CartLine[]>([]);

  readonly lines = this.lineState.asReadonly();
  readonly count = computed(() => this.lines().reduce((sum, line) => sum + line.quantity, 0));
  readonly subtotal = computed(() =>
    this.lines().reduce((sum, line) => sum + line.offer.discountedPrice * line.quantity, 0),
  );
  /** Panier multi-commerçants : un groupe par commerçant, dans l’ordre d’ajout. */
  readonly groups = computed<CartGroup[]>(() => {
    const groups = new Map<string, CartGroup>();
    for (const line of this.lines()) {
      const group = groups.get(line.offer.sellerId) ?? {
        sellerId: line.offer.sellerId,
        shopName: line.offer.shopName,
        lines: [],
        subtotal: 0,
        fulfillmentMethods: [],
      };
      group.lines.push(line);
      group.subtotal += line.offer.discountedPrice * line.quantity;
      groups.set(line.offer.sellerId, group);
    }
    return [...groups.values()].map((group) => ({
      ...group,
      fulfillmentMethods: commonMethods(group.lines.map((line) => line.offer)),
    }));
  });

  isExpired(offer: Offer, now = Date.now()) {
    const time = new Date(offer.expiresAt).getTime();
    return Number.isNaN(time) || time <= now;
  }

  add(offer: Offer): AddToCartResult {
    if (this.isExpired(offer)) {
      return 'expired';
    }
    if (offer.quantity < 1) {
      return 'out-of-stock';
    }

    const lines = this.lineState();
    // Plusieurs commerçants sont permis ; chez un même commerçant, les offres
    // doivent partager au moins un mode de réception (une commande par commerçant).
    const sameSeller = lines.filter((line) => line.offer.sellerId === offer.sellerId).map((line) => line.offer);
    if (commonMethods([...sameSeller, offer]).length === 0) {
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
