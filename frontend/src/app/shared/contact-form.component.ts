import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../core/contact.service';

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule],
  template: `
    <section class="contact-section" id="contact" aria-labelledby="contact-title">
      <div class="contact-intro">
        <p class="contact-eyebrow">Nous contacter</p>
        <h2 id="contact-title">Une question ? Écrivez-nous.</h2>
        <p>Envoyez un message à l’équipe Barkaa. Les champs marqués d’un astérisque sont obligatoires.</p>
      </div>
      <form class="contact-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="contact-fields">
          <label for="contact-name">Nom complet <span aria-hidden="true">*</span>
            <input id="contact-name" formControlName="name" autocomplete="name" required />
          </label>
          <label for="contact-email">Adresse e-mail <span aria-hidden="true">*</span>
            <input id="contact-email" type="email" formControlName="email" autocomplete="email" required />
          </label>
        </div>
        <label for="contact-subject">Sujet <span aria-hidden="true">*</span>
          <input id="contact-subject" formControlName="subject" required />
        </label>
        <label for="contact-message">Votre message <span aria-hidden="true">*</span>
          <textarea id="contact-message" rows="5" formControlName="message" required></textarea>
        </label>
        @if (error()) { <p class="contact-error" role="alert">{{ error() }}</p> }
        @if (success()) { <p class="contact-success" role="status">{{ success() }}</p> }
        <button type="submit" [disabled]="form.invalid || sending()">
          {{ sending() ? 'Envoi…' : 'Envoyer le message' }}
        </button>
      </form>
    </section>
  `,
  styles: `
    :host { display: block; }
    .contact-section { display: grid; grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); gap: clamp(1.5rem, 5vw, 4rem); margin-block: 3rem 1rem; padding: clamp(1.25rem, 4vw, 2.5rem); border: 1px solid var(--line); border-radius: 1rem; background: #f7f4ec; }
    .contact-eyebrow { margin: 0 0 .45rem; color: var(--green); font-size: .76rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; }
    .contact-intro h2 { margin: 0; font-size: clamp(1.6rem, 3vw, 2.3rem); line-height: 1.1; }
    .contact-intro > p:last-child { max-width: 24rem; color: var(--muted); line-height: 1.55; }
    .contact-form { display: grid; gap: .75rem; }
    .contact-fields { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; }
    .contact-form label { display: grid; gap: .35rem; color: var(--ink-soft); font-size: .83rem; font-weight: 700; }
    .contact-form label span { color: var(--discount-brick); }
    .contact-form input, .contact-form textarea { width: 100%; min-height: 2.8rem; padding: .65rem .75rem; border: 1px solid #c8c8bc; border-radius: .45rem; background: white; color: var(--ink); font: inherit; }
    .contact-form textarea { min-height: 8rem; resize: vertical; }
    .contact-form button { min-height: 2.9rem; justify-self: start; padding-inline: 1rem; border: 0; border-radius: .45rem; background: var(--hero-green); color: white; font-weight: 750; cursor: pointer; }
    .contact-form button:disabled { opacity: .55; cursor: not-allowed; }
    .contact-error, .contact-success { margin: 0; font-size: .85rem; }
    .contact-error { color: var(--discount-brick); }
    .contact-success { color: var(--green-dark); }
    @media (max-width: 700px) { .contact-section { grid-template-columns: 1fr; } }
    @media (max-width: 480px) { .contact-fields { grid-template-columns: 1fr; } .contact-form button { width: 100%; } }
  `,
})
export class ContactFormComponent {
  private readonly contact = inject(ContactService);
  private readonly formBuilder = inject(FormBuilder).nonNullable;
  protected readonly sending = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);
  protected readonly form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    subject: ['', [Validators.required, Validators.maxLength(200)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(5000)]],
  });

  protected submit() {
    if (this.form.invalid || this.sending()) {
      this.form.markAllAsTouched();
      return;
    }

    this.error.set(null);
    this.success.set(null);
    this.sending.set(true);
    this.contact.sendMessage(this.form.getRawValue()).subscribe({
      next: (result) => {
        this.success.set(result.message);
        this.form.reset({ name: '', email: '', subject: '', message: '' });
      },
      error: (error: unknown) => this.error.set(
        error instanceof Error ? error.message : 'Le message n’a pas pu être envoyé. Réessayez.',
      ),
      complete: () => this.sending.set(false),
    });
  }
}
