import { FormControl, FormGroup } from '@angular/forms';
import {
  atLeastOneCheckedValidator,
  dateOrderValidator,
  futureDateValidator,
  matchFieldsValidator,
  minDiscountValidator,
} from './validators';

describe('validateurs personnalisés', () => {
  describe('matchFieldsValidator', () => {
    const form = () =>
      new FormGroup(
        { password: new FormControl('secret123'), confirmPassword: new FormControl('') },
        { validators: matchFieldsValidator('password', 'confirmPassword') },
      );

    it('accepte deux valeurs identiques', () => {
      const group = form();
      group.controls.confirmPassword.setValue('secret123');
      expect(group.errors).toBeNull();
    });

    it('refuse deux valeurs différentes', () => {
      const group = form();
      group.controls.confirmPassword.setValue('autre');
      expect(group.hasError('fieldsMismatch')).toBeTrue();
    });
  });

  describe('minDiscountValidator', () => {
    const form = (original: number, discounted: number) =>
      new FormGroup(
        { originalPrice: new FormControl(original), discountedPrice: new FormControl(discounted) },
        { validators: minDiscountValidator(30) },
      );

    it('accepte une remise de 30 % ou plus', () => {
      expect(form(20, 14).errors).toBeNull();
      expect(form(25, 10).errors).toBeNull();
    });

    it('refuse une remise inférieure à 30 %', () => {
      expect(form(20, 16).getError('minDiscount')).toEqual({ required: 30, actual: 20 });
    });
  });

  describe('dateOrderValidator et atLeastOneCheckedValidator', () => {
    it('refuse une date de fin antérieure au début', () => {
      const group = new FormGroup(
        { startsAt: new FormControl('2026-12-10T12:00'), expiresAt: new FormControl('2026-12-10T10:00') },
        { validators: dateOrderValidator('startsAt', 'expiresAt') },
      );
      expect(group.hasError('dateOrder')).toBeTrue();
      group.controls.expiresAt.setValue('2026-12-10T18:00');
      expect(group.errors).toBeNull();
    });

    it('exige au moins une case cochée', () => {
      const group = new FormGroup(
        { pickup: new FormControl(false), delivery: new FormControl(false) },
        { validators: atLeastOneCheckedValidator() },
      );
      expect(group.hasError('noneSelected')).toBeTrue();
      group.controls.delivery.setValue(true);
      expect(group.errors).toBeNull();
    });
  });

  describe('futureDateValidator', () => {
    const now = () => new Date('2026-12-10T12:00:00Z');

    it('accepte une date future et refuse une date passée', () => {
      const validator = futureDateValidator(now);
      expect(validator(new FormControl('2026-12-11T12:00:00Z'))).toBeNull();
      expect(validator(new FormControl('2026-12-09T12:00:00Z'))).toEqual({ pastDate: true });
    });
  });
});
