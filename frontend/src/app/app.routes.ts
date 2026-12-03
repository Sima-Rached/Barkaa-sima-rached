import { Routes } from '@angular/router';
import { authGuard, customerGuard } from './core/auth.guard';
import { AccountPageComponent } from './pages/account-page.component';
import { CartPageComponent } from './pages/cart-page.component';
import { CheckoutPageComponent } from './pages/checkout-page.component';
import { LandingPageComponent } from './pages/landing-page.component';
import { LoginPageComponent } from './pages/login-page.component';
import { MarketplacePageComponent } from './pages/marketplace-page.component';
import { OfferDetailPageComponent } from './pages/offer-detail-page.component';
import { OrdersPageComponent } from './pages/orders-page.component';

export const routes: Routes = [
  { path: '', component: LandingPageComponent, title: 'Barkaa — Le marché de proximité' },
  { path: 'marketplace', component: MarketplacePageComponent, title: 'Le marché — Barkaa' },
  { path: 'offers/:id', component: OfferDetailPageComponent, title: 'Détail de l’offre — Barkaa' },
  { path: 'cart', component: CartPageComponent, title: 'Mon panier — Barkaa' },
  {
    path: 'checkout',
    component: CheckoutPageComponent,
    canActivate: [customerGuard],
    title: 'Finaliser la commande — Barkaa',
  },
  {
    path: 'orders',
    component: OrdersPageComponent,
    canActivate: [customerGuard],
    title: 'Mes commandes — Barkaa',
  },
  { path: 'login', component: LoginPageComponent, title: 'Connexion — Barkaa' },
  {
    path: 'account',
    component: AccountPageComponent,
    canActivate: [authGuard],
    title: 'Mon compte — Barkaa',
  },
  { path: '**', redirectTo: '' },
];
