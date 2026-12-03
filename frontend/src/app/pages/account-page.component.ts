import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { CustomerDashboardComponent } from './customer-dashboard.component';
import { SellerDashboardComponent } from './seller-dashboard.component';

@Component({
  selector: 'app-account-page',
  imports: [
    AdminDashboardComponent,
    CustomerDashboardComponent,
    RouterLink,
    SellerDashboardComponent,
  ],
  template: `
    <section class="account">
      <p class="eyebrow">Votre espace Barkaa</p>
      <h1>Bienvenue{{ auth.user()?.firstName ? ', ' + auth.user()?.firstName : '' }}.</h1>
      <p class="intro">Retrouvez vos informations de compte et suivez les commandes passées sur Barkaa.</p>
      @if (auth.user(); as user) {
        <div class="account-card">
          <span class="account-avatar" aria-hidden="true">{{ user.firstName.slice(0, 1) }}</span>
          <div><strong>{{ user.firstName }} {{ user.lastName }}</strong><p>{{ user.email }}</p></div>
          <span class="role">{{ user.role }}</span>
        </div>
        @switch (user.role) {
          @case ('CUSTOMER') { <app-customer-dashboard /> }
          @case ('SELLER') { <app-seller-dashboard /> }
          @case ('ADMIN') { <app-admin-dashboard /> }
        }
      } @else {
        <div class="account-card account-card--notice">
          <div><strong>Session à actualiser</strong><p>Reconnectez-vous pour charger les informations de votre espace.</p></div>
          <a class="button button--secondary" routerLink="/login">Se reconnecter</a>
        </div>
      }
      <a class="button" routerLink="/marketplace">Découvrir les offres</a>
    </section>
  `,
  styles: `
    :host { display: block; }
    .account { width: min(100% - 3rem, 50rem); min-height: 28rem; margin: 0 auto; padding: 4rem 0 1rem; }
    .eyebrow { margin: 0 0 .7rem; color: var(--green); font-size: .78rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
    h1 { margin: 0; font-size: clamp(2.5rem, 6vw, 4rem); letter-spacing: -.065em; }
    .intro { max-width: 34rem; margin: .8rem 0 1.8rem; color: var(--muted); line-height: 1.6; }
    .account-card { display: flex; align-items: center; gap: 1rem; padding: 1.1rem; border: 1px solid var(--line); border-radius: .9rem; background: white; }
    .account-avatar { display: grid; width: 3rem; aspect-ratio: 1; place-items: center; border-radius: 50%; background: var(--green-pale); color: var(--green-dark); font-size: 1.2rem; font-weight: 800; }
    .account-card strong { color: var(--ink); }
    .account-card p { margin: .25rem 0 0; color: var(--muted); font-size: .88rem; }
    .role { margin-left: auto; color: var(--green); font-size: .75rem; font-weight: 800; }
    .account-card--notice { justify-content: space-between; }
    .account-card--notice .button { margin: 0; white-space: nowrap; }
    .button { display: inline-flex; min-height: 2.8rem; align-items: center; margin-top: 1.25rem; padding: .65rem 1rem; border-radius: .65rem; background: var(--green); color: white; font-weight: 750; text-decoration: none; }
    .button--secondary { margin-right: .6rem; background: var(--green-pale); color: var(--green-dark); }
    @media (max-width: 480px) { .account { width: min(100% - 2rem, 50rem); padding-top: 2.5rem; } }
  `,
})
export class AccountPageComponent {
  protected readonly auth = inject(AuthService);
}
