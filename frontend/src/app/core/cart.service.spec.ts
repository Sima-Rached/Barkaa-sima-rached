import { CartService } from './cart.service';
import type { Offer } from './models';

function offer(
  id: string,
  sellerId: string,
  quantity: number,
  discountedPrice: number,
  fulfillmentMethods: Offer['fulfillmentMethods'] = ['PICKUP', 'DELIVERY'],
): Offer {
  return {
    id,
    sellerId,
    title: `Offer ${id}`,
    description: null,
    originalPrice: discountedPrice * 2,
    discountedPrice,
    quantity,
    expiresAt: '2099-01-01T00:00:00.000Z',
    categoryName: 'Bakery',
    shopName: 'Local shop',
    city: 'Tunis',
    latitude: null,
    longitude: null,
    fulfillmentMethods,
    images: [],
  };
}

describe('CartService', () => {
  it('updates cart count and subtotal with signal state', () => {
    const cart = new CartService();
    const item = offer('offer-1', 'seller-1', 4, 5);

    expect(cart.add(item)).toBe('added');
    expect(cart.add(item)).toBe('added');
    expect(cart.count()).toBe(2);
    expect(cart.subtotal()).toBe(10);
  });

  it('prevents mixed sellers and quantities above stock', () => {
    const cart = new CartService();
    const item = offer('offer-1', 'seller-1', 1, 5);

    expect(cart.add(item)).toBe('added');
    expect(cart.add(item)).toBe('stock-limit');
    expect(cart.add(offer('offer-2', 'seller-2', 3, 7))).toBe('seller-conflict');
    expect(cart.count()).toBe(1);
    expect(cart.setQuantity(item.id, 2)).toBeFalse();
  });

  it('rejects expired offers', () => {
    const cart = new CartService();
    const expired = { ...offer('offer-1', 'seller-1', 2, 5), expiresAt: '2020-01-01T00:00:00.000Z' };

    expect(cart.add(expired)).toBe('expired');
    expect(cart.clearAndAdd(expired)).toBe('expired');
    expect(cart.count()).toBe(0);
  });

  it('clears the cart then adds an offer from another seller', () => {
    const cart = new CartService();
    cart.add(offer('offer-1', 'seller-1', 2, 5));

    expect(cart.clearAndAdd(offer('offer-2', 'seller-2', 2, 7))).toBe('added');
    expect(cart.lines().map((line) => line.offer.id)).toEqual(['offer-2']);
  });

  it('keeps the cart if clearAndAdd target is expired', () => {
    const cart = new CartService();
    cart.add(offer('offer-1', 'seller-1', 2, 5));
    const expired = { ...offer('offer-2', 'seller-2', 2, 7), expiresAt: '2020-01-01T00:00:00.000Z' };

    expect(cart.clearAndAdd(expired)).toBe('expired');
    expect(cart.count()).toBe(1);
  });

  it('prevents mixing offers with incompatible fulfillment methods', () => {
    const cart = new CartService();

    expect(cart.add(offer('offer-1', 'seller-1', 2, 5, ['PICKUP']))).toBe('added');
    expect(cart.add(offer('offer-2', 'seller-1', 2, 7, ['DELIVERY']))).toBe(
      'fulfillment-conflict',
    );
    expect(cart.availableFulfillmentMethods()).toEqual(['PICKUP']);
  });
});
