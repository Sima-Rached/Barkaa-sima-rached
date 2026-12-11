import { DiscountPipe } from './discount.pipe';
import { TimeLeftPipe } from './time-left.pipe';

describe('DiscountPipe', () => {
  const pipe = new DiscountPipe();

  it('calcule le pourcentage de remise arrondi', () => {
    expect(pipe.transform({ originalPrice: 25, discountedPrice: 10 })).toBe(60);
    expect(pipe.transform({ originalPrice: 12, discountedPrice: 7.8 })).toBe(35);
  });

  it('retourne 0 pour une entrée absente ou incohérente', () => {
    expect(pipe.transform(null)).toBe(0);
    expect(pipe.transform({ originalPrice: 0, discountedPrice: 5 })).toBe(0);
    expect(pipe.transform({ originalPrice: 10, discountedPrice: 12 })).toBe(0);
  });
});

describe('TimeLeftPipe', () => {
  const pipe = new TimeLeftPipe();
  const now = new Date('2026-12-10T12:00:00Z');

  it('affiche les minutes, heures et jours restants', () => {
    expect(pipe.transform('2026-12-10T12:25:00Z', now)).toBe('Encore 25 min');
    expect(pipe.transform('2026-12-10T15:30:00Z', now)).toBe('Encore 3 h');
    expect(pipe.transform('2026-12-11T13:00:00Z', now)).toBe('Encore 1 jour');
    expect(pipe.transform('2026-12-14T12:00:00Z', now)).toBe('Encore 4 jours');
  });

  it('indique une offre terminée ou une date invalide', () => {
    expect(pipe.transform('2026-12-10T11:00:00Z', now)).toBe('Terminée');
    expect(pipe.transform('pas une date', now)).toBe('');
    expect(pipe.transform(null, now)).toBe('');
  });
});
