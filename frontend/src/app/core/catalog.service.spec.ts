import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { OfferPage } from './models';
import { CatalogService } from './catalog.service';

describe('CatalogService', () => {
  let service: CatalogService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CatalogService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CatalogService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('maps database offer fields and applies query filters', () => {
    let result: OfferPage | undefined;
    service.getOffers({ search: 'bread', city: 'Tunis', ignored: '' }).subscribe((page) => {
      result = page;
    });

    const request = httpTesting.expectOne((req) => req.url === '/api/offers');
    expect(request.request.params.get('search')).toBe('bread');
    expect(request.request.params.get('city')).toBe('Tunis');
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
