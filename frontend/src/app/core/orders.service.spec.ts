import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { Order } from './models';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OrdersService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OrdersService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('submits checkout data and maps the created order and line totals', () => {
    let createdOrder: Order | undefined;
    const payload = {
      fulfillmentMethod: 'DELIVERY' as const,
      deliveryAddress: '10 Rue de Tunis',
      items: [{ offerId: 'offer-1', quantity: 2 }],
    };
    service.create(payload).subscribe((order) => {
      createdOrder = order;
    });

    const request = httpTesting.expectOne('/api/orders');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(payload);
    request.flush({
      id: 'order-1',
      fulfillment_method: 'DELIVERY',
      delivery_address: '10 Rue de Tunis',
      status: 'PENDING',
      total_amount: '12.00',
      created_at: '2026-12-03T10:00:00.000Z',
      items: [{
        id: 'item-1',
        offerId: 'offer-1',
        offerTitle: 'Bread box',
        shopName: 'Local shop',
        quantity: 2,
        unitPrice: '6.00',
        lineTotal: '12.00',
      }],
    });

    expect(createdOrder).toEqual(jasmine.objectContaining({
      fulfillmentMethod: 'DELIVERY',
      deliveryAddress: '10 Rue de Tunis',
      totalAmount: 12,
      items: [jasmine.objectContaining({ unitPrice: 6, lineTotal: 12 })],
    }));
  });
});
