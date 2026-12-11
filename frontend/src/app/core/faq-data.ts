/**
 * Contenu de la FAQ : modifie ce fichier pour ajouter, retirer ou reformuler des questions.
 * Chaque entrée apparaît automatiquement dans la bonne catégorie et dans la recherche.
 */
export interface FaqCategory {
  id: string;
  label: string;
}

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  /** Lien facultatif affiché sous la réponse. */
  link?: { label: string; route: string };
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  { id: 'acheter', label: 'Acheter' },
  { id: 'commande', label: 'Commande et retrait' },
  { id: 'vendeurs', label: 'Vendeurs' },
  { id: 'compte', label: 'Compte et données' },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'qu-est-ce-que-barkaa',
    category: 'acheter',
    question: 'Qu’est-ce que Barkaa ?',
    answer:
      'Barkaa est un marché de proximité en ligne : les commerçants de votre quartier y proposent leurs invendus frais à prix réduit, pour éviter le gaspillage et faire des économies.',
    link: { label: 'Découvrir notre histoire', route: '/notre-histoire' },
  },
  {
    id: 'comment-commander',
    category: 'acheter',
    question: 'Comment passer une commande ?',
    answer:
      'Parcourez les offres, ajoutez celles qui vous plaisent au panier, puis finalisez la commande en choisissant le retrait ou la livraison. Vous retrouvez ensuite votre commande dans « Mes commandes ».',
    link: { label: 'Voir les offres', route: '/marketplace' },
  },
  {
    id: 'box-surprise',
    category: 'acheter',
    question: 'Qu’est-ce qu’une box ou un panier surprise ?',
    answer:
      'Une box regroupe plusieurs articles du commerçant à prix réduit. La fiche de l’offre indique le nombre d’articles et le contenu possible ; le contenu exact peut varier selon les invendus du jour.',
  },
  {
    id: 'remise-minimale',
    category: 'acheter',
    question: 'Quelle réduction puis-je attendre ?',
    answer:
      'Chaque offre publiée par un commerçant affiche au moins 30 % de réduction. Le prix d’origine et le prix réduit sont toujours visibles sur la carte de l’offre.',
  },
  {
    id: 'heure-limite',
    category: 'acheter',
    question: 'Jusqu’à quand une offre est-elle disponible ?',
    answer:
      'Chaque offre indique son heure limite (« jusqu’à 19:30 »). Passé ce moment, l’offre est marquée « Terminée » et ne peut plus être ajoutée au panier. Une offre épuisée n’est plus disponible non plus.',
  },
  {
    id: 'un-seul-vendeur',
    category: 'acheter',
    question: 'Puis-je commander chez plusieurs commerçants à la fois ?',
    answer:
      'Oui. Votre panier peut mélanger plusieurs commerçants : à la validation, une commande est créée pour chacun, avec son propre mode de réception (retrait ou livraison). Les commandes sont enregistrées ensemble : si l’une n’est plus disponible, aucune n’est passée.',
  },
  {
    id: 'retrait-livraison',
    category: 'commande',
    question: 'Retrait en magasin ou livraison ?',
    answer:
      'Les modes proposés dépendent des offres de votre panier : retrait en magasin chez le commerçant, livraison, ou les deux. Pour une livraison, l’adresse est obligatoire au moment de la commande.',
  },
  {
    id: 'paiement',
    category: 'commande',
    question: 'Comment se passe le paiement ?',
    answer:
      'Pour le moment, le paiement est simulé : aucune carte bancaire n’est demandée et rien n’est débité. Vous confirmez simplement la simulation de commande avant de valider.',
  },
  {
    id: 'suivi',
    category: 'commande',
    question: 'Comment suivre ma commande ?',
    answer:
      'Connectez-vous et ouvrez « Mes commandes ». Chaque commande affiche son statut : En attente, Confirmée, En préparation, Prête à retirer, En livraison, Terminée ou Annulée.',
    link: { label: 'Mes commandes', route: '/orders' },
  },
  {
    id: 'annulation',
    category: 'commande',
    question: 'Puis-je annuler une commande ?',
    answer:
      'Oui, tant qu’elle est « En attente ». Une fois confirmée par le commerçant, elle ne peut plus être annulée depuis votre compte : contactez-nous si vous avez un souci.',
    link: { label: 'Nous contacter', route: '/contact' },
  },
  {
    id: 'allergenes',
    category: 'commande',
    question: 'Où trouver les allergènes ?',
    answer:
      'Ouvrez la page de détail d’une offre : la ligne « Allergènes » liste ceux déclarés par le commerçant, ou indique « aucun déclaré ». En cas d’allergie sévère, vérifiez toujours auprès du commerçant.',
  },
  {
    id: 'devenir-vendeur',
    category: 'vendeurs',
    question: 'Comment devenir vendeur partenaire ?',
    answer:
      'Créez un compte vendeur depuis « Devenir vendeur partenaire » : décrivez votre commerce et placez-le sur la carte. L’équipe Barkaa valide ensuite votre boutique ; vous suivez l’avancement dans « Ma boutique » et pouvez publier dès la validation.',
    link: { label: 'Devenir vendeur partenaire', route: '/devenir-vendeur' },
  },
  {
    id: 'compte-necessaire',
    category: 'compte',
    question: 'Faut-il un compte pour commander ?',
    answer:
      'Vous pouvez parcourir les offres et remplir un panier sans compte. Pour finaliser une commande, il faut un compte client : l’inscription ne demande que votre nom, votre e-mail et un mot de passe.',
    link: { label: 'Créer un compte', route: '/register' },
  },
  {
    id: 'position',
    category: 'compte',
    question: 'Dois-je partager ma position ?',
    answer:
      'Non, c’est facultatif. Si vous acceptez, la marketplace cherche les offres dans un rayon de 5 km autour de vous. Sans position, la recherche par ville ou par zone reste disponible.',
  },
  {
    id: 'mot-de-passe',
    category: 'compte',
    question: 'Comment sont protégées mes données ?',
    answer:
      'Votre mot de passe n’est jamais stocké en clair : seul un hash est conservé. Vous pouvez modifier votre nom, votre e-mail et votre mot de passe depuis « Mon compte ».',
    link: { label: 'Mon compte', route: '/account' },
  },
  {
    id: 'reponse-contact',
    category: 'compte',
    question: 'Vais-je recevoir un e-mail après mon message de contact ?',
    answer:
      'Votre message est bien enregistré, mais aucun e-mail de confirmation automatique n’est envoyé pour l’instant.',
  },
];
