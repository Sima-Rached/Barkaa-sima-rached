import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { matchFieldsValidator } from '../core/validators';

@Component({
  selector: 'app-register-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth">
      <div class="auth__form">
        <p class="eyebrow">Rejoindre Barkaa</p>
        <h1>Créer un compte</h1>
        <p class="auth__intro">Créez votre espace pour réserver les bonnes offres près de chez vous.</p>

        <form class="auth__fields" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="form-grid">
            <div class="field">
              <label for="first-name">Prénom</label>
              <input id="first-name" formControlName="firstName" autocomplete="given-name" />
            </div>
            <div class="field">
              <label for="last-name">Nom</label>
              <input id="last-name" formControlName="lastName" autocomplete="family-name" />
            </div>
          </div>
          <div class="field">
            <label for="register-email">Adresse e-mail</label>
            <input id="register-email" type="email" formControlName="email" autocomplete="email" placeholder="vous@exemple.tn" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <small class="field__error">Saisissez une adresse e-mail valide.</small>
            }
          </div>
          <div class="field">
            <label for="register-password">Mot de passe</label>
            <input id="register-password" type="password" formControlName="password" autocomplete="new-password" />
            <small class="field__hint">8 caractères minimum, stocké sous forme de hachage sécurisé.</small>
          </div>
          <div class="field">
            <label for="confirm-password">Confirmer le mot de passe</label>
            <input
              id="confirm-password"
              type="password"
              formControlName="confirmPassword"
              autocomplete="new-password"
              [class.is-invalid]="form.controls.confirmPassword.touched && form.hasError('fieldsMismatch')"
            />
            @if (form.controls.confirmPassword.touched && form.hasError('fieldsMismatch')) {
              <small class="field__error">Les mots de passe ne correspondent pas.</small>
            }
          </div>
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          <button class="button button--primary button--lg" type="submit" [disabled]="form.invalid || submitting()">
            {{ submitting() ? 'Création…' : 'Créer mon compte' }}
          </button>
        </form>

        <p class="auth__foot">Vous avez déjà un compte ? <a routerLink="/login">Se connecter</a></p>
        <p class="auth__foot">Vous êtes commerçant ? <a routerLink="/devenir-vendeur">Créer un compte vendeur</a></p>
      </div>
      <aside class="auth__aside" aria-hidden="true">
        <img src="/images/landing/market-bag.webp" alt="" />
        <h2>Économisez en sauvant des produits frais.</h2>
        <ul>
          <li>Au moins 30 % de remise</li>
          <li>Retrait ou livraison</li>
          <li>Commerces de votre quartier</li>
        </ul>
      </aside>
    </section>
  `,
})
export class RegisterPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder).nonNullable;
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = this.formBuilder.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(72)]],
    confirmPassword: ['', Validators.required],
  }, { validators: matchFieldsValidator('password', 'confirmPassword') });

  protected submit() {
    this.error.set(null);
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    // La concordance des mots de passe est garantie par matchFieldsValidator.
    const { email, password, firstName, lastName } = this.form.getRawValue();

    this.submitting.set(true);
    this.auth.register({ email, password, firstName, lastName, role: 'CUSTOMER' }).subscribe({
      next: () => {
        this.auth.login(email, password).subscribe({
          next: () => void this.router.navigateByUrl('/account'),
          error: (error: unknown) => {
            this.error.set('Votre compte a été créé. La connexion automatique a échoué; connectez-vous pour continuer.');
            this.submitting.set(false);
          },
          complete: () => this.submitting.set(false),
        });
      },
      error: (error: unknown) => {
        this.error.set(error instanceof Error ? error.message : 'La création du compte a échoué.');
        this.submitting.set(false);
      },
    });
  }
}
