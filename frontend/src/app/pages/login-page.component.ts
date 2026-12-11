import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth">
      <div class="auth__form">
        <p class="eyebrow">Ravi de vous revoir</p>
        <h1>Connexion</h1>
        <p class="auth__intro">Connectez-vous pour retrouver votre espace Barkaa.</p>
        <form class="auth__fields" [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label for="email">Adresse e-mail</label>
            <input id="email" type="email" autocomplete="email" formControlName="email" placeholder="vous@exemple.tn" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <small class="field__error">Saisissez une adresse e-mail valide.</small>
            }
          </div>
          <div class="field">
            <label for="password">Mot de passe</label>
            <input id="password" type="password" autocomplete="current-password" formControlName="password" placeholder="Votre mot de passe" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <small class="field__error">Le mot de passe est obligatoire.</small>
            }
          </div>
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          <button class="button button--primary button--lg" type="submit" [disabled]="form.invalid || submitting()">
            {{ submitting() ? 'Connexion…' : 'Se connecter' }}
          </button>
        </form>
        <p class="auth__foot">Pas encore de compte ? <a routerLink="/register">Créer un compte</a></p>
      </div>
      <aside class="auth__aside" aria-hidden="true">
        <img src="/images/landing/market-bag.webp" alt="" />
        <h2>Les bons produits vous attendent.</h2>
        <ul>
          <li>Offres du jour près de chez vous</li>
          <li>Historique de vos commandes</li>
          <li>Moins de gaspillage alimentaire</li>
        </ul>
      </aside>
    </section>
  `,
})
export class LoginPageComponent {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = this.formBuilder.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected submit() {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.error.set(null);
    this.submitting.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const destination =
          returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
            ? returnUrl
            : this.auth.user()?.role === 'ADMIN' ? '/admin' : '/account';
        void this.router.navigateByUrl(destination);
      },
      error: (error: unknown) => {
        this.error.set(
          error instanceof Error ? error.message : 'La connexion a échoué. Réessayez.',
        );
        this.submitting.set(false);
      },
      complete: () => this.submitting.set(false),
    });
  }
}
