import { Routes } from '@angular/router';
import { authGuard, customerGuard } from './core/auth.guard';
import { AccountPageComponent } from './pages/account-page.component';
import { CartPageComponent } from './pages/cart-page.component';
import { ContactPageComponent } from './pages/contact-page.component';
import { CheckoutPageComponent } from './pages/checkout-page.component';
import { FaqPageComponent } from './pages/faq-page.component';
import { InformationPageComponent } from './pages/information-page.component';
import { LandingPageComponent } from './pages/landing-page.component';
import { LoginPageComponent } from './pages/login-page.component';
import { MarketplacePageComponent } from './pages/marketplace-page.component';
import { OfferDetailPageComponent } from './pages/offer-detail-page.component';
import { OrdersPageComponent } from './pages/orders-page.component';
import { RegisterPageComponent } from './pages/register-page.component';

function info(path: string, heading: string, text: string) {
  return {
    path,
    component: InformationPageComponent,
    title: `${heading} — Barkaa`,
    data: { heading, text },
  };
}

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
  { path: 'register', component: RegisterPageComponent, title: 'Créer un compte — Barkaa' },
  {
    path: 'account',
    component: AccountPageComponent,
    canActivate: [authGuard],
    title: 'Mon compte — Barkaa',
  },
  info('notre-histoire', 'Notre histoire', 'Barkaa est un projet de marché de proximité. Cette page de présentation sera complétée prochainement.'),
  info('comment-ca-marche', 'Comment ça marche', 'Parcourez les offres du marché, ajoutez-les à votre panier puis passez commande. Les détails du fonctionnement seront précisés prochainement.'),
  info('impact-anti-gaspillage', 'Impact anti-gaspillage', 'Barkaa souhaite encourager une consommation plus responsable. Les informations détaillées sur notre impact seront publiées prochainement.'),
  { path: 'faq', component: FaqPageComponent, title: 'FAQ — Barkaa' },
  { path: 'contact', component: ContactPageComponent, title: 'Contact — Barkaa' },
  info('conditions', 'Conditions', 'Les conditions d’utilisation n’ont pas encore été rédigées. Cette page est un espace réservé.'),
  info('confidentialite', 'Confidentialité', 'La politique de confidentialité n’a pas encore été rédigée. Cette page est un espace réservé.'),
  info('mentions-legales', 'Mentions légales', 'Les mentions légales n’ont pas encore été rédigées. Cette page est un espace réservé.'),
  { path: '**', redirectTo: '' },
];
