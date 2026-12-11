import { Component, input } from '@angular/core';
import { FormControl, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import type { ShopRequest } from '../core/seller-profile.service';
import { LocationPickerComponent, type PickedLocation } from './location-picker.component';

export type ShopForm = FormGroup<{
  shopName: FormControl<string>;
  phone: FormControl<string>;
  address: FormControl<string>;
  city: FormControl<string>;
  latitude: FormControl<number | null>;
  longitude: FormControl<number | null>;
}>;

export function createShopForm(fb: NonNullableFormBuilder): ShopForm {
  return fb.group({
    shopName: fb.control('', [Validators.required, Validators.maxLength(150)]),
    phone: fb.control('', [Validators.maxLength(30), Validators.pattern(/^[+\d\s().-]*$/)]),
    address: fb.control('', [Validators.required, Validators.maxLength(500)]),
    // La ville est exigée par l’administrateur pour valider la boutique.
    city: fb.control('', [Validators.required, Validators.maxLength(100)]),
    latitude: new FormControl<number | null>(null, Validators.required),
    longitude: new FormControl<number | null>(null, Validators.required),
  });
}

/** Valeurs du formulaire au format attendu par POST /api/sellers/request. */
export function shopRequestFrom(form: ShopForm): ShopRequest {
  const { shopName, phone, address, city, latitude, longitude } = form.getRawValue();
  return {
    shopName: shopName.trim(),
    ...(phone.trim() ? { phone: phone.trim() } : {}),
    address: address.trim(),
    city: city.trim(),
    ...(latitude !== null && longitude !== null ? { latitude, longitude } : {}),
  };
}

@Component({
  selector: 'app-shop-fields',
  imports: [ReactiveFormsModule, LocationPickerComponent],
  template: `
    <fieldset class="shop-fields" [formGroup]="group()">
      <legend>Votre boutique</legend>
      <div class="field">
        <label for="shop-name">Nom du commerce</label>
        <input id="shop-name" formControlName="shopName" autocomplete="organization" placeholder="Boulangerie du Lac" />
        @if (invalid('shopName')) { <small class="field__error">Le nom du commerce est obligatoire.</small> }
      </div>
      <div class="form-grid">
        <div class="field">
          <label for="shop-city">Ville</label>
          <input id="shop-city" formControlName="city" autocomplete="address-level2" placeholder="Tunis" />
          @if (invalid('city')) { <small class="field__error">La ville est obligatoire.</small> }
        </div>
        <div class="field">
          <label for="shop-phone">Téléphone <span class="optional">(facultatif)</span></label>
          <input id="shop-phone" type="tel" formControlName="phone" autocomplete="tel" placeholder="+216 …" />
          @if (invalid('phone')) { <small class="field__error">Numéro invalide.</small> }
        </div>
      </div>
      <div class="field">
        <label for="shop-address">Adresse</label>
        <input id="shop-address" formControlName="address" autocomplete="street-address" placeholder="12 rue du Lac, Les Berges du Lac" />
        @if (invalid('address')) { <small class="field__error">L’adresse est obligatoire.</small> }
      </div>
      <div class="field">
        <span class="field__label">Position sur la carte</span>
        <app-location-picker [value]="location()" (picked)="setLocation($event)" />
        @if (invalid('latitude')) {
          <small class="field__error">Placez votre boutique sur la carte : elle permet aux clients proches de vous trouver.</small>
        }
      </div>
    </fieldset>
  `,
  styles: `
    :host { display: block; }
    .shop-fields { display: grid; gap: 1rem; margin: 0; padding: 0; border: 0; min-width: 0; }
    legend { margin-bottom: .75rem; font-size: 1.1rem; font-weight: 800; }
    .field__label { font-weight: 600; font-size: .9rem; }
    .optional { color: var(--muted); font-weight: 400; }
  `,
})
export class ShopFieldsComponent {
  readonly group = input.required<ShopForm>();

  protected location(): PickedLocation | null {
    const { latitude, longitude } = this.group().getRawValue();
    return latitude !== null && longitude !== null ? { latitude, longitude } : null;
  }

  protected setLocation(point: PickedLocation) {
    this.group().patchValue(point);
    this.group().controls.latitude.markAsTouched();
  }

  protected invalid(name: keyof ShopForm['controls']) {
    const control = this.group().controls[name];
    return control.touched && control.invalid;
  }
}
