import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SellerProfileService, sellerStatusLabels, type SellerProfile } from '../core/seller-profile.service';
import { ShopFieldsComponent, createShopForm, shopRequestFrom } from '../shared/shop-fields.component';

type PageState = 'loading' | 'ready' | 'missing' | 'error';

/** Espace commerçant : statut de validation et fiche de la boutique. */
@Component({
  selector: 'app-seller-shop-page',
  imports: [ReactiveFormsModule, RouterLink, ShopFieldsComponent],
  template: `
    <section class="shop-page">
      <p class="eyebrow">Espace commerçant</p>
      <h1>Ma boutique</h1>

      @switch (state()) {
        @case ('loading') { <div class="state-card" role="status">Chargement de votre boutique…</div> }
        @case ('error') {
          <div class="state-card" role="alert">
            <p>Votre boutique n’a pas pu être chargée.</p>
            <button type="button" class="button button--secondary" (click)="load()">Réessayer</button>
          </div>
        }
        @case ('missing') {
          <p class="lead">Votre compte vendeur n’a pas encore de boutique. Décrivez-la pour l’envoyer en validation.</p>
        }
      }

      @if (profile(); as shop) {
        <div class="status status--{{ shop.status.toLowerCase() }}" role="status">
          <strong>{{ statusLabels[shop.status] }}</strong>
          @switch (shop.status) {
            @case ('PENDING') { <span>Un administrateur doit valider votre boutique avant que vous puissiez publier des offres.</span> }
            @case ('APPROVED') { <span>Vous pouvez publier vos offres. <a routerLink="/seller/offers">Gérer mes offres →</a></span> }
            @case ('SUSPENDED') { <span>Votre boutique est suspendue : vos offres ne sont plus visibles. Contactez l’équipe Barkaa.</span> }
          }
        </div>
      }

      @if (state() === 'ready' || state() === 'missing') {
        <form class="shop-form" [formGroup]="form" (ngSubmit)="save()" novalidate>
          <app-shop-fields [group]="form" />
          @if (profile()?.status === 'APPROVED') {
            <p class="note">Changer l’adresse ou la position ne remet pas votre boutique en attente. Changer le nom ou le téléphone nécessite une nouvelle validation.</p>
          }
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          @if (success()) { <p class="form-success" role="status">{{ success() }}</p> }
          <button class="button button--primary" type="submit" [disabled]="saving()">
            {{ saving() ? 'Enregistrement…' : state() === 'missing' ? 'Envoyer ma demande' : 'Enregistrer' }}
          </button>
        </form>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .shop-page { width: min(100% - 2.5rem, 52rem); margin: 0 auto; padding: 2.5rem 0 3.5rem; display: grid; gap: 1.25rem; }
    h1 { margin: 0; font-size: clamp(2rem, 4.5vw, 3rem); letter-spacing: -.03em; }
    .eyebrow { margin: 0; }
    .lead { margin: 0; color: var(--ink-soft); }
    .status { display: grid; gap: .25rem; padding: 1rem 1.2rem; border-radius: var(--radius); border: 1px solid; }
    .status--pending { border-color: #fcd34d; background: #fffbeb; color: #92400e; }
    .status--approved { border-color: var(--brand-soft); background: var(--brand-pale); color: var(--brand-darker); }
    .status--suspended { border-color: #fecaca; background: var(--danger-pale); color: #991b1b; }
    .status a { color: inherit; font-weight: 700; }
    .shop-form { display: grid; gap: 1.25rem; padding: clamp(1.25rem, 3vw, 2rem); border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); }
    .shop-form .button { justify-self: start; }
    .note { margin: 0; color: var(--muted); font-size: .85rem; }
    .state-card { display: grid; gap: .75rem; justify-items: start; padding: 1.25rem; border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
    .state-card p { margin: 0; }
  `,
})
export class SellerShopPageComponent implements OnInit {
  private readonly sellers = inject(SellerProfileService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly statusLabels = sellerStatusLabels;
  protected readonly state = signal<PageState>('loading');
  protected readonly profile = signal<SellerProfile | null>(null);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal<string | null>(null);
  protected readonly form = createShopForm(this.fb);

  ngOnInit() {
    this.load();
  }

  protected load() {
    this.state.set('loading');
    this.sellers.getMine().subscribe({
      next: (profile) => this.show(profile),
      error: (error: unknown) =>
        this.state.set(error instanceof HttpErrorResponse && error.status === 404 ? 'missing' : 'error'),
    });
  }

  protected save() {
    this.error.set(null);
    this.success.set(null);
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const shop = shopRequestFrom(this.form);
    const current = this.profile();
    // Seule la localisation a changé : on garde la validation existante.
    const locationOnly =
      current !== null && current.shopName === shop.shopName && (current.phone ?? '') === (shop.phone ?? '');
    const request$ = locationOnly
      ? this.sellers.updateLocation({ latitude: shop.latitude!, longitude: shop.longitude!, address: shop.address, city: shop.city })
      : this.sellers.request(shop);

    this.saving.set(true);
    request$.subscribe({
      next: (profile) => {
        this.saving.set(false);
        this.show(profile);
        this.success.set(
          profile.status === 'PENDING' ? 'Demande envoyée : un administrateur va examiner votre boutique.' : 'Boutique mise à jour.',
        );
      },
      error: () => {
        this.saving.set(false);
        this.error.set('L’enregistrement a échoué. Vérifiez les informations et réessayez.');
      },
    });
  }

  private show(profile: SellerProfile) {
    this.profile.set(profile);
    this.form.reset({
      shopName: profile.shopName,
      phone: profile.phone ?? '',
      address: profile.address ?? '',
      city: profile.city ?? '',
      latitude: profile.latitude,
      longitude: profile.longitude,
    });
    this.state.set('ready');
  }
}
