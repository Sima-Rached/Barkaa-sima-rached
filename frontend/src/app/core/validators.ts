import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validateur de groupe : deux champs doivent contenir la même valeur.
 * Erreur posée sur le groupe : { fieldsMismatch: true }.
 * Usage : group({...}, { validators: matchFieldsValidator('password', 'confirmPassword') })
 */
export function matchFieldsValidator(field: string, confirmation: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const value = group.get(field)?.value;
    const confirm = group.get(confirmation)?.value;
    if (!confirm) return null;
    return value === confirm ? null : { fieldsMismatch: true };
  };
}

/**
 * Validateur de groupe : le prix réduit doit offrir au moins `minPercent` % de remise
 * (règle métier Barkaa : 30 %, aussi vérifiée par l'API).
 * Erreur : { minDiscount: { required: 30, actual: 20 } }.
 */
export function minDiscountValidator(
  minPercent: number,
  originalField = 'originalPrice',
  discountedField = 'discountedPrice',
): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const original = Number(group.get(originalField)?.value);
    const discounted = Number(group.get(discountedField)?.value);
    if (!(original > 0) || !(discounted > 0)) return null;
    const actual = Math.round((1 - discounted / original) * 100);
    return actual >= minPercent ? null : { minDiscount: { required: minPercent, actual } };
  };
}

/**
 * Validateur de groupe : la date de fin doit être postérieure à la date de début.
 * Erreur : { dateOrder: true }.
 */
export function dateOrderValidator(startField: string, endField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const start = new Date(group.get(startField)?.value ?? '');
    const end = new Date(group.get(endField)?.value ?? '');
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
    return end.getTime() > start.getTime() ? null : { dateOrder: true };
  };
}

/**
 * Validateur de groupe de cases à cocher : au moins une case doit être cochée.
 * Erreur : { noneSelected: true }.
 */
export function atLeastOneCheckedValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const value = group.value as Record<string, boolean> | null;
    return value && Object.values(value).some(Boolean) ? null : { noneSelected: true };
  };
}

/**
 * Validateur de champ : la date (format datetime-local ou ISO) doit être dans le futur.
 * Erreur : { pastDate: true }.
 */
export function futureDateValidator(now: () => Date = () => new Date()): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const date = new Date(control.value);
    if (Number.isNaN(date.getTime())) return { pastDate: true };
    return date.getTime() > now().getTime() ? null : { pastDate: true };
  };
}
