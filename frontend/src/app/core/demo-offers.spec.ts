import {
  DEMO_CATEGORIES,
  DEMO_SELLERS,
  createDemoOffers,
  discountPercent,
  filterDemoOffers,
  toLocalDateString,
} from './demo-offers';

describe('demo offers', () => {
  const now = new Date(2026, 5, 15, 10, 0);
  const offers = createDemoOffers(now);

  it('has 8 sellers, 16 offers, at least 5 boxes and 5 articles, 2 per category', () => {
    expect(DEMO_SELLERS.length).toBe(8);
    expect(offers.length).toBe(16);
    expect(offers.filter((o) => o.kind === 'box').length).toBeGreaterThanOrEqual(5);
    expect(offers.filter((o) => o.kind === 'article').length).toBeGreaterThanOrEqual(5);
    for (const category of DEMO_CATEGORIES) {
      expect(offers.filter((o) => o.categoryId === category.id).length).toBe(2);
    }
  });

  it('uses today dates, 2-decimal coordinates and discounts between 30 and 70', () => {
    for (const offer of offers) {
      expect(offer.validityDate).toBe(toLocalDateString(now));
      expect(toLocalDateString(new Date(offer.expiresAt))).toBe(toLocalDateString(now));
      expect(offer.latitude).toBe(Number(offer.latitude!.toFixed(2)));
      expect(offer.longitude).toBe(Number(offer.longitude!.toFixed(2)));
      expect(discountPercent(offer)).toBeGreaterThanOrEqual(30);
      expect(discountPercent(offer)).toBeLessThanOrEqual(70);
      expect(offer.quantity).toBeGreaterThan(0);
    }
    expect(offers.some((o) => discountPercent(o) === 70)).toBeTrue();
  });

  it('contains the exact example prices', () => {
    const pairs = offers.map((o) => `${o.originalPrice}/${o.discountedPrice}`);
    for (const pair of ['25/10', '20/14', '25/15', '10/6.5']) {
      expect(pairs).toContain(pair);
    }
  });

  it('filters by every supported criterion', () => {
    expect(filterDemoOffers({ search: 'patisseries' }, now).pagination.total).toBe(1);
    expect(filterDemoOffers({ city: 'la marsa' }, now).pagination.total).toBe(2);
    expect(filterDemoOffers({ region: 'Ben Arous' }, now).pagination.total).toBe(4);
    expect(filterDemoOffers({ sellerId: 'demo-seller-1' }, now).pagination.total).toBe(2);
    expect(filterDemoOffers({ maxPrice: '5' }, now).items.every((o) => o.discountedPrice <= 5)).toBeTrue();
    expect(filterDemoOffers({ minDiscount: '70' }, now).pagination.total).toBe(1);
    expect(filterDemoOffers({ availableToday: 'true' }, now).pagination.total).toBe(16);
  });

  it('keeps zero filtered results empty and paginates', () => {
    const none = filterDemoOffers({ search: 'introuvable' }, now);
    expect(none.items).toEqual([]);
    expect(none.pagination.total).toBe(0);
    const page = filterDemoOffers({ page: '2', limit: '10' }, now);
    expect(page.items.length).toBe(6);
    expect(page.pagination).toEqual({ page: 2, limit: 10, total: 16 });
  });

  it('keeps only shops within 5 km of the user, nearest first', () => {
    const now = new Date(2026, 11, 10, 9, 0);
    // Centre de Tunis : Le Four des Nuages (≈ 1 km) et Le Petit Panier Vert (≈ 4 km) sont proches.
    const page = filterDemoOffers({ latitude: '36.8', longitude: '10.18', radiusKm: '5', limit: '50' }, now);
    expect(page.items.length).toBeGreaterThan(0);
    expect(page.items.every((offer) => (offer.distanceKm ?? 99) <= 5)).toBeTrue();
    const distances = page.items.map((offer) => offer.distanceKm ?? 0);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(page.items.some((offer) => offer.city === 'La Marsa')).toBeFalse();
  });
});
