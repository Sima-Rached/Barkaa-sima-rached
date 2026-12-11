import { offerIllustration } from './offer-illustration';

describe('offerIllustration', () => {
  it('picks the most specific photo for an offer', () => {
    expect(offerIllustration({ title: 'Cheesecake Fraise', categoryName: 'Douceurs' }).src).toBe('/images/offers/cheesecake.jpg');
    expect(offerIllustration({ title: 'Crevettes', categoryName: 'Fruits de mer' }).src).toBe('/images/offers/shrimp.jpg');
    expect(offerIllustration({ title: 'Jus Orange Frais', categoryName: 'Boissons' }).src).toBe('/images/offers/orange-juice.jpg');
  });

  it('falls back to a category photo, then to a generic one', () => {
    expect(offerIllustration({ title: '', categoryName: 'Viennoiserie' }).src).toBe('/images/offers/bread-basket.jpg');
    expect(offerIllustration({ title: 'Surprise', categoryName: 'Divers' }).src).toBe('/images/offers/grocery.jpg');
  });
});
