import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { signal } from '@angular/core';
import { throwError, of } from 'rxjs';
import { CartService } from '../core/cart.service';
import { OrdersService } from '../core/orders.service';
import type { CartLine } from '../core/cart.service';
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

  beforeEach(async () => {
    cartLines = signal<CartLine[]>([{
      offer: {
        id: 'offer-1',
        sellerId: 'seller-1',
        title: 'Bread box',
        description: null,
        originalPrice: 10,
        discountedPrice: 6,
        quantity: 3,
        expiresAt: '2027-01-01T00:00:00.000Z',
        categoryName: 'Bakery',
        shopName: 'Local shop',
        city: 'Tunis',
        latitude: null,
        longitude: null,
        fulfillmentMethods: ['PICKUP', 'DELIVERY'],
        images: [],
      },
      quantity: 2,
    }]);
    clearCart = jasmine.createSpy('clear').and.callFake(() => cartLines.set([]));
    orders = jasmine.createSpyObj<OrdersService>('OrdersService', ['create']);
    orders.create.and.returnValue(of(orderResult));

    await TestBed.configureTestingModule({
      imports: [CheckoutPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: CartService,
          useValue: {
            lines: cartLines.asReadonly(),
            availableFulfillmentMethods: () => ['PICKUP', 'DELIVERY'],
            subtotal: () => 12,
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
    expect(orders.create).not.toHaveBeenCalled();

    const address = page.querySelector<HTMLTextAreaElement>('#delivery-address')!;
    address.value = ' 10 Rue de Tunis ';
    address.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(submit.disabled).toBeFalse();
    submit.click();

    expect(orders.create).toHaveBeenCalledWith({
      fulfillmentMethod: 'DELIVERY',
      deliveryAddress: '10 Rue de Tunis',
      items: [{ offerId: 'offer-1', quantity: 2 }],
    });
    expect(clearCart).toHaveBeenCalled();
    expect(cartLines().length).toBe(0);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/orders');
  });

  it('shows an API conflict and keeps the cart when order creation fails', () => {
    orders.create.and.returnValue(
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
});
