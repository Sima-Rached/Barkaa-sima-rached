import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DashboardService } from './dashboard.service';

describe('DashboardService', () => {
  let service: DashboardService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DashboardService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DashboardService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('maps PostgreSQL numeric values in the customer dashboard to numbers', () => {
    let totalOrdered: number | undefined;
    let orderAmount: number | undefined;

    service.getCustomer().subscribe((dashboard) => {
      totalOrdered = dashboard.stats.totalOrdered;
      orderAmount = dashboard.recentOrders[0]?.totalAmount;
    });

    const request = httpTesting.expectOne('/api/dashboard/customer');
    request.flush({
      stats: { totalOrders: 1, pendingOrders: 1, totalOrdered: '12.50' },
      recentOrders: [
        {
          id: 'order-1',
          status: 'PENDING',
          fulfillmentMethod: 'PICKUP',
          totalAmount: '12.50',
          createdAt: '2026-01-01T10:00:00.000Z',
        },
      ],
    });

    expect(totalOrdered).toBe(12.5);
    expect(orderAmount).toBe(12.5);
  });

  it('calls the admin-only status endpoint with the requested seller status', () => {
    service.updateSellerStatus('seller-1', 'APPROVED').subscribe();

    const request = httpTesting.expectOne('/api/sellers/seller-1/status');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ status: 'APPROVED' });
    request.flush({ id: 'seller-1', status: 'APPROVED' });
  });
});
