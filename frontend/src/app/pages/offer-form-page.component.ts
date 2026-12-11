import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { CatalogService } from '../core/catalog.service';
import type { Category, FulfillmentMethod } from '../core/models';
import { OfferInput, OfferStatus, SellerOffer, SellerOffersService } from '../core/seller-offers.service';
import {
  atLeastOneCheckedValidator,
  dateOrderValidator,
  futureDateValidator,
  minDiscountValidator,
} from '../core/validators';
import { DiscountPipe } from '../shared/pipes/discount.pipe';
import { TimeLeftPipe } from '../shared/pipes/time-left.pipe';

/** Date → valeur d'un <input type="datetime-local"> (heure locale). */
function toLocalInput(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

@Component({
  selector: 'app-offer-form-page',
  imports: [DecimalPipe, DiscountPipe, ReactiveFormsModule, RouterLink, TimeLeftPipe],
  template: `
    <section class="page">
      <a class="back-link" routerLink="/seller/offers">← Mes offres</a>
      <header class="page-header">
        <div>
          <p class="eyebrow">Espace vendeur</p>
          <h1>{{ offerId ? 'Modifier l’offre' : 'Nouvelle offre' }}</h1>
          <p>La remise doit être d’au moins 30 % : c’est la promesse Barkaa.</p>
        </div>
      </header>

      @if (loadingOffer()) {
        <div class="state-card" role="status"><span class="loader"></span>Chargement de l’offre…</div>
      } @else {
        <div class="layout">
          <form class="card form-card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <fieldset>
              <legend>Produit</legend>
              <div class="form-grid">
                <div class="field field--full">
                  <label for="offer-title">Titre</label>
                  <input id="offer-title" formControlName="title" placeholder="Ex. Panier de viennoiseries" />
                  @if (form.controls.title.touched && form.controls.title.invalid) {
                    <small class="field__error">Le titre est obligatoire (150 caractères max.).</small>
                  }
                </div>
                <div class="field">
                  <label for="offer-category">Catégorie</label>
                  <select id="offer-category" formControlName="categoryId">
                    <option value="" disabled>Choisir…</option>
                    @for (category of categories(); track category.id) {
                      <option [value]="category.id">{{ category.name }}</option>
                    }
                  </select>
                  @if (form.controls.categoryId.touched && form.controls.categoryId.invalid) {
                    <small class="field__error">Choisissez une catégorie.</small>
                  }
                </div>
                <div class="field">
                  <label for="offer-quantity">Quantité disponible</label>
                  <input id="offer-quantity" type="number" min="0" step="1" formControlName="quantity" />
                  @if (form.controls.quantity.touched && form.controls.quantity.invalid) {
                    <small class="field__error">Nombre entier positif requis.</small>
                  }
                </div>
                <div class="field field--full">
                  <label for="offer-description">Description <span class="optional">(facultatif)</span></label>
                  <textarea id="offer-description" rows="3" formControlName="description" placeholder="Contenu, conseils de conservation…"></textarea>
                </div>
              </div>
            </fieldset>

            <fieldset>
              <legend>Prix</legend>
              <div class="form-grid">
                <div class="field">
                  <label for="offer-original">Prix d’origine (TND)</label>
                  <input id="offer-original" type="number" min="0" step="0.1" formControlName="originalPrice" />
                </div>
                <div class="field">
                  <label for="offer-discounted">Prix Barkaa (TND)</label>
                  <input id="offer-discounted" type="number" min="0" step="0.1" formControlName="discountedPrice" />
                </div>
                @if (form.hasError('minDiscount')) {
                  <p class="field__error field--full" role="alert">
                    Remise actuelle : {{ form.getError('minDiscount').actual }} %. Il faut au moins {{ form.getError('minDiscount').required }} %.
                  </p>
                }
              </div>
            </fieldset>

            <fieldset>
              <legend>Disponibilité</legend>
              <div class="form-grid">
                <div class="field">
                  <label for="offer-starts">Début</label>
                  <input id="offer-starts" type="datetime-local" formControlName="startsAt" />
                </div>
                <div class="field">
                  <label for="offer-expires">Fin</label>
                  <input id="offer-expires" type="datetime-local" formControlName="expiresAt" />
                  @if (form.controls.expiresAt.hasError('pastDate')) {
                    <small class="field__error">La date de fin doit être dans le futur.</small>
                  }
                </div>
                @if (form.hasError('dateOrder')) {
                  <p class="field__error field--full" role="alert">La fin doit être après le début.</p>
                }
                <div class="field field--full" formGroupName="fulfillment">
                  <span class="field__label">Modes de réception</span>
                  <div class="checks">
                    <label class="check"><input type="checkbox" formControlName="pickup" /> Retrait en boutique</label>
                    <label class="check"><input type="checkbox" formControlName="delivery" /> Livraison</label>
                  </div>
                  @if (form.controls.fulfillment.hasError('noneSelected')) {
                    <small class="field__error">Choisissez au moins un mode.</small>
                  }
                </div>
                <div class="field">
                  <label for="offer-status">Statut</label>
                  <select id="offer-status" formControlName="status">
                    <option value="ACTIVE">Active (visible sur le marché)</option>
                    <option value="INACTIVE">Inactive (masquée)</option>
                  </select>
                </div>
              </div>
            </fieldset>

            @if (error()) {
              <p class="form-error" role="alert">{{ error() }}</p>
            }
            <div class="form-actions">
              <a class="button button--secondary" routerLink="/seller/offers">Annuler</a>
              <button class="button button--primary" type="submit" [disabled]="saving()">
                {{ saving() ? 'Enregistrement…' : offerId ? 'Enregistrer les modifications' : 'Publier l’offre' }}
              </button>
            </div>
          </form>

          <aside class="preview" aria-label="Aperçu de l’offre">
            <p class="eyebrow">Aperçu</p>
            <article class="card preview-card">
              <span class="preview-discount">-{{ preview() | discount }}%</span>
              <h2>{{ preview().title || 'Titre de l’offre' }}</h2>
              <p class="preview-meta">{{ categoryName() }} · {{ preview().expiresAt | timeLeft }}</p>
              <p class="preview-price">
                <strong>{{ preview().discountedPrice || 0 | number: '1.0-2' }} TND</strong>
                <del>{{ preview().originalPrice || 0 | number: '1.0-2' }} TND</del>
              </p>
              <p class="preview-meta">{{ preview().quantity || 0 }} unité(s) · {{ form.controls.status.value === 'ACTIVE' ? 'Visible' : 'Masquée' }}</p>
            </article>
          </aside>
        </div>
      }
    </section>
  `,
  styles: `
    .back-link { display: inline-block; margin-bottom: 1rem; color: var(--muted); font-size: .9rem; text-decoration: none; }
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) 20rem; gap: 2rem; align-items: start; }
    .form-card { padding: 1.75rem; }
    fieldset { margin: 0 0 1.75rem; padding: 0; border: 0; }
    legend { margin-bottom: 1rem; padding: 0; font-size: 1rem; font-weight: 700; }
    textarea { resize: vertical; }
    .optional { color: var(--muted); font-weight: 400; }
    .checks { display: flex; flex-wrap: wrap; gap: .75rem; }
    .check { display: inline-flex; align-items: center; gap: .5rem; padding: .6rem .9rem; border: 1px solid var(--line); border-radius: var(--radius-sm); cursor: pointer; font-size: .9rem; }
    .check input { width: auto; }
    .check:has(input:checked) { border-color: var(--brand); background: var(--brand-pale); }
    .form-actions { display: flex; justify-content: flex-end; gap: .75rem; padding-top: 1.25rem; border-top: 1px solid var(--line); }
    .preview { position: sticky; top: 6rem; }
    .preview-card { position: relative; padding: 1.5rem; }
    .preview-discount { display: inline-block; padding: .25rem .6rem; border-radius: var(--radius-full); background: var(--accent); color: #fff; font-size: .8rem; font-weight: 800; }
    .preview-card h2 { margin: .75rem 0 .3rem; font-size: 1.25rem; font-weight: 800; overflow-wrap: anywhere; }
    .preview-meta { margin: 0; color: var(--muted); font-size: .85rem; }
    .preview-price { display: flex; align-items: baseline; gap: .6rem; margin: 1rem 0 .5rem; }
    .preview-price strong { font-size: 1.6rem; font-weight: 800; }
    .preview-price del { color: var(--muted); }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } .preview { position: static; order: -1; } }
  `,
})
export class OfferFormPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly offers = inject(SellerOffersService);
  private readonly catalog = inject(CatalogService);
  private readonly fb = inject(FormBuilder).nonNullable;

  /** Paramètre de route :id (absent en création). */
  protected readonly offerId = this.route.snapshot.paramMap.get('id');
  protected readonly loadingOffer = signal(!!this.offerId);
  protected readonly saving = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly categories = toSignal(
    this.catalog.getCategories().pipe(catchError(() => of([] as Category[]))),
    { initialValue: [] as Category[] },
  );

  protected readonly form = this.fb.group(
    {
      title: ['', [Validators.required, Validators.maxLength(150)]],
      categoryId: ['', Validators.required],
      description: ['', Validators.maxLength(5000)],
      originalPrice: [0, [Validators.required, Validators.min(0.1)]],
      discountedPrice: [0, [Validators.required, Validators.min(0.1)]],
      quantity: [1, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
      startsAt: [toLocalInput(new Date()), Validators.required],
      expiresAt: [toLocalInput(new Date(Date.now() + 6 * 3_600_000)), [Validators.required, futureDateValidator()]],
      fulfillment: this.fb.group(
        { pickup: true, delivery: false },
        { validators: atLeastOneCheckedValidator() },
      ),
      status: this.fb.control<OfferStatus>('ACTIVE'),
    },
    { validators: [minDiscountValidator(30), dateOrderValidator('startsAt', 'expiresAt')] },
  );

  /** Valeur du formulaire en Signal, pour l'aperçu en direct. */
  protected readonly preview = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  protected categoryName() {
    return this.categories().find((category) => category.id === this.preview().categoryId)?.name ?? 'Catégorie';
  }

  ngOnInit() {
    if (!this.offerId) return;
    this.offers.getOne(this.offerId).subscribe({
      next: (offer) => {
        this.patch(offer);
        this.loadingOffer.set(false);
      },
      error: () => {
        this.error.set('Offre introuvable.');
        this.loadingOffer.set(false);
      },
    });
  }

  protected submit() {
    this.error.set(null);
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      this.error.set('Vérifiez les champs signalés.');
      return;
    }
    this.saving.set(true);
    const input = this.toInput();
    const request = this.offerId ? this.offers.update(this.offerId, input) : this.offers.create(input);
    request.subscribe({
      next: () => void this.router.navigate(['/seller/offers']),
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 403
            ? 'Votre profil vendeur doit être approuvé avant de publier.'
            : 'L’enregistrement a échoué. Vérifiez les données et réessayez.',
        );
      },
    });
  }

  private patch(offer: SellerOffer) {
    this.form.patchValue({
      title: offer.title,
      categoryId: offer.categoryId,
      description: offer.description ?? '',
      originalPrice: offer.originalPrice,
      discountedPrice: offer.discountedPrice,
      quantity: offer.quantity,
      startsAt: toLocalInput(new Date(offer.startsAt)),
      expiresAt: toLocalInput(new Date(offer.expiresAt)),
      fulfillment: {
        pickup: offer.fulfillmentMethods.includes('PICKUP'),
        delivery: offer.fulfillmentMethods.includes('DELIVERY'),
      },
      status: offer.status,
    });
  }

  private toInput(): OfferInput {
    const value = this.form.getRawValue();
    const methods: FulfillmentMethod[] = [];
    if (value.fulfillment.pickup) methods.push('PICKUP');
    if (value.fulfillment.delivery) methods.push('DELIVERY');
    return {
      title: value.title.trim(),
      categoryId: value.categoryId,
      description: value.description.trim() || undefined,
      originalPrice: Number(value.originalPrice),
      discountedPrice: Number(value.discountedPrice),
      quantity: Number(value.quantity),
      startsAt: new Date(value.startsAt).toISOString(),
      expiresAt: new Date(value.expiresAt).toISOString(),
      fulfillmentMethods: methods,
      status: value.status,
    };
  }
}
