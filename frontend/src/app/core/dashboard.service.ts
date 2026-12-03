import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import type { FulfillmentMethod, OrderStatus } from './models';

export interface DashboardOrder {
  id: string;
  status: OrderStatus;
  fulfillmentMethod: FulfillmentMethod;
  totalAmount: number;
  createdAt: string;
}

export interface CustomerDashboard {
  stats: { totalOrders: number; pendingOrders: number; totalOrdered: number };
  recentOrders: DashboardOrder[];
}

export interface SellerDashboard {
  shopName: string;
  stats: {
    totalOffers: number;
    activeOffers: number;
    availableUnits: number;
    totalOrders: number;
    completedOrders: number;
    revenue: number;
  };
  offers: Array<{
    id: string;
    title: string;
    status: string;
    quantity: number;
    discountedPrice: number;
    expiresAt: string;
  }>;
  recentOrders: DashboardOrder[];
}

export interface AdminDashboard {
  stats: {
    totalUsers: number;
    customers: number;
    sellers: number;
    admins: number;
    pendingSellers: number;
    totalOffers: number;
    totalOrders: number;
  };
  pendingSellers: Array<{
    id: string;
    shopName: string;
    city: string | null;
    createdAt: string;
  }>;
  recentUsers: Array<{
    id: string;
    firstName: string;
    lastName: string;
    role: 'CUSTOMER' | 'SELLER' | 'ADMIN';
    createdAt: string;
  }>;
}

interface ApiDashboardOrder extends Omit<DashboardOrder, 'totalAmount'> {
  totalAmount: string | number;
}

interface ApiCustomerDashboard {
  stats: { totalOrders: number; pendingOrders: number; totalOrdered: string | number };
  recentOrders: ApiDashboardOrder[];
}

interface ApiSellerDashboard extends Omit<SellerDashboard, 'stats' | 'offers' | 'recentOrders'> {
  stats: Omit<SellerDashboard['stats'], 'revenue'> & { revenue: string | number };
  offers: Array<Omit<SellerDashboard['offers'][number], 'discountedPrice'> & { discountedPrice: string | number }>;
  recentOrders: ApiDashboardOrder[];
}

export function dashboardErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.status === 0) {
    return 'Le serveur est injoignable. Vérifiez que l’API est démarrée.';
  }
  if (error instanceof HttpErrorResponse && error.status === 403) {
    return 'Votre rôle ne permet pas cet accès ou votre profil vendeur n’est pas encore approuvé.';
  }
  if (
    error instanceof HttpErrorResponse &&
    typeof error.error === 'object' &&
    error.error !== null &&
    'error' in error.error &&
    typeof error.error.error === 'string'
  ) {
    return error.error.error;
  }
  return 'Une erreur est survenue pendant le chargement du tableau de bord.';
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);

  getCustomer() {
    return this.http.get<ApiCustomerDashboard>('/api/dashboard/customer').pipe(
      map((dashboard) => ({
        stats: {
          ...dashboard.stats,
          totalOrdered: Number(dashboard.stats.totalOrdered),
        },
        recentOrders: dashboard.recentOrders.map((order) => this.mapOrder(order)),
      })),
    );
  }

  getSeller() {
    return this.http.get<ApiSellerDashboard>('/api/dashboard/seller').pipe(
      map((dashboard) => ({
        ...dashboard,
        stats: {
          ...dashboard.stats,
          revenue: Number(dashboard.stats.revenue),
        },
        offers: dashboard.offers.map((offer) => ({
          ...offer,
          discountedPrice: Number(offer.discountedPrice),
        })),
        recentOrders: dashboard.recentOrders.map((order) => this.mapOrder(order)),
      })),
    );
  }

  getAdmin() {
    return this.http.get<AdminDashboard>('/api/dashboard/admin');
  }

  updateSellerStatus(sellerId: string, status: 'APPROVED' | 'SUSPENDED') {
    return this.http.patch(`/api/sellers/${encodeURIComponent(sellerId)}/status`, { status });
  }

  private mapOrder(order: ApiDashboardOrder): DashboardOrder {
    return { ...order, totalAmount: Number(order.totalAmount) };
  }
}
