/** Auteurs et licences des photos de public/images/offers et des détourages de public/images/deco (Wikimedia Commons). */
export interface PhotoCredit {
  file: string;
  author: string;
  license: string;
  source: string;
}

export const PHOTO_CREDITS: PhotoCredit[] = [
  { file: '/images/offers/bread-basket.jpg', author: 'Adoscam', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Pr%C3%A9conf%C3%A9rence_Wikiconvention_francophone_2022_%C3%A0_Paris_36.jpg' },
  { file: '/images/offers/baguettes.jpg', author: 'Nick Thweatt', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Baguettes,_Paris,_France_-_panoramio.jpg' },
  { file: '/images/offers/artisan-bread.jpg', author: 'Kim Cruickshanks helloimkim', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Bread_(Unsplash).jpg' },
  { file: '/images/offers/tunisian-pastries.jpg', author: 'Dan from Brussels, Europe', license: 'CC BY-SA 2.0', source: 'https://commons.wikimedia.org/wiki/File:Baklava,_Istanbul_(2251578144).jpg' },
  { file: '/images/offers/strawberry-cake.jpg', author: 'Maria Hägglöf', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Jordgubbst%C3%A5rta_med_svensk_flagga.jpg' },
  { file: '/images/offers/cheesecake.jpg', author: 'Karl Thomas Moore', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Strawberry_Cake_I.jpg' },
  { file: '/images/offers/dessert-box.jpg', author: 'Shixart1985', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Elegant_dessert_table_featuring_assorted_sweets_and_floral_arrangements_for_a_special_occasion.jpg' },
  { file: '/images/offers/vegetables.jpg', author: 'PattayaPatrol', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:DSCF0838_A_colorful_market_stall_piled_high_with_fresh_onions_red_and_yellow_bell_peppers_and_other_vegetables_under_the_market_lights.jpg' },
  { file: '/images/offers/meat.jpg', author: 'Ralf Roletschek', license: 'CC BY 3.0 de', source: 'https://commons.wikimedia.org/wiki/File:17-09-21-Schmetterlingsschnitt-329_RR71584.jpg' },
  { file: '/images/offers/merguez.jpg', author: 'Abdellah zou', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Traditional_Algerian_sausages_%22_Merguez%22_2.jpg' },
  { file: '/images/offers/seafood.jpg', author: 'QueenCityCebu', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Fresh_Fish_Varieties_on_Ice.jpg' },
  { file: '/images/offers/sea-bream.jpg', author: 'Делфина', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:%D0%A0%D0%B8%D0%B1%D0%B0_%D0%BE%D1%80%D0%B0%D0%B4%D0%B0_%D0%B8%D0%BB%D0%B8_%D1%86%D0%B8%D0%BF%D1%83%D1%80%D0%B0,_Sparus_aurata,_Sparidae.jpg' },
  { file: '/images/offers/shrimp.jpg', author: 'Dappasolomon001', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Fresh_sea_prawns.jpg' },
  { file: '/images/offers/juices.jpg', author: 'Kvr.lohith', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Glasses_of_Mango_juice.jpg' },
  { file: '/images/offers/orange-juice.jpg', author: 'Shixart1985', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Child_reaching_for_a_glass_of_orange_juice_at_a_dining_table.jpg' },
  { file: '/images/offers/couscous.jpg', author: 'الحمازي', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Moroccan_couscous_with_chicken_chickpeas_and_vegetables_in_a_large_dish.jpg' },
  { file: '/images/offers/pizza.jpg', author: 'Willis Lam', license: 'CC BY-SA 2.0', source: 'https://commons.wikimedia.org/wiki/File:Whole_Foods_Kitchen_Margherita_Pizza_2_(15411931231).jpg' },
  { file: '/images/offers/grocery.jpg', author: 'David Adam Kess', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:(Pasta)_by_David_Adam_Kess_(pic.2).jpg' },
  { file: '/images/offers/olive-oil.jpg', author: 'margenauer from Pixabay', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Bottle_of_olive_oil.jpg' },

  // Détourages (fond blanc rendu transparent) utilisés comme décorations
  { file: '/images/deco/croissant.png', author: 'Petr Kratochvil', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Croissant-Petr_Kratochvil.jpg' },
  { file: '/images/deco/strawberry.png', author: 'Joselodos', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Strawberry_on_white_background.jpg' },
  { file: '/images/deco/lemon.png', author: 'Evan-Amos', license: 'Public domain', source: 'https://commons.wikimedia.org/wiki/File:Lemon-Whole-Split.jpg' },
  { file: '/images/deco/orange.png', author: 'Evan-Amos', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Orange-Fruit-Pieces.jpg' },
  { file: '/images/deco/cherries.png', author: 'Paolo Neo', license: 'Public domain', source: 'https://commons.wikimedia.org/wiki/File:Cherry_fruit_on_white_background.jpg' },
  { file: '/images/deco/apple.png', author: 'Evan-Amos', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Honeycrisp-Apple.jpg' },
  { file: '/images/deco/carrot.png', author: 'Collegestudent33', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Carrot-fb.jpg' },
  { file: '/images/deco/cookie.png', author: 'Evan-Amos', license: 'Public domain', source: 'https://commons.wikimedia.org/wiki/File:Choc-Chip-Cookie.jpg' },
  { file: '/images/deco/cupcake.png', author: 'Renee Comet', license: 'Public domain', source: 'https://commons.wikimedia.org/wiki/File:Cupcake_(1).jpg' },
  { file: '/images/deco/pepper.png', author: 'Sharunas Jurevic from Vilnius, Lithuania', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Yellow_Bell_Pepper_(5572058294).jpg' },
  { file: '/images/deco/bread.png', author: 'Dmitry Makeev', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Breads_of_Russia.jpg' },
  { file: '/images/deco/baguette.png', author: 'Lionel Allorge', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Baguette.jpg' },
];
