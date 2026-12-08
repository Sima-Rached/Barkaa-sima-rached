import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-register-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="register-page">
      <div class="register-card">
        <p class="eyebrow">Rejoindre Barkaa</p>
        <h1>Créer un compte</h1>
        <p class="intro">Créez votre espace pour retrouver les bonnes offres près de chez vous.</p>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="name-fields">
            <label for="first-name">Prénom</label>
            <input id="first-name" formControlName="firstName" autocomplete="given-name" />
            <label for="last-name">Nom</label>
            <input id="last-name" formControlName="lastName" autocomplete="family-name" />
          </div>
          <label for="register-email">Adresse e-mail</label>
          <input id="register-email" type="email" formControlName="email" autocomplete="email" placeholder="vous@exemple.tn" />
          <label for="register-password">Mot de passe</label>
          <input id="register-password" type="password" formControlName="password" autocomplete="new-password" />
          <small class="password-note">8 caractères minimum. Votre mot de passe est stocké sous forme de hachage sécurisé et n’est jamais affiché.</small>
          <label for="confirm-password">Confirmer le mot de passe</label>
          <input id="confirm-password" type="password" formControlName="confirmPassword" autocomplete="new-password" />
          @if (form.controls.confirmPassword.touched && form.controls.password.value !== form.controls.confirmPassword.value) {
            <small class="field-error">Les mots de passe ne correspondent pas.</small>
          }
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          <button class="button" type="submit" [disabled]="form.invalid || submitting()">
            {{ submitting() ? 'Création…' : 'Créer mon compte' }}
          </button>
        </form>

        <p class="register-foot">Vous avez déjà un compte ? <a routerLink="/login">Se connecter</a></p>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .register-page { width: min(100% - 2rem, 38rem); margin: 2rem auto; }
    .register-card { padding: clamp(1.25rem, 5vw, 2.5rem); border: 1px solid var(--line); border-radius: 1rem; background: white; }
    .eyebrow { margin: 0 0 .55rem; color: var(--green); font-size: .78rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
    h1 { margin: 0; font-size: clamp(2rem, 6vw, 2.8rem); letter-spacing: -.05em; }
    .intro { margin: .55rem 0 1.4rem; color: var(--muted); line-height: 1.5; }
    form { display: grid; gap: .55rem; }
    label { margin-top: .35rem; font-size: .87rem; font-weight: 700; }
    input { width: 100%; min-height: 2.9rem; padding: 0 .75rem; border: 1px solid var(--line); border-radius: .55rem; background: white; }
    .name-fields { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem .75rem; }
    .name-fields label:nth-of-type(2) { grid-column: 2; grid-row: 1; }
    .name-fields input:nth-of-type(2) { grid-column: 2; grid-row: 2; }
    .password-note, .field-error { color: var(--muted); font-size: .76rem; line-height: 1.45; }
    .field-error, .form-error { color: #a44337; }
    .form-error { margin: .25rem 0; }
    .button { min-height: 2.9rem; margin-top: .5rem; border: 0; border-radius: .55rem; background: var(--green); color: white; font-weight: 750; cursor: pointer; }
    .button:disabled { opacity: .55; cursor: not-allowed; }
    .register-foot { margin: 1rem 0 0; color: var(--muted); font-size: .85rem; }
    .register-foot a { color: var(--green-dark); font-weight: 750; }
    @media (max-width: 430px) { .name-fields { grid-template-columns: 1fr; } .name-fields label:nth-of-type(2), .name-fields input:nth-of-type(2) { grid-column: auto; grid-row: auto; } }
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
  });

  protected submit() {
    this.error.set(null);
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password, confirmPassword, firstName, lastName } = this.form.getRawValue();
    if (password !== confirmPassword) {
      this.error.set('Les mots de passe ne correspondent pas.');
      return;
    }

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
