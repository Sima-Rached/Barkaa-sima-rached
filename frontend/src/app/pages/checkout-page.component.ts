import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormControl, FormRecord, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { CartService } from '../core/cart.service';
import type { FulfillmentMethod } from '../core/models';
import { OrdersService, type CreateOrderRequest } from '../core/orders.service';

@Component({
  selector: 'app-checkout-page',
  imports: [DecimalPipe, ReactiveFormsModule, RouterLink],
  template: `
    <section class="checkout-page">
      <a class="back-link" routerLink="/cart">← Retour au panier</a>
      <h1>Finaliser la commande</h1>
      @if (cart.lines().length === 0) {
        <div class="state-card">
          <h2>Votre panier est vide</h2>
          <a class="button button--primary" routerLink="/marketplace">Revenir au marché</a>
        </div>
      } @else {
        <div class="checkout-layout">
          <form class="checkout-form" [formGroup]="form" (ngSubmit)="submit()">
            <div formGroupName="methods" class="method-groups">
              @for (group of cart.groups(); track group.sellerId) {
                <fieldset>
                  <legend>{{ group.shopName }} <small>{{ group.subtotal | number: '1.2-2' }} DT</small></legend>
                  @if (group.fulfillmentMethods.includes('PICKUP')) {
                    <label class="choice">
                      <input type="radio" [formControlName]="group.sellerId" value="PICKUP" />
                      <span><strong>Retrait en magasin</strong><small>Récupérez cette partie chez {{ group.shopName }}.</small></span>
                    </label>
                  }
                  @if (group.fulfillmentMethods.includes('DELIVERY')) {
                    <label class="choice">
                      <input type="radio" [formControlName]="group.sellerId" value="DELIVERY" />
                      <span><strong>Livraison</strong><small>Livrée à l’adresse indiquée ci-dessous.</small></span>
                    </label>
                  }
                </fieldset>
              }
            </div>

            @if (needsAddress()) {
              <label class="address-field" for="delivery-address">Adresse de livraison</label>
              <textarea
                id="delivery-address"
                rows="3"
                maxlength="500"
                formControlName="deliveryAddress"
                placeholder="Adresse complète"
                required
              ></textarea>
              @if (form.controls.deliveryAddress.touched && !form.controls.deliveryAddress.value.trim()) {
                <small class="field-error">L’adresse est obligatoire pour une livraison.</small>
              }
            }

            <div class="simulation-note">
              <strong>Paiement simulé — aucun débit réel.</strong>
              <p>Cette étape ne collecte aucune donnée bancaire. La commande sera enregistrée en attente de confirmation.</p>
              <label>
                <input type="checkbox" formControlName="simulationConfirmed" />
                Je confirme cette simulation de commande.
              </label>
            </div>

            @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
            <button class="button button--primary" type="submit" [disabled]="form.invalid || submitting()">
              {{ submitting() ? 'Enregistrement…' : cart.groups().length > 1 ? 'Confirmer les ' + cart.groups().length + ' commandes simulées' : 'Confirmer la commande simulée' }}
            </button>
          </form>

          <aside class="summary">
            <h2>Votre commande</h2>
            @for (group of cart.groups(); track group.sellerId) {
              <h3>{{ group.shopName }}</h3>
              @for (line of group.lines; track line.offer.id) {
                <p><span>{{ line.quantity }} × {{ line.offer.title }}</span><strong>{{ line.offer.discountedPrice * line.quantity | number: '1.2-2' }} DT</strong></p>
              }
            }
            @if (cart.groups().length > 1) {
              <small>{{ cart.groups().length }} commandes seront créées, une par commerçant.</small>
            }
            <div class="summary-total"><span>Total estimé</span><strong>{{ cart.subtotal() | number: '1.2-2' }} DT</strong></div>
            <small>Le serveur vérifie à nouveau le stock et le prix avant d’enregistrer la commande.</small>
          </aside>
        </div>
      }
    </section>
  `,
  styles: `
    :host { display: block; }
    .checkout-page { width: min(100% - 2.5rem, var(--container)); min-height: 32rem; margin: 0 auto; padding: 2.5rem 0 3rem; }
    h1 { margin: 0 0 1.5rem; font-size: clamp(2.2rem, 5vw, 3.5rem); letter-spacing: -.035em; }
    .back-link { display: inline-block; margin-bottom: 1.2rem; color: var(--green-dark); font-weight: 700; text-decoration: none; }
    .checkout-layout { display: grid; grid-template-columns: minmax(0, 1fr) 19rem; align-items: start; gap: 1.5rem; }
    .checkout-form, .summary, .state-card { padding: 1.25rem; border: 1.5px solid var(--cocoa); border-radius: var(--radius); background: var(--surface); }
    .checkout-form { display: grid; gap: 1rem; }
    fieldset { display: grid; gap: .65rem; margin: 0; padding: 0; border: 0; }
    .method-groups { display: grid; gap: 1.25rem; }
    legend { display: flex; width: 100%; justify-content: space-between; margin-bottom: .65rem; font-size: 1.1rem; font-weight: 800; }
    legend small { color: var(--muted); font-size: .85rem; font-weight: 600; }
    .summary h3 { margin: .3rem 0 -.3rem; font-size: .9rem; color: var(--ink-soft); }
    .choice { display: flex; align-items: flex-start; gap: .7rem; padding: .8rem; border: 1px solid var(--line); border-radius: var(--radius-sm); cursor: pointer; }
    .choice input { margin-top: .2rem; accent-color: var(--green); }
    .choice span { display: grid; gap: .25rem; }
    .choice small, .summary small { color: var(--muted); line-height: 1.5; }
    .address-field { margin-bottom: -.75rem; font-weight: 700; }
    textarea { width: 100%; padding: .7rem; border: 1px solid var(--line); border-radius: var(--radius-sm); font: inherit; resize: vertical; }
    .field-error, .form-error { color: var(--danger); font-size: .82rem; }
    .form-error { margin: 0; }
    .simulation-note { padding: .9rem; border-radius: var(--radius-sm); background: var(--surface-2); color: var(--ink-soft); }
    .simulation-note p { margin: .35rem 0 .75rem; font-size: .85rem; line-height: 1.5; }
    .simulation-note label { display: flex; align-items: center; gap: .5rem; font-size: .85rem; }
    .simulation-note input { accent-color: var(--green); }
    .summary { display: grid; gap: .85rem; }
    .summary h2 { margin: 0; font-size: 1.15rem; }
    .summary p, .summary-total { display: flex; justify-content: space-between; gap: .75rem; margin: 0; font-size: .88rem; }
    .summary-total { padding-top: .8rem; border-top: 1px solid var(--line); font-size: 1rem; }
    .summary small { font-size: .78rem; }
    .state-card { display: grid; min-height: 16rem; place-items: center; align-content: center; gap: .75rem; text-align: center; }
    .state-card h2 { margin: 0; }
    @media (max-width: 760px) { .checkout-layout { grid-template-columns: 1fr; } }
    @media (max-width: 480px) { .checkout-page { width: min(100% - 2.5rem, var(--container)); } }
  `,
})
export class CheckoutPageComponent implements OnInit {
  protected readonly cart = inject(CartService);
  private readonly orders = inject(OrdersService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  /** Un mode de réception par commerçant (clé = sellerId). */
  private readonly methods = new FormRecord<FormControl<FulfillmentMethod>>(
    Object.fromEntries(
      this.cart.groups().map((group) => [
        group.sellerId,
        this.formBuilder.control<FulfillmentMethod>(
          group.fulfillmentMethods.includes('PICKUP') ? 'PICKUP' : 'DELIVERY',
          Validators.required,
        ),
      ]),
    ),
  );
  protected readonly form = this.formBuilder.group({
    methods: this.methods,
    deliveryAddress: this.formBuilder.control('', Validators.maxLength(500)),
    simulationConfirmed: this.formBuilder.control(false, Validators.requiredTrue),
  });
  private readonly methodValues = toSignal(this.methods.valueChanges, { initialValue: this.methods.getRawValue() });
  protected readonly needsAddress = computed(() => Object.values(this.methodValues()).includes('DELIVERY'));

  ngOnInit() {
    this.methods.valueChanges
      .pipe(startWith(this.methods.getRawValue()), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const address = this.form.controls.deliveryAddress;
        address.setValidators(
          this.hasDelivery()
            ? [Validators.required, Validators.maxLength(500)]
            : [Validators.maxLength(500)],
        );
        address.updateValueAndValidity({ emitEvent: false });
      });
  }

  private hasDelivery() {
    return Object.values(this.methods.getRawValue()).includes('DELIVERY');
  }

  protected submit() {
    if (this.submitting() || this.cart.lines().length === 0) {
      return;
    }
    if (this.cart.lines().some((line) => this.cart.isExpired(line.offer))) {
      this.error.set('Une offre est terminée. Retirez-la du panier avant de commander.');
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { methods, deliveryAddress } = this.form.getRawValue();
    const address = deliveryAddress.trim();
    if (this.hasDelivery() && !address) {
      this.form.controls.deliveryAddress.markAsTouched();
      return;
    }

    const requests: CreateOrderRequest[] = this.cart.groups().map((group) => {
      const fulfillmentMethod = methods[group.sellerId];
      return {
        fulfillmentMethod,
        ...(fulfillmentMethod === 'DELIVERY' ? { deliveryAddress: address } : {}),
        items: group.lines.map(({ offer, quantity }) => ({ offerId: offer.id, quantity })),
      };
    });

    this.error.set(null);
    this.submitting.set(true);
    this.orders.checkout(requests).subscribe({
      next: () => {
        this.cart.clear();
        void this.router.navigateByUrl('/orders');
      },
      error: (error: unknown) => {
        this.error.set(
          error instanceof HttpErrorResponse && typeof error.error?.error === 'string'
            ? error.error.error
            : 'La commande n’a pas pu être enregistrée. Vérifiez le stock et réessayez.',
        );
        this.submitting.set(false);
      },
      complete: () => this.submitting.set(false),
    });
  }
}
