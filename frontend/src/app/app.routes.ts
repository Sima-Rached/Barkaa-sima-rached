import { Routes } from '@angular/router';
import { authGuard, customerGuard, roleGuard } from './core/auth.guard';
import { INFO_PAGES, type InfoPageKey } from './core/info-pages';
import { AccountPageComponent } from './pages/account-page.component';
import { AdminCategoriesPageComponent } from './pages/admin-categories-page.component';
import { AdminHomePageComponent } from './pages/admin/admin-home-page.component';
import { AdminSellersPageComponent } from './pages/admin/admin-sellers-page.component';
import { CategoriesPageComponent } from './pages/categories-page.component';
import { CategoryPageComponent } from './pages/category-page.component';
import { SellerRegisterPageComponent } from './pages/seller-register-page.component';
import { SellerShopPageComponent } from './pages/seller-shop-page.component';
import { CartPageComponent } from './pages/cart-page.component';
import { ContactPageComponent } from './pages/contact-page.component';
import { CheckoutPageComponent } from './pages/checkout-page.component';
import { FaqPageComponent } from './pages/faq-page.component';
import { InformationPageComponent } from './pages/information-page.component';
import { LandingPageComponent } from './pages/landing-page.component';
import { LoginPageComponent } from './pages/login-page.component';
import { MarketplacePageComponent } from './pages/marketplace-page.component';
import { OfferFormPageComponent } from './pages/offer-form-page.component';
import { OfferDetailPageComponent } from './pages/offer-detail-page.component';
import { OrdersPageComponent } from './pages/orders-page.component';
import { RegisterPageComponent } from './pages/register-page.component';
import { SellerOffersPageComponent } from './pages/seller-offers-page.component';

function info(path: InfoPageKey) {
  return {
    path,
    component: InformationPageComponent,
    title: `${INFO_PAGES[path].eyebrow} — Barkaa`,
    data: { page: path },
  };
}

export const routes: Routes = [
  { path: '', component: LandingPageComponent, title: 'Barkaa — Le marché de proximité' },
  { path: 'marketplace', component: MarketplacePageComponent, title: 'Le marché — Barkaa' },
  { path: 'categories', component: CategoriesPageComponent, title: 'Catégories — Barkaa' },
  { path: 'categories/:slug', component: CategoryPageComponent, title: 'Catégorie — Barkaa' },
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
  { path: 'register', component: RegisterPageComponent, title: 'Créer un compte — Barkaa' },
  { path: 'devenir-vendeur', component: SellerRegisterPageComponent, title: 'Devenir vendeur partenaire — Barkaa' },
  {
    path: 'seller/shop',
    component: SellerShopPageComponent,
    canActivate: [roleGuard('SELLER')],
    title: 'Ma boutique — Barkaa',
  },
  {
    path: 'account',
    component: AccountPageComponent,
    canActivate: [authGuard],
    title: 'Mon compte — Barkaa',
  },
  {
    path: 'seller/offers',
    canActivate: [roleGuard('SELLER', 'ADMIN')],
    children: [
      { path: '', component: SellerOffersPageComponent, title: 'Mes offres — Barkaa' },
      { path: 'new', component: OfferFormPageComponent, title: 'Nouvelle offre — Barkaa' },
      { path: ':id/edit', component: OfferFormPageComponent, title: 'Modifier l’offre — Barkaa' },
    ],
  },
  {
    path: 'admin',
    component: AdminHomePageComponent,
    canActivate: [roleGuard('ADMIN')],
    title: 'Administration — Barkaa',
  },
  {
    path: 'admin/sellers',
    component: AdminSellersPageComponent,
    canActivate: [roleGuard('ADMIN')],
    title: 'Commerçants — Barkaa',
  },
  {
    path: 'admin/categories',
    component: AdminCategoriesPageComponent,
    canActivate: [roleGuard('ADMIN')],
    title: 'Catégories — Barkaa',
  },
  info('notre-histoire'),
  info('comment-ca-marche'),
  info('impact-anti-gaspillage'),
  { path: 'faq', component: FaqPageComponent, title: 'FAQ — Barkaa' },
  { path: 'contact', component: ContactPageComponent, title: 'Contact — Barkaa' },
  info('conditions'),
  info('confidentialite'),
  info('mentions-legales'),
  { path: '**', redirectTo: '' },
];
