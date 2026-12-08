import type { Offer } from './models';

export function offerIllustration(offer: Offer) {
  const text = `${offer.categoryName} ${offer.title}`.toLocaleLowerCase('fr');
  if (text.includes('poisson') || text.includes('crevette') || text.includes('fruits de mer')) {
    return { src: '/images/landing/offer-seafood.png', alt: `Illustration : ${offer.categoryName}` };
  }
  if (text.includes('fruit') || text.includes('légume') || text.includes('legume')) {
    return { src: '/images/landing/category-vegetables.png', alt: `Illustration : ${offer.categoryName}` };
  }
  if (text.includes('viande') || text.includes('boucher')) {
    return { src: '/images/landing/category-meat.png', alt: `Illustration : ${offer.categoryName}` };
  }
  if (text.includes('boisson') || text.includes('jus') || text.includes('orange')) {
    return { src: '/images/landing/offer-juice.png', alt: `Illustration : ${offer.categoryName}` };
  }
  if (text.includes('dessert') || text.includes('douceur') || text.includes('pâtisserie')) {
    return { src: '/images/landing/offer-dessert.png', alt: `Illustration : ${offer.categoryName}` };
  }
  if (text.includes('boulanger') || text.includes('viennoiserie') || text.includes('pain')) {
    return { src: '/images/landing/category-bakery.png', alt: `Illustration : ${offer.categoryName}` };
  }
  return null;
}
