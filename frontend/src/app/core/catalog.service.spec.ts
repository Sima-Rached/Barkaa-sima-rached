import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { OfferPage } from './models';
import { CATALOG_USE_DEMO_DATA, CatalogService } from './catalog.service';

describe('CatalogService', () => {
  let service: CatalogService;
  let httpTesting: HttpTestingController;

  function setup(useDemoData: boolean) {
    TestBed.configureTestingModule({
      providers: [
        CatalogService,
        { provide: CATALOG_USE_DEMO_DATA, useValue: useDemoData },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(CatalogService);
    httpTesting = TestBed.inject(HttpTestingController);
  }

  afterEach(() => httpTesting.verify());

  it('serves demo data without HTTP when useDemoData is enabled', () => {
    setup(true);
    let page: OfferPage | undefined;
    service.getOffers({ categoryId: 'demo-cat-bakery' }).subscribe((p) => (page = p));
    expect(page?.items.length).toBe(2);
    let offerId = '';
    service.getOffer('demo-offer-01').subscribe((o) => (offerId = o.id));
    expect(offerId).toBe('demo-offer-01');
    let categories = 0;
    service.getCategories().subscribe((c) => (categories = c.length));
    expect(categories).toBe(8);
  });

  it('falls back to demo data on API error', () => {
    setup(false);
    let page: OfferPage | undefined;
    service.getOffers({}).subscribe((p) => (page = p));
    httpTesting.expectOne((req) => req.url === '/api/offers').flush('x', { status: 500, statusText: 'Error' });
    expect(page?.pagination.total).toBe(16);
  });

  it('falls back to demo data when the unfiltered API response is empty', () => {
    setup(false);
    let page: OfferPage | undefined;
    service.getOffers({ page: '1', limit: '5' }).subscribe((p) => (page = p));
    httpTesting
      .expectOne((req) => req.url === '/api/offers')
      .flush({ items: [], pagination: { page: 1, limit: 5, total: 0 } });
    expect(page?.items.length).toBe(5);
    expect(page?.pagination.total).toBe(16);
  });

  it('keeps an empty filtered API response empty', () => {
    setup(false);
    let page: OfferPage | undefined;
    service.getOffers({ search: 'zzz' }).subscribe((p) => (page = p));
    httpTesting
      .expectOne((req) => req.url === '/api/offers')
      .flush({ items: [], pagination: { page: 1, limit: 20, total: 0 } });
    expect(page?.items).toEqual([]);
  });

  it('loads a demo offer detail without HTTP even when API mode is on', () => {
    setup(false);
    let title = '';
    service.getOffer('demo-offer-03').subscribe((o) => (title = o.title));
    expect(title).toBe('Mystery Dessert Box');
  });

  it('maps database offer fields and applies query filters', () => {
    setup(false);
    let result: OfferPage | undefined;
    service.getOffers({ search: 'bread', city: 'Tunis', minDiscount: '50', openNow: 'true', ignored: '' }).subscribe((page) => {
      result = page;
    });

    const request = httpTesting.expectOne((req) => req.url === '/api/offers');
    expect(request.request.params.get('search')).toBe('bread');
    expect(request.request.params.get('city')).toBe('Tunis');
    expect(request.request.params.get('minDiscount')).toBe('50');
    expect(request.request.params.get('openNow')).toBe('true');
    expect(request.request.params.has('ignored')).toBeFalse();
    request.flush({
      items: [{
        id: 'offer-1',
        seller_id: 'seller-1',
        title: 'Bread box',
        description: null,
        original_price: '10.00',
        discounted_price: '6.00',
        quantity: 3,
        expires_at: '2027-01-01T00:00:00.000Z',
        category_name: 'Bakery',
        shop_name: 'Local shop',
        city: 'Tunis',
        latitude: '36.8',
        longitude: '10.1',
        fulfillment_methods: ['PICKUP'],
        images: [{ id: 'image-1', url: '/bread.jpg', alt_text: 'Bread' }],
      }],
      pagination: { page: 1, limit: 20, total: 1 },
    });

    expect(result?.items[0]).toEqual(jasmine.objectContaining({
      id: 'offer-1',
      sellerId: 'seller-1',
      originalPrice: 10,
      discountedPrice: 6,
      latitude: 36.8,
      longitude: 10.1,
      images: [{ id: 'image-1', url: '/bread.jpg', altText: 'Bread' }],
    }));
  });
});
