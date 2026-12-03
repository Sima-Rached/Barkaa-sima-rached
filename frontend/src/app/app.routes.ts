import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { AccountPageComponent } from './pages/account-page.component';
import { LandingPageComponent } from './pages/landing-page.component';
import { LoginPageComponent } from './pages/login-page.component';
import { MarketplacePageComponent } from './pages/marketplace-page.component';
import { OfferDetailPageComponent } from './pages/offer-detail-page.component';

export const routes: Routes = [
  { path: '', component: LandingPageComponent, title: 'Barkaa — Le marché de proximité' },
  { path: 'marketplace', component: MarketplacePageComponent, title: 'Le marché — Barkaa' },
  { path: 'offers/:id', component: OfferDetailPageComponent, title: 'Détail de l’offre — Barkaa' },
  { path: 'login', component: LoginPageComponent, title: 'Connexion — Barkaa' },
  {
    path: 'account',
    component: AccountPageComponent,
    canActivate: [authGuard],
    title: 'Mon compte — Barkaa',
  },
  { path: '**', redirectTo: '' },
];
