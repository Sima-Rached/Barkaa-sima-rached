import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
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
    ReactiveFormsModule,
    RouterLink,
    SellerDashboardComponent,
  ],
  template: `
    <section class="page account">
      @if (auth.user(); as user) {
        <header class="account-hero">
          <span class="account-avatar" aria-hidden="true">{{ user.firstName.slice(0, 1) }}</span>
          <div class="account-hero__text">
            <p class="eyebrow">Votre espace Barkaa</p>
            <h1>Bonjour, {{ user.firstName }}</h1>
            <p>{{ user.email }} · <span class="badge">{{ roleLabels[user.role] }}</span></p>
          </div>
          <div class="quick-actions">
            @if (user.role === 'CUSTOMER') {
              <a class="button button--secondary" routerLink="/orders">Mes commandes</a>
            }
            @if (user.role === 'SELLER') {
              <a class="button button--secondary" routerLink="/seller/shop">Ma boutique</a>
            }
            @if (user.role === 'SELLER' || user.role === 'ADMIN') {
              <a class="button button--primary" routerLink="/seller/offers">Gérer les offres</a>
            }
            @if (user.role === 'ADMIN') {
              <a class="button button--secondary" routerLink="/admin">Administration</a>
              <a class="button button--secondary" routerLink="/admin/sellers">Commerçants</a>
            }
            <a class="button button--secondary" routerLink="/marketplace">Découvrir les offres</a>
          </div>
        </header>

        @switch (user.role) {
          @case ('CUSTOMER') { <app-customer-dashboard /> }
          @case ('SELLER') { <app-seller-dashboard /> }
          @case ('ADMIN') { <app-admin-dashboard /> }
        }

        <section class="settings" aria-labelledby="profile-title">
          <h2 id="profile-title" class="settings__title">Paramètres du compte</h2>
          <div class="settings__grid">
            <form class="card settings__card" [formGroup]="profileForm" (ngSubmit)="saveProfile()">
              <h3>Mes informations</h3>
              <p class="settings__hint">Modifiez les informations associées à votre compte.</p>
              <div class="form-grid">
                <div class="field">
                  <label for="profile-first-name">Prénom</label>
                  <input id="profile-first-name" formControlName="firstName" autocomplete="given-name" />
                </div>
                <div class="field">
                  <label for="profile-last-name">Nom</label>
                  <input id="profile-last-name" formControlName="lastName" autocomplete="family-name" />
                </div>
                <div class="field field--full">
                  <label for="profile-email">Adresse e-mail</label>
                  <input id="profile-email" type="email" formControlName="email" autocomplete="email" />
                </div>
              </div>
              @if (profileError()) { <p class="form-error" role="alert">{{ profileError() }}</p> }
              @if (profileSuccess()) { <p class="form-success" role="status">{{ profileSuccess() }}</p> }
              <button class="button button--primary" type="submit" [disabled]="profileForm.invalid || savingProfile()">
                {{ savingProfile() ? 'Enregistrement…' : 'Enregistrer mes informations' }}
              </button>
            </form>

            <form class="card settings__card" [formGroup]="passwordForm" (ngSubmit)="savePassword()">
              <h3>Mot de passe</h3>
              <p class="settings__hint">Confirmez votre mot de passe actuel avant d’en choisir un nouveau.</p>
              <div class="form-grid">
                <div class="field field--full">
                  <label for="current-password">Mot de passe actuel</label>
                  <input id="current-password" type="password" formControlName="currentPassword" autocomplete="current-password" />
                </div>
                <div class="field field--full">
                  <label for="new-password">Nouveau mot de passe</label>
                  <input id="new-password" type="password" formControlName="newPassword" autocomplete="new-password" />
                </div>
              </div>
              @if (passwordError()) { <p class="form-error" role="alert">{{ passwordError() }}</p> }
              @if (passwordSuccess()) { <p class="form-success" role="status">{{ passwordSuccess() }}</p> }
              <button class="button button--secondary" type="submit" [disabled]="passwordForm.invalid || savingPassword()">
                {{ savingPassword() ? 'Mise à jour…' : 'Changer le mot de passe' }}
              </button>
            </form>
          </div>
        </section>
      } @else {
        <div class="state-card">
          <h2>Session à actualiser</h2>
          <p>Reconnectez-vous pour charger les informations de votre espace.</p>
          <a class="button button--primary" routerLink="/login">Se reconnecter</a>
        </div>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .account-hero { display: flex; align-items: center; flex-wrap: wrap; gap: 1.25rem; padding: 1.75rem; border-radius: var(--radius-lg); background: var(--butter); border: 1.5px solid var(--cocoa); box-shadow: var(--shadow-pop); animation: rise .6s cubic-bezier(.2,.9,.3,1.2) both; }
    .account-avatar { width: 4rem; height: 4rem; display: grid; place-items: center; border-radius: 1.25rem; background: var(--brand); color: #fff; font-size: 1.6rem; font-weight: 800; text-transform: uppercase; box-shadow: var(--shadow-lg); }
    .account-hero__text { flex: 1; min-width: 14rem; }
    .account-hero__text .eyebrow { margin-bottom: .25rem; }
    .account-hero h1 { margin: 0; font-size: clamp(1.6rem, 3.5vw, 2.2rem); font-weight: 800; }
    .account-hero__text p:last-child { margin: .35rem 0 0; color: var(--muted); font-size: .92rem; }
    .quick-actions { display: flex; flex-wrap: wrap; gap: .5rem; }
    .settings { margin-top: 2.5rem; }
    .settings__title { margin: 0 0 1rem; font-size: 1.3rem; font-weight: 800; }
    .settings__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.25rem; }
    .settings__card { display: grid; align-content: start; gap: 1rem; padding: 1.5rem; }
    .settings__card h3 { margin: 0; font-size: 1.05rem; }
    .settings__hint { margin: -.6rem 0 0; color: var(--muted); font-size: .86rem; }
    .settings__card .button { justify-self: start; }
    @media (max-width: 820px) { .settings__grid { grid-template-columns: 1fr; } }
  `,
})
export class AccountPageComponent {
  protected readonly auth = inject(AuthService);
  protected readonly roleLabels = { CUSTOMER: 'Client', SELLER: 'Vendeur', ADMIN: 'Administrateur' } as const;
  private readonly formBuilder = inject(FormBuilder).nonNullable;
  protected readonly savingProfile = signal(false);
  protected readonly savingPassword = signal(false);
  protected readonly profileError = signal<string | null>(null);
  protected readonly profileSuccess = signal<string | null>(null);
  protected readonly passwordError = signal<string | null>(null);
  protected readonly passwordSuccess = signal<string | null>(null);
  protected readonly profileForm = this.formBuilder.group({
    firstName: [this.auth.user()?.firstName ?? '', [Validators.required, Validators.maxLength(100)]],
    lastName: [this.auth.user()?.lastName ?? '', [Validators.required, Validators.maxLength(100)]],
    email: [this.auth.user()?.email ?? '', [Validators.required, Validators.email, Validators.maxLength(255)]],
  });
  protected readonly passwordForm = this.formBuilder.group({
    currentPassword: ['', [Validators.required, Validators.maxLength(72)]],
    newPassword: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
  });

  protected saveProfile() {
    if (this.profileForm.invalid || this.savingProfile()) return;
    this.profileError.set(null);
    this.profileSuccess.set(null);
    this.savingProfile.set(true);
    this.auth.updateProfile(this.profileForm.getRawValue()).subscribe({
      next: () => this.profileSuccess.set('Vos informations ont été enregistrées.'),
      error: (error: unknown) => this.profileError.set(
        error instanceof Error ? error.message : 'La mise à jour du profil a échoué.',
      ),
      complete: () => this.savingProfile.set(false),
    });
  }

  protected savePassword() {
    if (this.passwordForm.invalid || this.savingPassword()) return;
    this.passwordError.set(null);
    this.passwordSuccess.set(null);
    this.savingPassword.set(true);
    this.auth.updatePassword(this.passwordForm.getRawValue()).subscribe({
      next: () => {
        this.passwordForm.reset({ currentPassword: '', newPassword: '' });
        this.passwordSuccess.set('Votre mot de passe a été modifié.');
      },
      error: (error: unknown) => this.passwordError.set(
        error instanceof Error ? error.message : 'La mise à jour du mot de passe a échoué.',
      ),
      complete: () => this.savingPassword.set(false),
    });
  }
}
