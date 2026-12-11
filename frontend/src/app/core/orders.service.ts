import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import type {
  FulfillmentMethod,
  Order,
  OrderItem,
  OrderStatus,
} from './models';

export interface CreateOrderRequest {
  fulfillmentMethod: FulfillmentMethod;
  deliveryAddress?: string;
  items: Array<{ offerId: string; quantity: number }>;
}

interface ApiOrderItem {
  id: string;
  offerId: string;
  offerTitle: string;
  shopName: string;
  quantity: number;
  unitPrice: string | number;
  lineTotal: string | number;
}

interface ApiOrder {
  id: string;
  fulfillment_method: FulfillmentMethod;
  delivery_address: string | null;
  status: OrderStatus;
  total_amount: string | number;
  created_at: string;
  items?: ApiOrderItem[];
}

interface ApiOrderList {
  items: ApiOrder[];
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);

  getMine() {
    return this.http
      .get<ApiOrderList>('/api/orders/mine')
      .pipe(map((result) => result.items.map((order) => this.mapOrder(order))));
  }

  create(request: CreateOrderRequest) {
    return this.http
      .post<ApiOrder>('/api/orders', request)
      .pipe(map((order) => this.mapOrder(order)));
  }

  /** Panier multi-commerçants : une commande par commerçant, enregistrées ensemble ou pas du tout. */
  checkout(orders: CreateOrderRequest[]) {
    return this.http
      .post<{ orders: ApiOrder[] }>('/api/orders/checkout', { orders })
      .pipe(map((result) => result.orders.map((order) => this.mapOrder(order))));
  }

  private mapOrder(order: ApiOrder): Order {
    return {
      id: order.id,
      fulfillmentMethod: order.fulfillment_method,
      deliveryAddress: order.delivery_address,
      status: order.status,
      totalAmount: Number(order.total_amount),
      createdAt: order.created_at,
      items: (order.items ?? []).map(
        (item): OrderItem => ({
          id: item.id,
          offerId: item.offerId,
          offerTitle: item.offerTitle,
          shopName: item.shopName,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          lineTotal: Number(item.lineTotal),
        }),
      ),
    };
  }
}
