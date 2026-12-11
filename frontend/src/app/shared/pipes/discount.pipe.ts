import { Pipe, PipeTransform } from '@angular/core';

export interface PricedItem {
  originalPrice: number;
  discountedPrice: number;
}

/**
 * Calcule le pourcentage de remise d'une offre.
 * Usage : {{ offer | discount }} → 40
 */
@Pipe({ name: 'discount' })
export class DiscountPipe implements PipeTransform {
  transform(item: Partial<PricedItem> | null | undefined): number {
    const original = Number(item?.originalPrice);
    const discounted = Number(item?.discountedPrice);
    if (!(original > 0) || !(discounted >= 0) || discounted >= original) {
      return 0;
    }
    return Math.round((1 - discounted / original) * 100);
  }
}
