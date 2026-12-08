import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="login-page">
      <div class="login-card">
        <p class="eyebrow">Ravi de vous revoir</p>
        <h1>Connexion</h1>
        <p class="intro">Connectez-vous pour retrouver votre espace Barkaa.</p>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label for="email">Adresse e-mail</label>
          <input id="email" type="email" autocomplete="email" formControlName="email" placeholder="vous@exemple.tn" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <small class="field-error">Saisissez une adresse e-mail valide.</small>
          }
          <label for="password">Mot de passe</label>
          <input id="password" type="password" autocomplete="current-password" formControlName="password" placeholder="Votre mot de passe" />
          @if (form.controls.password.touched && form.controls.password.invalid) {
            <small class="field-error">Le mot de passe est obligatoire.</small>
          }
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          <button class="button" type="submit" [disabled]="form.invalid || submitting()">
            {{ submitting() ? 'Connexion…' : 'Se connecter' }}
          </button>
        </form>
        <p class="login-card__foot">Pas encore de compte ? <a routerLink="/register">Créer un compte</a></p>
        <a class="back-link" routerLink="/marketplace">← Retour au marché</a>
      </div>
      <aside class="login-aside">
        <span aria-hidden="true">🥬</span>
        <p>Les bons produits<br /><em>vous attendent.</em></p>
        <small>Ensemble, faisons la différence contre le gaspillage alimentaire.</small>
      </aside>
    </section>
  `,
  styles: `
    :host { display: block; }
    .login-page { width: min(100% - 3rem, 68rem); display: grid; grid-template-columns: 1fr .85fr; overflow: hidden; margin: 3.5rem auto 1rem; border: 1px solid var(--line); border-radius: 1.25rem; background: white; box-shadow: var(--shadow); }
    .login-card { padding: clamp(2rem, 6vw, 4rem); }
    .eyebrow { margin: 0 0 .65rem; color: var(--green); font-size: .78rem; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; }
    h1 { margin: 0; font-size: 2.6rem; letter-spacing: -.06em; }
    .intro { margin: .6rem 0 1.7rem; color: var(--muted); line-height: 1.5; }
    form { display: grid; gap: .55rem; }
    label { margin-top: .55rem; color: var(--ink-soft); font-size: .88rem; font-weight: 700; }
    input { height: 3rem; padding: 0 .85rem; border: 1px solid var(--line); border-radius: .6rem; background: #fff; outline-color: #9dbc9c; }
    .field-error, .form-error { color: #a44337; font-size: .8rem; }
    .form-error { margin: .35rem 0; }
    .button { display: inline-flex; min-height: 3rem; align-items: center; justify-content: center; margin-top: .65rem; border: 0; border-radius: .65rem; background: var(--green); color: white; font-weight: 750; cursor: pointer; }
    .button:hover:not(:disabled) { background: var(--green-dark); }
    .button:disabled { opacity: .5; cursor: not-allowed; }
    .login-card__foot { margin: 1.3rem 0 .75rem; color: var(--muted); font-size: .82rem; }
    .login-card__foot a { color: var(--green-dark); font-weight: 750; }
    .back-link { color: var(--green-dark); font-size: .85rem; font-weight: 700; text-decoration: none; }
    .login-aside { display: flex; align-items: center; justify-content: center; flex-direction: column; padding: 2rem; background: linear-gradient(145deg, #edf3e6, #dce9d5); text-align: center; }
    .login-aside > span { font-size: 6rem; filter: drop-shadow(0 .8rem .7rem rgb(35 55 38 / 12%)); }
    .login-aside p { margin: 1rem 0 .75rem; font-size: 2.4rem; font-weight: 800; letter-spacing: -.06em; line-height: 1.05; }
    .login-aside em { color: var(--green); font-style: normal; }
    .login-aside small { max-width: 18rem; color: var(--ink-soft); line-height: 1.55; }
    @media (max-width: 700px) { .login-page { grid-template-columns: 1fr; margin-top: 2rem; } .login-aside { display: none; } }
    @media (max-width: 480px) { .login-page { width: min(100% - 2rem, 68rem); } }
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
          returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : '/account';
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
