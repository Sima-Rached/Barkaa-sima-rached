import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OfferInput, SellerOffersService } from './seller-offers.service';

const apiOffer = {
  id: 'offer-1',
  category_id: 'cat-1',
  category_name: 'Douceurs',
  title: 'Box dessert',
  description: null,
  original_price: '20.00',
  discounted_price: '12.00',
  quantity: 4,
  starts_at: '2026-12-10T08:00:00Z',
  expires_at: '2099-12-10T20:00:00Z',
  fulfillment_methods: ['PICKUP'],
  status: 'ACTIVE',
};

const input: OfferInput = {
  categoryId: 'cat-1',
  title: 'Box dessert',
  originalPrice: 20,
  discountedPrice: 12,
  quantity: 4,
  startsAt: '2026-12-10T08:00:00Z',
  expiresAt: '2099-12-10T20:00:00Z',
  fulfillmentMethods: ['PICKUP'],
  status: 'ACTIVE',
};

describe('SellerOffersService', () => {
  let service: SellerOffersService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(SellerOffersService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('charge les offres du vendeur et convertit les prix', () => {
    service.load();
    expect(service.loading()).toBeTrue();
    http.expectOne('/api/offers/mine').flush({ items: [apiOffer] });

    expect(service.loading()).toBeFalse();
    expect(service.offers()[0].discountedPrice).toBe(12);
    expect(service.activeCount()).toBe(1);
  });

  it('crée, modifie puis supprime une offre en mettant à jour le signal', () => {
    service.create(input).subscribe();
    const post = http.expectOne('/api/offers');
    expect(post.request.method).toBe('POST');
    expect(post.request.body).toEqual(input);
    post.flush(apiOffer);
    expect(service.offers().length).toBe(1);

    service.update('offer-1', { ...input, title: 'Box modifiée' }).subscribe();
    const put = http.expectOne('/api/offers/offer-1');
    expect(put.request.method).toBe('PUT');
    put.flush({ ...apiOffer, title: 'Box modifiée' });
    expect(service.offers()[0].title).toBe('Box modifiée');

    service.remove('offer-1').subscribe();
    const del = http.expectOne('/api/offers/offer-1');
    expect(del.request.method).toBe('DELETE');
    del.flush(null, { status: 204, statusText: 'No Content' });
    expect(service.offers().length).toBe(0);
  });

  it('expose un message en cas d’erreur de chargement', () => {
    service.load();
    http.expectOne('/api/offers/mine').flush({ error: 'Forbidden' }, { status: 403, statusText: 'Forbidden' });
    expect(service.error()).toContain('Impossible de charger');
  });
});
