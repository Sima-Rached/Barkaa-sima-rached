import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { SellerProfileService } from '../core/seller-profile.service';
import { matchFieldsValidator } from '../core/validators';
import { ShopFieldsComponent, createShopForm, shopRequestFrom } from '../shared/shop-fields.component';

/**
 * Inscription commerçant : compte vendeur + fiche boutique (avec position),
 * puis attente de validation par un administrateur.
 */
@Component({
  selector: 'app-seller-register-page',
  imports: [ReactiveFormsModule, RouterLink, ShopFieldsComponent],
  template: `
    <section class="seller-register">
      <header class="seller-register__intro">
        <p class="eyebrow">Commerçants</p>
        <h1>Devenir vendeur partenaire</h1>
        <p>Publiez vos invendus du jour et touchez les clients de votre quartier. Votre boutique est vérifiée par l’équipe Barkaa avant de pouvoir publier.</p>
        <ol class="seller-register__steps">
          <li><strong>1.</strong> Créez votre compte vendeur et décrivez votre boutique.</li>
          <li><strong>2.</strong> Un administrateur valide votre boutique.</li>
          <li><strong>3.</strong> Publiez vos offres avec au moins 30 % de remise.</li>
        </ol>
      </header>

      @if (blockedRole()) {
        <div class="state-card">
          <h2>Vous êtes connecté avec un compte {{ blockedRole() }}</h2>
          <p>Un compte vendeur est distinct : déconnectez-vous pour créer un compte vendeur avec une autre adresse e-mail.</p>
          <button type="button" class="button button--primary" (click)="auth.logout()">Se déconnecter</button>
        </div>
      } @else {
        <form class="seller-register__form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          @if (!isSeller()) {
            <fieldset formGroupName="account" class="account-fields">
              <legend>Votre compte</legend>
              <div class="form-grid">
                <div class="field">
                  <label for="seller-first-name">Prénom</label>
                  <input id="seller-first-name" formControlName="firstName" autocomplete="given-name" />
                </div>
                <div class="field">
                  <label for="seller-last-name">Nom</label>
                  <input id="seller-last-name" formControlName="lastName" autocomplete="family-name" />
                </div>
              </div>
              <div class="field">
                <label for="seller-email">Adresse e-mail professionnelle</label>
                <input id="seller-email" type="email" formControlName="email" autocomplete="email" placeholder="contact@ma-boutique.tn" />
                @if (form.controls.account.controls.email.touched && form.controls.account.controls.email.invalid) {
                  <small class="field__error">Saisissez une adresse e-mail valide.</small>
                }
              </div>
              <div class="form-grid">
                <div class="field">
                  <label for="seller-password">Mot de passe</label>
                  <input id="seller-password" type="password" formControlName="password" autocomplete="new-password" />
                  <small class="field__hint">8 caractères minimum.</small>
                </div>
                <div class="field">
                  <label for="seller-confirm">Confirmer</label>
                  <input id="seller-confirm" type="password" formControlName="confirmPassword" autocomplete="new-password" />
                  @if (form.controls.account.controls.confirmPassword.touched && form.controls.account.hasError('fieldsMismatch')) {
                    <small class="field__error">Les mots de passe ne correspondent pas.</small>
                  }
                </div>
              </div>
            </fieldset>
          }

          <app-shop-fields [group]="form.controls.shop" />

          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          <button class="button button--primary button--lg" type="submit" [disabled]="submitting()">
            {{ submitting() ? 'Envoi…' : 'Envoyer ma demande' }}
          </button>
          @if (!isSeller()) {
            <p class="seller-register__foot">Déjà vendeur ? <a routerLink="/login" [queryParams]="{ returnUrl: '/seller/shop' }">Se connecter</a></p>
          }
        </form>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .seller-register { width: min(100% - 2.5rem, 52rem); margin: 0 auto; padding: 2.5rem 0 3.5rem; display: grid; gap: 1.75rem; }
    .seller-register__intro h1 { margin: 0 0 .5rem; font-size: clamp(2rem, 4.5vw, 3rem); letter-spacing: -.03em; }
    .seller-register__intro p { margin: 0; color: var(--ink-soft); line-height: 1.6; }
    .seller-register__steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; margin: 1.25rem 0 0; padding: 0; list-style: none; }
    .seller-register__steps li { padding: .9rem 1rem; border-radius: var(--radius); background: var(--brand-pale); color: var(--brand-darker); font-size: .9rem; line-height: 1.45; }
    .seller-register__form { display: grid; gap: 1.75rem; padding: clamp(1.25rem, 3vw, 2rem); border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); }
    .account-fields { display: grid; gap: 1rem; margin: 0; padding: 0; border: 0; min-width: 0; }
    .account-fields .form-grid { align-items: start; }
    .account-fields legend { margin-bottom: .75rem; font-size: 1.1rem; font-weight: 800; }
    .seller-register__foot { margin: 0; color: var(--muted); font-size: .9rem; }
    .state-card { display: grid; gap: .75rem; justify-items: start; padding: 1.5rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
    .state-card h2, .state-card p { margin: 0; }
    @media (max-width: 680px) { .seller-register__steps { grid-template-columns: 1fr; } }
  `,
})
export class SellerRegisterPageComponent {
  protected readonly auth = inject(AuthService);
  private readonly sellers = inject(SellerProfileService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly isSeller = computed(() => this.auth.user()?.role === 'SELLER');
  protected readonly blockedRole = computed(() => {
    const role = this.auth.user()?.role;
    return role === 'CUSTOMER' ? 'client' : role === 'ADMIN' ? 'administrateur' : null;
  });

  protected readonly form = this.fb.group({
    account: this.fb.group(
      {
        firstName: ['', [Validators.required, Validators.maxLength(100)]],
        lastName: ['', [Validators.required, Validators.maxLength(100)]],
        email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
        password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: matchFieldsValidator('password', 'confirmPassword') },
    ),
    shop: createShopForm(this.fb),
  });

  constructor() {
    // Un vendeur déjà connecté ne remplit que la partie boutique.
    if (this.isSeller()) this.form.controls.account.disable();
  }

  protected submit() {
    this.error.set(null);
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }
    const shop = shopRequestFrom(this.form.controls.shop);
    this.submitting.set(true);

    const request$ = this.isSeller()
      ? this.sellers.request(shop)
      : (() => {
          const { email, password, firstName, lastName } = this.form.controls.account.getRawValue();
          return this.auth.register({ email, password, firstName, lastName, role: 'SELLER' }).pipe(
            switchMap(() => this.auth.login(email, password)),
            switchMap(() => this.sellers.request(shop)),
          );
        })();

    request$.subscribe({
      next: () => void this.router.navigateByUrl('/seller/shop'),
      error: (error: unknown) => {
        this.submitting.set(false);
        this.error.set(this.message(error));
      },
    });
  }

  private message(error: unknown) {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 409) return 'Un compte existe déjà avec cette adresse e-mail. Connectez-vous pour compléter votre boutique.';
      if (error.status === 400) return 'Certaines informations sont invalides. Vérifiez le formulaire.';
      if (error.status === 0) return 'Le serveur est injoignable. Réessayez dans un instant.';
    }
    return 'La demande n’a pas pu être envoyée. Réessayez.';
  }
}
