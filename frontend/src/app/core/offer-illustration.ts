import type { Offer } from './models';

/**
 * Photo d’illustration pour une offre sans image publiée par le commerçant.
 * La première règle dont un mot apparaît dans le titre ou la catégorie l’emporte :
 * les règles précises (ex. « cheesecake ») passent avant les générales (« dessert »).
 * Les photos viennent de Wikimedia Commons : voir public/images/offers/CREDITS.md.
 */
const RULES: Array<{ words: string[]; photo: string }> = [
  { words: ['crevette', 'gambas'], photo: 'shrimp' },
  { words: ['daurade', 'dorade', 'loup', 'bar '], photo: 'sea-bream' },
  { words: ['poisson', 'fruits de mer', 'poissonnerie', 'calamar', 'sardine'], photo: 'seafood' },
  { words: ['merguez', 'saucisse'], photo: 'merguez' },
  { words: ['viande', 'boucher', 'poulet', 'agneau', 'boeuf', 'bœuf'], photo: 'meat' },
  { words: ['cheesecake'], photo: 'cheesecake' },
  { words: ['fraise', 'strawberr'], photo: 'strawberry-cake' },
  { words: ['baklawa', 'makroud', 'zlabia', 'kaak', 'tunisien'], photo: 'tunisian-pastries' },
  { words: ['dessert', 'douceur', 'pâtisserie', 'patisserie', 'gâteau', 'gateau'], photo: 'dessert-box' },
  { words: ['baguette'], photo: 'baguettes' },
  { words: ['croissant', 'viennoiserie', 'boulanger'], photo: 'bread-basket' },
  { words: ['pain'], photo: 'artisan-bread' },
  { words: ['jus d’orange', "jus d'orange", 'orange'], photo: 'orange-juice' },
  { words: ['jus', 'boisson', 'smoothie', 'citronnade'], photo: 'juices' },
  { words: ['pizza'], photo: 'pizza' },
  { words: ['couscous', 'plat', 'repas', 'traiteur', 'ojja'], photo: 'couscous' },
  { words: ['huile'], photo: 'olive-oil' },
  { words: ['légume', 'legume', 'fruit', 'vegetable', 'salade'], photo: 'vegetables' },
  { words: ['épicerie', 'epicerie', 'pâtes', 'pates', 'riz', 'conserve'], photo: 'grocery' },
];

export function offerIllustration(offer: Pick<Offer, 'title' | 'categoryName'>) {
  const text = `${offer.title} ${offer.categoryName}`.toLocaleLowerCase('fr');
  const rule = RULES.find(({ words }) => words.some((word) => text.includes(word)));
  return {
    src: `/images/offers/${rule?.photo ?? 'grocery'}.jpg`,
    alt: offer.title,
  };
}
