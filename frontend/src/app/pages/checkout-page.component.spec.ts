import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { signal } from '@angular/core';
import { throwError, of } from 'rxjs';
import { CartService } from '../core/cart.service';
import { OrdersService } from '../core/orders.service';
import type { CartGroup, CartLine } from '../core/cart.service';
import type { Offer } from '../core/models';
import type { Order } from '../core/models';
import { CheckoutPageComponent } from './checkout-page.component';

const orderResult: Order = {
  id: 'order-1',
  fulfillmentMethod: 'DELIVERY',
  deliveryAddress: '10 Rue de Tunis',
  status: 'PENDING',
  totalAmount: 12,
  createdAt: '2026-12-03T10:00:00.000Z',
  items: [],
};

describe('CheckoutPageComponent', () => {
  let fixture: ComponentFixture<CheckoutPageComponent>;
  let orders: jasmine.SpyObj<OrdersService>;
  let clearCart: jasmine.Spy;
  let cartLines: ReturnType<typeof signal<CartLine[]>>;
  let router: Router;

  function offer(id: string, sellerId: string, methods: Offer['fulfillmentMethods'] = ['PICKUP', 'DELIVERY']): Offer {
    return {
      id,
      sellerId,
      title: `Offer ${id}`,
      description: null,
      originalPrice: 10,
      discountedPrice: 6,
      quantity: 3,
      expiresAt: '2099-01-01T00:00:00.000Z',
      categoryName: 'Bakery',
      shopName: `Shop ${sellerId}`,
      city: 'Tunis',
      latitude: null,
      longitude: null,
      fulfillmentMethods: methods,
      images: [],
    };
  }

  function groupsOf(lines: CartLine[]): CartGroup[] {
    const sellers = [...new Set(lines.map((line) => line.offer.sellerId))];
    return sellers.map((sellerId) => {
      const own = lines.filter((line) => line.offer.sellerId === sellerId);
      return {
        sellerId,
        shopName: own[0].offer.shopName,
        lines: own,
        subtotal: own.reduce((sum, line) => sum + line.offer.discountedPrice * line.quantity, 0),
        fulfillmentMethods: (['PICKUP', 'DELIVERY'] as const).filter((m) => own.every((l) => l.offer.fulfillmentMethods.includes(m))),
      };
    });
  }

  async function setup(lines: CartLine[]) {
    cartLines = signal<CartLine[]>(lines);
    clearCart = jasmine.createSpy('clear').and.callFake(() => cartLines.set([]));
    orders = jasmine.createSpyObj<OrdersService>('OrdersService', ['checkout']);
    orders.checkout.and.returnValue(of([orderResult]));

    await TestBed.configureTestingModule({
      imports: [CheckoutPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: CartService,
          useValue: {
            lines: cartLines.asReadonly(),
            groups: () => groupsOf(cartLines()),
            subtotal: () => 12,
            isExpired: () => false,
            clear: clearCart,
          },
        },
        { provide: OrdersService, useValue: orders },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutPageComponent);
    router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await setup([{ offer: { ...offer('offer-1', 'seller-1'), title: 'Bread box' }, quantity: 2 }]);
  });

  it('requires delivery address and simulation confirmation before creating the order', () => {
    const page = fixture.nativeElement as HTMLElement;
    const submit = page.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(submit.disabled).toBeTrue();

    page.querySelector<HTMLInputElement>('input[value="DELIVERY"]')!.click();
    fixture.detectChanges();
    page.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    fixture.detectChanges();
    expect(submit.disabled).toBeTrue();
    expect(orders.checkout).not.toHaveBeenCalled();

    const address = page.querySelector<HTMLTextAreaElement>('#delivery-address')!;
    address.value = ' 10 Rue de Tunis ';
    address.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submit.disabled).toBeFalse();
    submit.click();

    expect(orders.checkout).toHaveBeenCalledWith([{
      fulfillmentMethod: 'DELIVERY',
      deliveryAddress: '10 Rue de Tunis',
      items: [{ offerId: 'offer-1', quantity: 2 }],
    }]);
    expect(clearCart).toHaveBeenCalled();
    expect(cartLines().length).toBe(0);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/orders');
  });

  it('shows an API conflict and keeps the cart when order creation fails', () => {
    orders.checkout.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 409, error: { error: 'Insufficient stock' } })),
    );
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    fixture.detectChanges();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Insufficient stock');
    expect(clearCart).not.toHaveBeenCalled();
    expect(cartLines().length).toBe(1);
  });

  it('creates one order per seller, each with its own fulfillment method', async () => {
    TestBed.resetTestingModule();
    await setup([
      { offer: offer('offer-1', 'seller-1', ['PICKUP']), quantity: 1 },
      { offer: offer('offer-2', 'seller-2', ['PICKUP', 'DELIVERY']), quantity: 2 },
    ]);
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelectorAll('fieldset').length).toBe(2);
    expect(page.querySelector('#delivery-address')).toBeNull();

    page.querySelectorAll<HTMLInputElement>('fieldset')[1].querySelector<HTMLInputElement>('input[value="DELIVERY"]')!.click();
    fixture.detectChanges();
    const address = page.querySelector<HTMLTextAreaElement>('#delivery-address')!;
    address.value = '5 Avenue de Carthage';
    address.dispatchEvent(new Event('input'));
    page.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    expect(orders.checkout).toHaveBeenCalledWith([
      { fulfillmentMethod: 'PICKUP', items: [{ offerId: 'offer-1', quantity: 1 }] },
      { fulfillmentMethod: 'DELIVERY', deliveryAddress: '5 Avenue de Carthage', items: [{ offerId: 'offer-2', quantity: 2 }] },
    ]);
  });
});
