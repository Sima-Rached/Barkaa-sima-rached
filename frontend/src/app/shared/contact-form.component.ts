import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ContactService } from '../core/contact.service';

const SUBJECT_SUGGESTIONS = [
  'Question sur une offre',
  'Problème avec une commande',
  'Devenir vendeur partenaire',
  'Suggestion',
];

@Component({
  selector: 'app-contact-form',
  imports: [ReactiveFormsModule],
  template: `
    <section class="contact-card" id="contact" aria-labelledby="contact-title">
      @if (success(); as message) {
        <div class="contact-done" role="status">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="m7.5 12.5 3 3 6-6.5"></path></svg>
          <h2 id="contact-title">Message envoyé</h2>
          <p class="contact-success">{{ message }}</p>
          <button type="button" class="contact-secondary" (click)="success.set(null)">Envoyer un autre message</button>
        </div>
      } @else {
        <h2 id="contact-title">Envoyez-nous un message</h2>
        <p class="contact-lead">Les champs marqués d’un astérisque sont obligatoires.</p>
        <form class="contact-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="contact-fields">
            <label for="contact-name"><span class="contact-label">Nom complet <span aria-hidden="true">*</span></span>
              <input id="contact-name" formControlName="name" autocomplete="name" required
                [attr.aria-invalid]="invalid('name')" aria-describedby="contact-name-error" />
              <small id="contact-name-error" class="contact-field-error">@if (invalid('name')) { Indiquez votre nom. }</small>
            </label>
            <label for="contact-email"><span class="contact-label">Adresse e-mail <span aria-hidden="true">*</span></span>
              <input id="contact-email" type="email" formControlName="email" autocomplete="email" required
                [attr.aria-invalid]="invalid('email')" aria-describedby="contact-email-error" />
              <small id="contact-email-error" class="contact-field-error">@if (invalid('email')) { Saisissez une adresse e-mail valide. }</small>
            </label>
          </div>
          <label for="contact-subject"><span class="contact-label">Sujet <span aria-hidden="true">*</span></span>
            <input id="contact-subject" formControlName="subject" required
              [attr.aria-invalid]="invalid('subject')" aria-describedby="contact-subject-error" />
            <small id="contact-subject-error" class="contact-field-error">@if (invalid('subject')) { Indiquez un sujet. }</small>
          </label>
          <div class="contact-chips" role="group" aria-label="Sujets fréquents">
            @for (suggestion of suggestions; track suggestion) {
              <button type="button" class="contact-chip" [class.is-active]="form.controls.subject.value === suggestion" (click)="pickSubject(suggestion)">{{ suggestion }}</button>
            }
          </div>
          <label for="contact-message"><span class="contact-label">Votre message <span aria-hidden="true">*</span></span>
            <textarea id="contact-message" rows="6" formControlName="message" required
              [attr.aria-invalid]="invalid('message')" aria-describedby="contact-message-error"></textarea>
            <small id="contact-message-error" class="contact-field-error">@if (invalid('message')) { Votre message doit contenir au moins 10 caractères. }</small>
          </label>
          @if (error()) { <p class="contact-error" role="alert">{{ error() }}</p> }
          <button type="submit" class="contact-submit" [disabled]="sending()">
            {{ sending() ? 'Envoi…' : 'Envoyer le message' }}
          </button>
        </form>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .contact-card { padding: clamp(1.25rem, 3vw, 2.25rem); border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); box-shadow: var(--shadow); }
    h2 { margin: 0; font-size: clamp(1.35rem, 2.4vw, 1.8rem); }
    .contact-lead { margin: .3rem 0 1.25rem; color: var(--muted); font-size: .88rem; }
    .contact-form { display: grid; gap: 1rem; }
    .contact-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .contact-form label { display: grid; gap: .35rem; color: var(--ink-soft); font-size: .85rem; font-weight: 700; }
    .contact-label span { color: var(--discount-brick); }
    .contact-form input, .contact-form textarea { width: 100%; min-height: 2.9rem; padding: .65rem .8rem; border: 1px solid var(--line); border-radius: var(--radius-sm); background: var(--surface); color: var(--ink); font: inherit; font-weight: 400; }
    .contact-form input:focus-visible, .contact-form textarea:focus-visible { outline: 2px solid var(--hero-green); outline-offset: 1px; }
    .contact-form [aria-invalid="true"] { border-color: var(--discount-brick); }
    .contact-form textarea { min-height: 9rem; resize: vertical; }
    .contact-field-error { min-height: 1rem; color: var(--discount-brick); font-size: .76rem; font-weight: 600; }
    .contact-chips { display: flex; flex-wrap: wrap; gap: .5rem; margin-block: -.4rem; }
    .contact-chip { min-height: 2.2rem; padding: .3rem .8rem; border: 1px solid var(--line); border-radius: 999px; background: var(--green-pale); color: var(--green-dark); font: inherit; font-size: .8rem; cursor: pointer; }
    .contact-chip:hover, .contact-chip.is-active { border-color: var(--hero-green); background: var(--hero-green); color: white; }
    .contact-submit, .contact-secondary { min-height: 3rem; justify-self: start; padding-inline: 1.4rem; border: 0; border-radius: var(--radius-sm); background: var(--hero-green); color: white; font: inherit; font-weight: 750; cursor: pointer; }
    .contact-submit:hover, .contact-secondary:hover { background: var(--green-dark); }
    .contact-submit:disabled { opacity: .55; cursor: wait; }
    .contact-error { margin: 0; color: var(--discount-brick); font-size: .88rem; }
    .contact-done { display: grid; justify-items: center; gap: .6rem; padding-block: 2rem; text-align: center; }
    .contact-done svg { width: 4rem; fill: none; stroke: var(--green); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
    .contact-success { margin: 0 0 .6rem; color: var(--green-dark); }
    @media (max-width: 560px) { .contact-fields { grid-template-columns: 1fr; } .contact-submit { width: 100%; } }
  `,
})
export class ContactFormComponent {
  private readonly contact = inject(ContactService);
  private readonly formBuilder = inject(FormBuilder).nonNullable;
  protected readonly suggestions = SUBJECT_SUGGESTIONS;
  protected readonly sending = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);
  protected readonly form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    subject: ['', [Validators.required, Validators.maxLength(200)]],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(5000)]],
  });

  protected invalid(name: 'name' | 'email' | 'subject' | 'message') {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  protected pickSubject(subject: string) {
    this.form.controls.subject.setValue(subject);
    this.form.controls.subject.markAsDirty();
  }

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
      error: (error: unknown) => {
        this.error.set(
          error instanceof Error ? error.message : 'Le message n’a pas pu être envoyé. Réessayez.',
        );
        this.sending.set(false);
      },
      complete: () => this.sending.set(false),
    });
  }
}
