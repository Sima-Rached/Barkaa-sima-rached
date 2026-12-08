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
        <section class="profile-management" aria-labelledby="profile-title">
          <div class="management-heading">
            <h2 id="profile-title">Mes informations</h2>
            <p>Modifiez les informations associées à votre compte.</p>
          </div>
          <form [formGroup]="profileForm" (ngSubmit)="saveProfile()">
            <label for="profile-first-name">Prénom</label>
            <input id="profile-first-name" formControlName="firstName" autocomplete="given-name" />
            <label for="profile-last-name">Nom</label>
            <input id="profile-last-name" formControlName="lastName" autocomplete="family-name" />
            <label for="profile-email">Adresse e-mail</label>
            <input id="profile-email" type="email" formControlName="email" autocomplete="email" />
            @if (profileError()) { <p class="form-error" role="alert">{{ profileError() }}</p> }
            @if (profileSuccess()) { <p class="form-success" role="status">{{ profileSuccess() }}</p> }
            <button class="management-button" type="submit" [disabled]="profileForm.invalid || savingProfile()">
              {{ savingProfile() ? 'Enregistrement…' : 'Enregistrer mes informations' }}
            </button>
          </form>

          <div class="management-heading password-heading">
            <h2>Mot de passe</h2>
            <p>Confirmez votre mot de passe actuel avant d’en choisir un nouveau.</p>
          </div>
          <form [formGroup]="passwordForm" (ngSubmit)="savePassword()">
            <label for="current-password">Mot de passe actuel</label>
            <input id="current-password" type="password" formControlName="currentPassword" autocomplete="current-password" />
            <label for="new-password">Nouveau mot de passe</label>
            <input id="new-password" type="password" formControlName="newPassword" autocomplete="new-password" />
            @if (passwordError()) { <p class="form-error" role="alert">{{ passwordError() }}</p> }
            @if (passwordSuccess()) { <p class="form-success" role="status">{{ passwordSuccess() }}</p> }
            <button class="management-button" type="submit" [disabled]="passwordForm.invalid || savingPassword()">
              {{ savingPassword() ? 'Mise à jour…' : 'Changer le mot de passe' }}
            </button>
          </form>
        </section>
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
    .account { width: min(100% - 3rem, 50rem); min-height: 28rem; margin: 0 auto; padding: 3rem 0 1rem; }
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
    .profile-management { margin: 1.25rem 0; padding: 1.25rem; border: 1px solid var(--line); border-radius: .9rem; background: white; }
    .management-heading h2 { margin: 0; font-size: 1.15rem; }
    .management-heading p { margin: .25rem 0 .85rem; color: var(--muted); font-size: .85rem; }
    .profile-management form { display: grid; gap: .45rem; }
    .profile-management label { margin-top: .2rem; color: var(--ink-soft); font-size: .83rem; font-weight: 700; }
    .profile-management input { min-height: 2.7rem; padding: 0 .75rem; border: 1px solid var(--line); border-radius: .5rem; }
    .management-button { min-height: 2.8rem; margin-top: .45rem; border: 0; border-radius: .55rem; background: var(--green); color: white; font-weight: 750; cursor: pointer; }
    .management-button:disabled { opacity: .55; cursor: not-allowed; }
    .password-heading { margin-top: 1.5rem; }
    .form-error, .form-success { margin: .25rem 0; font-size: .82rem; }
    .form-error { color: #a44337; }
    .form-success { color: var(--green-dark); }
    .button { display: inline-flex; min-height: 2.8rem; align-items: center; margin-top: 1.25rem; padding: .65rem 1rem; border-radius: .65rem; background: var(--green); color: white; font-weight: 750; text-decoration: none; }
    .button--secondary { margin-right: .6rem; background: var(--green-pale); color: var(--green-dark); }
    @media (max-width: 480px) { .account { width: min(100% - 2rem, 50rem); padding-top: 2.5rem; } }
  `,
})
export class AccountPageComponent {
  protected readonly auth = inject(AuthService);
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
