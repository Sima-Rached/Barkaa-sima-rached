import type { Category, Offer, OfferPage } from './models';

// DONNÉES FICTIVES : vendeurs, offres et prix inventés pour la démonstration.

export interface DemoCategory extends Category {
  imageUrl: string;
}

export interface DemoSeller {
  id: string;
  shopName: string;
  city: string;
  region: string;
  latitude: number;
  longitude: number;
  openingHours: string;
}

export interface DemoOfferFilters {
  search?: string;
  city?: string;
  categoryId?: string;
  region?: string;
  maxPrice?: string | number;
  minDiscount?: string | number;
  sellerId?: string;
  availableToday?: string | boolean;
  latitude?: string | number;
  longitude?: string | number;
  radiusKm?: string | number;
  page?: string | number;
  limit?: string | number;
}

export const DEMO_ID_PREFIX = 'demo-';

// Point de reference (centre de Tunis) pour distanceKm.
const REFERENCE_POINT = { latitude: 36.8, longitude: 10.18 };

export const DEMO_CATEGORIES: DemoCategory[] = [
  { id: 'demo-cat-bakery', name: 'Boulangerie', slug: 'boulangerie', imageUrl: '/images/landing/category-bakery.png' },
  { id: 'demo-cat-desserts', name: 'Pâtisserie', slug: 'patisserie', imageUrl: '/images/landing/category-desserts.png' },
  { id: 'demo-cat-vegetables', name: 'Fruits et légumes', slug: 'fruits-legumes', imageUrl: '/images/landing/category-vegetables.png' },
  { id: 'demo-cat-meat', name: 'Boucherie', slug: 'boucherie', imageUrl: '/images/landing/category-meat.png' },
  { id: 'demo-cat-seafood', name: 'Poissonnerie', slug: 'poissonnerie', imageUrl: '/images/landing/offer-seafood.png' },
  { id: 'demo-cat-drinks', name: 'Boissons', slug: 'boissons', imageUrl: '/images/landing/category-drinks.png' },
  { id: 'demo-cat-meals', name: 'Plats préparés', slug: 'plats-prepares', imageUrl: '/images/landing/offer-bag.png' },
  { id: 'demo-cat-grocery', name: 'Épicerie', slug: 'epicerie', imageUrl: '/images/landing/market-bag.webp' },
];

export const DEMO_SELLERS: DemoSeller[] = [
  { id: 'demo-seller-1', shopName: 'Le Four des Nuages', city: 'Tunis', region: 'Tunis', latitude: 36.8, longitude: 10.17, openingHours: '07:00-20:00' },
  { id: 'demo-seller-2', shopName: 'La Sucrerie Imaginaire', city: 'La Marsa', region: 'Tunis', latitude: 36.88, longitude: 10.32, openingHours: '08:00-21:00' },
  { id: 'demo-seller-3', shopName: 'Le Potager Papillon', city: 'Ariana', region: 'Ariana', latitude: 36.87, longitude: 10.19, openingHours: '07:30-19:30' },
  { id: 'demo-seller-4', shopName: 'Le Comptoir Grenat', city: 'Carthage', region: 'Tunis', latitude: 36.85, longitude: 10.33, openingHours: '08:00-19:00' },
  { id: 'demo-seller-5', shopName: 'L’Écume Fantaisie', city: 'Radès', region: 'Ben Arous', latitude: 36.77, longitude: 10.27, openingHours: '06:30-18:00' },
  { id: 'demo-seller-6', shopName: 'Le Verre Soleil', city: 'Ben Arous', region: 'Ben Arous', latitude: 36.75, longitude: 10.23, openingHours: '08:00-22:00' },
  { id: 'demo-seller-7', shopName: 'La Marmite Dorée', city: 'Manouba', region: 'Manouba', latitude: 36.81, longitude: 10.1, openingHours: '10:00-21:00' },
  { id: 'demo-seller-8', shopName: 'Le Petit Panier Vert', city: 'Le Bardo', region: 'Tunis', latitude: 36.81, longitude: 10.14, openingHours: '08:00-21:30' },
];

interface DemoOfferSeed {
  n: number;
  sellerId: string;
  categoryId: string;
  kind: 'box' | 'article';
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  quantity: number;
  /** Heure locale de fin de validite aujourd'hui (HH:mm). */
  until: string;
  itemMin: number;
  itemMax: number;
  possibleItems: string[];
  allergens: string[];
  image: string;
  methods: string[];
}

const BOTH = ['PICKUP', 'DELIVERY'];
const PICKUP = ['PICKUP'];

// Remises : 60, 30, 40, 35 (prix exemples), 70, puis 40-60. Toutes entre 30 et 70.
const SEEDS: DemoOfferSeed[] = [
  { n: 1, sellerId: 'demo-seller-1', categoryId: 'demo-cat-bakery', kind: 'box', title: 'Panier surprise boulangerie', description: 'Assortiment de pains et viennoiseries du jour.', originalPrice: 25, discountedPrice: 10, quantity: 6, until: '19:30', itemMin: 4, itemMax: 6, possibleItems: ['Baguette', 'Croissant', 'Pain au chocolat', 'Pain complet', 'Fricassé'], allergens: ['gluten', 'lait', 'oeufs'], image: '/images/offers/bread-basket.jpg', methods: BOTH },
  { n: 2, sellerId: 'demo-seller-1', categoryId: 'demo-cat-bakery', kind: 'article', title: 'Baguettes tradition x3', description: 'Trois baguettes tradition cuites ce matin.', originalPrice: 4, discountedPrice: 2.4, quantity: 12, until: '19:00', itemMin: 1, itemMax: 1, possibleItems: ['Baguette tradition x3'], allergens: ['gluten'], image: '/images/offers/baguettes.jpg', methods: PICKUP },
  { n: 3, sellerId: 'demo-seller-2', categoryId: 'demo-cat-desserts', kind: 'box', title: 'Mystery Dessert Box', description: 'Sélection de pâtisseries du jour.', originalPrice: 20, discountedPrice: 14, quantity: 5, until: '20:30', itemMin: 5, itemMax: 8, possibleItems: ['Baklawa', 'Makroud', 'Zlabia', 'Kaak warka', 'Mille-feuille'], allergens: ['gluten', 'fruits à coque', 'lait', 'oeufs'], image: '/images/offers/tunisian-pastries.jpg', methods: BOTH },
  { n: 4, sellerId: 'demo-seller-2', categoryId: 'demo-cat-desserts', kind: 'article', title: 'Gâteau aux fraises (6 parts)', description: 'Gâteau frais à consommer rapidement.', originalPrice: 12, discountedPrice: 6, quantity: 4, until: '20:00', itemMin: 1, itemMax: 1, possibleItems: ['Gâteau aux fraises'], allergens: ['gluten', 'lait', 'oeufs'], image: '/images/offers/strawberry-cake.jpg', methods: PICKUP },
  { n: 5, sellerId: 'demo-seller-3', categoryId: 'demo-cat-vegetables', kind: 'box', title: 'Vegetable Mix', description: 'Légumes et fruits de saison, calibre irrégulier.', originalPrice: 25, discountedPrice: 10, quantity: 8, until: '18:30', itemMin: 6, itemMax: 10, possibleItems: ['Tomates', 'Courgettes', 'Poivrons', 'Oranges', 'Fraises', 'Pommes de terre'], allergens: [], image: '/images/offers/vegetables.jpg', methods: BOTH },
  { n: 6, sellerId: 'demo-seller-3', categoryId: 'demo-cat-vegetables', kind: 'article', title: 'Barquette de fraises 1 kg', description: 'Fraises mûres à point, à consommer sous 48 h.', originalPrice: 8, discountedPrice: 4, quantity: 10, until: '18:30', itemMin: 1, itemMax: 1, possibleItems: ['Fraises 1 kg'], allergens: [], image: '/images/demo-strawberries.jpg', methods: PICKUP },
  { n: 7, sellerId: 'demo-seller-4', categoryId: 'demo-cat-meat', kind: 'box', title: 'Box boucherie famille', description: 'Viandes fraîches proches de la date limite.', originalPrice: 30, discountedPrice: 9, quantity: 3, until: '18:00', itemMin: 3, itemMax: 5, possibleItems: ['Escalopes de poulet', 'Viande hachée', 'Merguez', 'Cubes d\'agneau'], allergens: [], image: '/images/offers/meat.jpg', methods: PICKUP },
  { n: 8, sellerId: 'demo-seller-4', categoryId: 'demo-cat-meat', kind: 'article', title: 'Merguez maison 500 g', description: 'Merguez épicées préparées ce matin.', originalPrice: 18, discountedPrice: 10.8, quantity: 7, until: '18:00', itemMin: 1, itemMax: 1, possibleItems: ['Merguez 500 g'], allergens: ['sulfites'], image: '/images/offers/merguez.jpg', methods: PICKUP },
  { n: 9, sellerId: 'demo-seller-5', categoryId: 'demo-cat-seafood', kind: 'box', title: 'Panier poissonnerie du jour', description: 'Poissons et fruits de mer de la pêche du jour.', originalPrice: 10, discountedPrice: 6, quantity: 5, until: '17:30', itemMin: 2, itemMax: 4, possibleItems: ['Sardines', 'Crevettes', 'Calamars', 'Daurade'], allergens: ['poisson', 'crustacés', 'mollusques'], image: '/images/offers/seafood.jpg', methods: PICKUP },
  { n: 10, sellerId: 'demo-seller-5', categoryId: 'demo-cat-seafood', kind: 'article', title: 'Daurade royale (800 g)', description: 'Daurade entière vidée, prête à cuire.', originalPrice: 22, discountedPrice: 11, quantity: 4, until: '17:30', itemMin: 1, itemMax: 1, possibleItems: ['Daurade royale'], allergens: ['poisson'], image: '/images/offers/sea-bream.jpg', methods: PICKUP },
  { n: 11, sellerId: 'demo-seller-6', categoryId: 'demo-cat-drinks', kind: 'box', title: 'Box jus frais x4', description: 'Quatre jus pressés du jour.', originalPrice: 15, discountedPrice: 9, quantity: 9, until: '21:00', itemMin: 4, itemMax: 4, possibleItems: ['Jus d\'orange', 'Jus de fraise', 'Citronnade', 'Jus de grenade'], allergens: [], image: '/images/offers/juices.jpg', methods: BOTH },
  { n: 12, sellerId: 'demo-seller-6', categoryId: 'demo-cat-drinks', kind: 'article', title: 'Jus d’orange frais', description: 'Jus pressé aujourd’hui.', originalPrice: 10, discountedPrice: 6.5, quantity: 14, until: '21:00', itemMin: 1, itemMax: 1, possibleItems: ['Jus d’orange'], allergens: [], image: '/images/offers/orange-juice.jpg', methods: PICKUP },
  { n: 13, sellerId: 'demo-seller-7', categoryId: 'demo-cat-meals', kind: 'box', title: 'Box repas du traiteur', description: 'Plats cuisinés de fin de service.', originalPrice: 28, discountedPrice: 14, quantity: 6, until: '21:00', itemMin: 2, itemMax: 4, possibleItems: ['Couscous', 'Ojja', 'Salade méchouia', 'Brik'], allergens: ['gluten', 'oeufs', 'poisson', 'céleri'], image: '/images/offers/couscous.jpg', methods: BOTH },
  { n: 14, sellerId: 'demo-seller-7', categoryId: 'demo-cat-meals', kind: 'article', title: 'Pizza quatre saisons', description: 'Pizza individuelle prête à réchauffer.', originalPrice: 25, discountedPrice: 15, quantity: 8, until: '20:30', itemMin: 1, itemMax: 1, possibleItems: ['Pizza quatre saisons'], allergens: ['gluten', 'lait', 'oeufs'], image: '/images/offers/pizza.jpg', methods: BOTH },
  { n: 15, sellerId: 'demo-seller-8', categoryId: 'demo-cat-grocery', kind: 'box', title: 'Panier épicerie anti-gaspi', description: 'Produits secs et conserves, dates courtes.', originalPrice: 20, discountedPrice: 8, quantity: 10, until: '21:00', itemMin: 5, itemMax: 8, possibleItems: ['Pâtes', 'Riz', 'Harissa', 'Huile d\'olive', 'Thon en boîte', 'Biscuits'], allergens: ['gluten', 'poisson', 'sésame'], image: '/images/offers/grocery.jpg', methods: BOTH },
  { n: 16, sellerId: 'demo-seller-8', categoryId: 'demo-cat-grocery', kind: 'article', title: 'Huile d\'olive 1 L', description: 'Huile d\'olive vierge extra, emballage abîmé.', originalPrice: 9, discountedPrice: 5.4, quantity: 12, until: '21:00', itemMin: 1, itemMax: 1, possibleItems: ['Huile d\'olive 1 L'], allergens: [], image: '/images/offers/olive-oil.jpg', methods: PICKUP },
];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function toLocalDateString(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function distanceKm(latitude: number, longitude: number, from = REFERENCE_POINT): number {
  const rad = Math.PI / 180;
  const dLat = (latitude - from.latitude) * rad;
  const dLon = (longitude - from.longitude) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(from.latitude * rad) * Math.cos(latitude * rad) * Math.sin(dLon / 2) ** 2;
  return round(6371 * 2 * Math.asin(Math.sqrt(a)), 1);
}

export function isDemoId(id: string): boolean {
  return id.startsWith(DEMO_ID_PREFIX);
}

/** Construit les offres de demo avec des dates relatives a `now` (aujourd'hui). */
export function createDemoOffers(now: Date = new Date()): Offer[] {
  const today = toLocalDateString(now);
  return SEEDS.map((seed) => {
    const seller = DEMO_SELLERS.find((s) => s.id === seed.sellerId)!;
    const category = DEMO_CATEGORIES.find((c) => c.id === seed.categoryId)!;
    const [hours, minutes] = seed.until.split(':').map(Number);
    const expires = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0, 0);
    const id = `demo-offer-${pad(seed.n)}`;
    return {
      id,
      sellerId: seller.id,
      title: seed.title,
      description: `${seed.description} Retrait ${seller.openingHours} (jusqu'à ${seed.until}).`,
      originalPrice: seed.originalPrice,
      discountedPrice: seed.discountedPrice,
      quantity: seed.quantity,
      expiresAt: expires.toISOString(),
      categoryName: category.name,
      shopName: seller.shopName,
      sellerLogoUrl: `/images/vendors/vendor-${seller.id.replace(DEMO_ID_PREFIX + 'seller-', '')}.svg`,
      city: seller.city,
      latitude: seller.latitude,
      longitude: seller.longitude,
      fulfillmentMethods: [...seed.methods],
      images: [{ id: `${id}-image-1`, url: seed.image, altText: seed.title }],
      categoryId: category.id,
      kind: seed.kind,
      itemMin: seed.itemMin,
      itemMax: seed.itemMax,
      possibleItems: [...seed.possibleItems],
      allergens: [...seed.allergens],
      region: seller.region,
      distanceKm: distanceKm(seller.latitude, seller.longitude),
      validityDate: today,
    } satisfies Offer;
  });
}

export function getDemoOffer(id: string, now: Date = new Date()): Offer | undefined {
  return createDemoOffers(now).find((offer) => offer.id === id);
}

export function discountPercent(offer: Pick<Offer, 'originalPrice' | 'discountedPrice'>): number {
  if (offer.originalPrice <= 0) return 0;
  return Math.round((1 - offer.discountedPrice / offer.originalPrice) * 100);
}

function normalize(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function toNumber(value: string | number | undefined): number | undefined {
  if (value === undefined || value === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Filtre + pagine. Un resultat filtre vide reste vide (total 0). */
export function filterDemoOffers(filters: DemoOfferFilters = {}, now: Date = new Date()): OfferPage {
  const search = normalize(filters.search);
  const city = normalize(filters.city);
  const region = normalize(filters.region);
  const maxPrice = toNumber(filters.maxPrice);
  const minDiscount = toNumber(filters.minDiscount);
  const availableToday = filters.availableToday === true || filters.availableToday === 'true';
  const today = toLocalDateString(now);
  const userLatitude = toNumber(filters.latitude);
  const userLongitude = toNumber(filters.longitude);
  const here = userLatitude !== undefined && userLongitude !== undefined
    ? { latitude: userLatitude, longitude: userLongitude }
    : null;
  const radiusKm = toNumber(filters.radiusKm) ?? 5;

  const offers = createDemoOffers(now).map((offer) =>
    here && offer.latitude !== null && offer.longitude !== null
      ? { ...offer, distanceKm: distanceKm(offer.latitude, offer.longitude, here) }
      : offer,
  );
  const matches = offers.filter((offer) => {
    if (here && !(typeof offer.distanceKm === 'number' && offer.distanceKm <= radiusKm)) return false;
    if (search) {
      const haystack = normalize(
        [offer.title, offer.description, offer.shopName, offer.categoryName, offer.city, ...(offer.possibleItems ?? [])].join(' '),
      );
      if (!haystack.includes(search)) return false;
    }
    if (city && normalize(offer.city) !== city) return false;
    if (region && region !== 'grand-tunis' && normalize(offer.region) !== region) return false;
    if (filters.categoryId && offer.categoryId !== filters.categoryId) return false;
    if (filters.sellerId && offer.sellerId !== filters.sellerId) return false;
    if (maxPrice !== undefined && offer.discountedPrice > maxPrice) return false;
    if (minDiscount !== undefined && discountPercent(offer) < minDiscount) return false;
    if (availableToday && !(offer.validityDate === today && offer.quantity > 0 && new Date(offer.expiresAt).getTime() > now.getTime())) return false;
    return true;
  });
  if (here) matches.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));

  const limit = Math.max(1, Math.floor(toNumber(filters.limit) ?? 20));
  const page = Math.max(1, Math.floor(toNumber(filters.page) ?? 1));
  const start = (page - 1) * limit;
  return {
    items: matches.slice(start, start + limit),
    pagination: { page, limit, total: matches.length },
  };
}
