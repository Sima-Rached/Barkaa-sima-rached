import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { of } from 'rxjs';
import { CartService } from '../core/cart.service';
import { CatalogService } from '../core/catalog.service';
import type { Category, Offer, OfferPage } from '../core/models';
import { LandingPageComponent } from './landing-page.component';

const categories: Category[] = [
  { id: 'cat-fruit', name: 'Légumes & Fruits', slug: 'fruits-legumes' },
];

const sampleOffer: Offer = {
  id: 'offer-1',
  sellerId: 'seller-1',
  title: 'Panier de fruits',
  description: 'Produits frais',
  originalPrice: 20,
  discountedPrice: 10,
  quantity: 3,
  expiresAt: '2099-01-01T22:00:00.000Z',
  categoryName: 'Légumes & Fruits',
  shopName: 'Commerce du centre',
  city: 'Tunis',
  latitude: null,
  longitude: null,
  fulfillmentMethods: ['PICKUP', 'DELIVERY'],
  images: [],
};

const offerPage: OfferPage = {
  items: [
    { ...sampleOffer, id: 'offer-daily-1', title: 'Panier quotidien' },
    { ...sampleOffer, id: 'offer-daily-2', title: 'Box du jour', originalPrice: 15, discountedPrice: 9 },
    sampleOffer,
  ],
  pagination: { page: 1, limit: 8, total: 3 },
};

describe('LandingPageComponent', () => {
  let harness: RouterTestingHarness;
  let router: Router;
  let cart: CartService;

  beforeEach(async () => {
    const catalog = {
      usingFallback: () => false,
      getCategories: () => of(categories),
      getOffers: () => of(offerPage),
    };

    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([{ path: '', component: LandingPageComponent }]),
        { provide: CatalogService, useValue: catalog },
      ],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
    cart = TestBed.inject(CartService);
  });

  it('renders the maquette sections and API offer details', async () => {
    await harness.navigateByUrl('/', LandingPageComponent);
    harness.detectChanges();

    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('.landing-hero__slogan')?.textContent).toContain('اربح فلوسك');
    expect(page.querySelector('#categories')?.textContent).toContain('Par Catégorie');
    expect(page.querySelector('#daily-title')?.textContent).toContain('Offres Du Jour');
    expect(page.querySelectorAll('.landing-offer-card').length).toBe(3);
    expect(page.textContent).toContain('Panier de fruits');
    expect(page.querySelector('.discount-label')?.textContent).toContain('50%');
  });

  it('stores the applied filters in the URL', async () => {
    await harness.navigateByUrl('/', LandingPageComponent);
    harness.detectChanges();

    const page = harness.routeNativeElement as HTMLElement;
    const form = page.querySelector('.landing-filters') as HTMLFormElement;
    (form.elements.namedItem('search') as HTMLInputElement).value = 'fruits frais';
    (form.elements.namedItem('city') as HTMLInputElement).value = 'Tunis';
    (form.elements.namedItem('categoryId') as HTMLSelectElement).value = 'cat-fruit';
    (form.elements.namedItem('minDiscount') as HTMLSelectElement).value = '50';
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await harness.fixture.whenStable();

    const query = new URLSearchParams(router.url.split('?')[1] ?? '');
    expect(query.get('search')).toBe('fruits frais');
    expect(query.get('city')).toBe('Tunis');
    expect(query.get('categoryId')).toBe('cat-fruit');
    expect(query.get('minDiscount')).toBe('50');
  });

  it('adds an API offer through the Signals cart', async () => {
    await harness.navigateByUrl('/', LandingPageComponent);
    harness.detectChanges();

    const page = harness.routeNativeElement as HTMLElement;
    const button = Array.from(page.querySelectorAll('button')).find((item) =>
      item.textContent?.includes('Ajouter au panier'),
    );
    button?.click();
    harness.detectChanges();

    expect(cart.count()).toBe(1);
    expect(page.querySelector('.cart-feedback')?.textContent).toContain('Ajouté au panier');
  });
});
