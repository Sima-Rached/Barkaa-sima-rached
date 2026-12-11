/**
 * Contenu des pages « À propos » et des pages légales.
 * Modifie ce fichier pour changer un texte : la page se met à jour toute seule.
 *
 * Dans un bloc `facts`, une valeur `null` s’affiche « À confirmer » : remplace-la
 * par la vraie information (raison sociale, hébergeur…) avant la mise en ligne.
 * Les textes légaux décrivent le fonctionnement actuel de la plateforme ; fais-les
 * relire par un juriste avant la mise en production.
 */
export interface InfoFact {
  label: string;
  value: string | null;
}

export interface InfoStep {
  title: string;
  text: string;
}

export interface InfoSection {
  id: string;
  heading: string;
  paragraphs?: string[];
  list?: string[];
  steps?: InfoStep[];
  facts?: InfoFact[];
  /** Affiche la liste des auteurs et licences des photos d’offres. */
  photoCredits?: boolean;
  link?: { label: string; route: string };
}

export interface InfoPage {
  eyebrow: string;
  title: string;
  intro: string;
  /** Titre décoratif en arabe affiché dans la bannière. */
  arabic: string;
  /** Les pages légales affichent un sommaire et la date de mise à jour. */
  legal?: boolean;
  updated?: string;
  sections: InfoSection[];
  cta?: { title: string; text: string; label: string; route: string };
}

export type InfoPageKey =
  | 'notre-histoire'
  | 'comment-ca-marche'
  | 'impact-anti-gaspillage'
  | 'conditions'
  | 'confidentialite'
  | 'mentions-legales';

const LEGAL_UPDATED = '10 décembre 2026';

export const INFO_PAGES: Record<InfoPageKey, InfoPage> = {
  'notre-histoire': {
    eyebrow: 'Notre histoire',
    title: 'Ce qui est bon ne devrait pas finir à la poubelle.',
    intro:
      'Barkaa est né d’un constat simple, fait au coin de la rue : chaque soir, des produits encore frais et parfaitement bons sont jetés faute d’acheteurs.',
    arabic: 'حكايتنا',
    sections: [
      {
        id: 'constat',
        heading: 'Le constat',
        paragraphs: [
          'Boulangeries, pâtisseries, épiceries, traiteurs : les commerçants de quartier préparent chaque jour de quoi servir leurs clients, sans jamais savoir exactement combien passeront la porte. À la fermeture, il reste presque toujours quelque chose.',
          'Ces invendus ont un coût pour le commerçant, qui les a produits ou achetés, et pour l’environnement, puisque toute l’énergie, l’eau et le travail nécessaires à leur fabrication sont perdus avec eux.',
        ],
      },
      {
        id: 'idee',
        heading: 'L’idée',
        paragraphs: [
          'Plutôt que de jeter, pourquoi ne pas proposer ces produits aux voisins, à prix réduit, au moment où ils sont encore bons ? C’est tout le principe de Barkaa : un marché de proximité en ligne où les commerçants publient leurs invendus du jour, et où les habitants du quartier les réservent en quelques clics.',
          'Le commerçant récupère une partie de la valeur de ses produits, le client fait des économies, et la nourriture est mangée plutôt que jetée.',
        ],
      },
      {
        id: 'valeurs',
        heading: 'Ce qui nous guide',
        list: [
          'La proximité : Barkaa met en avant les commerces du quartier, à portée de marche, en commençant par le Grand Tunis.',
          'Des remises qui ont du sens : chaque offre affiche au moins 30 % de réduction sur le prix d’origine.',
          'La transparence : prix d’origine, prix réduit, heure limite, stock restant et allergènes déclarés sont visibles sur chaque offre.',
          'La confiance : chaque commerçant est validé par l’équipe Barkaa avant de pouvoir publier.',
        ],
      },
      {
        id: 'aujourdhui',
        heading: 'Et aujourd’hui ?',
        paragraphs: [
          'Barkaa grandit pas à pas, commerce après commerce. Le paiement en ligne est encore simulé pendant cette première phase : nous préférons construire un service fiable avant d’aller plus vite.',
          'Vous êtes commerçant, client ou simplement curieux ? Vos retours façonnent la suite du projet.',
        ],
        link: { label: 'Voir comment ça marche', route: '/comment-ca-marche' },
      },
    ],
    cta: {
      title: 'Envie de rejoindre l’aventure ?',
      text: 'Commerçants du quartier, publiez vos invendus sur Barkaa.',
      label: 'Devenir vendeur partenaire',
      route: '/devenir-vendeur',
    },
  },

  'comment-ca-marche': {
    eyebrow: 'Comment ça marche',
    title: 'Du panier au retrait, en quelques minutes.',
    intro:
      'Que vous veniez sauver un panier ou vendre vos invendus du jour, voici comment Barkaa fonctionne, étape par étape.',
    arabic: 'كيف يعمل',
    sections: [
      {
        id: 'clients',
        heading: 'Pour les clients',
        steps: [
          {
            title: 'Repérez une offre',
            text: 'Parcourez le marché et filtrez par ville, catégorie, prix maximum ou remise minimale. Si vous partagez votre position (facultatif), Barkaa vous montre les offres à moins de 5 km.',
          },
          {
            title: 'Remplissez votre panier',
            text: 'Choisissez les quantités avant l’heure limite affichée sur l’offre. Vous pouvez mélanger plusieurs commerçants dans le même panier.',
          },
          {
            title: 'Validez la commande',
            text: 'Connectez-vous ou créez un compte client, puis choisissez, pour chaque commerçant, le retrait en magasin ou la livraison selon ce qu’il propose. Une commande est créée par commerçant. Le paiement est simulé pour l’instant : rien n’est débité.',
          },
          {
            title: 'Suivez et récupérez',
            text: 'Dans « Mes commandes », suivez le statut : En attente, Confirmée, En préparation, Prête à retirer ou En livraison, puis Terminée. Tant qu’elle est « En attente », vous pouvez encore l’annuler.',
          },
        ],
        link: { label: 'Voir les offres', route: '/marketplace' },
      },
      {
        id: 'commercants',
        heading: 'Pour les commerçants',
        steps: [
          {
            title: 'Créez votre compte vendeur',
            text: 'Depuis « Devenir vendeur partenaire », renseignez votre compte, votre commerce et placez votre boutique sur la carte.',
          },
          {
            title: 'Validation par Barkaa',
            text: 'L’équipe vérifie votre commerce. Une fois votre profil vendeur approuvé, vous pouvez publier vos offres.',
          },
          {
            title: 'Publiez vos invendus',
            text: 'Indiquez le prix d’origine, le prix réduit (au moins 30 % de remise), le stock, l’heure limite, le mode de retrait ou de livraison et les allergènes.',
          },
          {
            title: 'Préparez les commandes',
            text: 'Confirmez les commandes reçues, faites-les passer « En préparation » puis « Prête à retirer » ou « En livraison ». Le stock diminue automatiquement à chaque commande.',
          },
        ],
        link: { label: 'Devenir vendeur partenaire', route: '/devenir-vendeur' },
      },
      {
        id: 'regles',
        heading: 'Les règles du marché',
        list: [
          'Remise minimale de 30 % sur chaque offre publiée.',
          'Une offre dont l’heure limite est passée, ou dont le stock est épuisé, n’est plus disponible.',
          'Les prix d’une commande sont figés au moment où vous la validez.',
          'Une box surprise regroupe plusieurs articles : son contenu exact dépend des invendus du jour.',
          'En cas d’allergie sévère, vérifiez toujours auprès du commerçant avant de consommer.',
        ],
        link: { label: 'Toutes les questions fréquentes', route: '/faq' },
      },
    ],
    cta: {
      title: 'Prêt à sauver votre premier panier ?',
      text: 'Les offres du jour vous attendent près de chez vous.',
      label: 'Voir le marché',
      route: '/marketplace',
    },
  },

  'impact-anti-gaspillage': {
    eyebrow: 'Impact anti-gaspillage',
    title: 'Chaque panier sauvé compte.',
    intro:
      'Un produit mangé plutôt que jeté, c’est de la valeur préservée pour le commerçant, des économies pour vous et des ressources qui ne sont pas perdues.',
    arabic: 'ضد التبذير',
    sections: [
      {
        id: 'enjeu',
        heading: 'Pourquoi c’est important',
        paragraphs: [
          'Jeter un aliment, ce n’est pas seulement perdre ce que l’on a payé. C’est aussi gaspiller l’eau, l’énergie, les matières premières, le transport et le travail qui ont servi à le produire, puis ajouter des déchets à traiter.',
          'Dans le commerce alimentaire de proximité, une grande partie de ces pertes se joue en fin de journée, sur des produits frais qui ne pourront pas être vendus le lendemain.',
        ],
      },
      {
        id: 'comment',
        heading: 'Comment Barkaa agit',
        list: [
          'Donner une seconde chance aux invendus : les commerçants publient leurs produits du jour avant qu’ils ne soient jetés.',
          'Rendre l’offre attractive : au moins 30 % de remise sur chaque offre, pour que sauver un produit soit aussi une bonne affaire.',
          'Agir au bon moment : chaque offre a une heure limite et un stock réel, pour réserver ce qui est vraiment disponible.',
          'Favoriser la proximité : en privilégiant les commerces du quartier et le retrait en magasin, on limite les trajets.',
          'Valoriser la diversité des invendus : les box surprises permettent d’écouler plusieurs articles à la fois.',
        ],
      },
      {
        id: 'gestes',
        heading: 'Ce que vous pouvez faire',
        list: [
          'Réservez près de chez vous et venez à pied lorsque c’est possible.',
          'Apportez votre propre sac ou contenant au moment du retrait.',
          'Consommez rapidement les produits frais, ou congelez ce qui peut l’être.',
          'Parlez de Barkaa à vos commerçants préférés : plus il y a de commerces, plus il y a de paniers sauvés.',
        ],
      },
      {
        id: 'mesure',
        heading: 'Mesurer notre impact',
        paragraphs: [
          'Nous souhaitons publier des indicateurs fiables, comme le nombre de commandes passées et d’articles sauvés grâce à Barkaa. Ils seront affichés ici dès que nous aurons assez de recul pour qu’ils soient représentatifs : nous préférons ne pas avancer de chiffres que nous ne pouvons pas encore justifier.',
        ],
      },
    ],
    cta: {
      title: 'Sauvez un panier aujourd’hui',
      text: 'Découvrez les invendus disponibles dans votre quartier.',
      label: 'Voir les offres',
      route: '/marketplace',
    },
  },

  conditions: {
    eyebrow: 'Conditions d’utilisation',
    title: 'Conditions générales d’utilisation',
    intro:
      'Ces conditions encadrent l’utilisation de la plateforme Barkaa par les visiteurs, les clients et les commerçants partenaires. En créant un compte ou en passant commande, vous les acceptez.',
    arabic: 'شروط الاستخدام',
    legal: true,
    updated: LEGAL_UPDATED,
    sections: [
      {
        id: 'objet',
        heading: '1. Objet du service',
        paragraphs: [
          'Barkaa est une plateforme en ligne qui met en relation des commerçants alimentaires de proximité, qui proposent leurs invendus à prix réduit, et des clients qui souhaitent les acheter.',
          'Barkaa agit en tant qu’intermédiaire technique. La vente est conclue directement entre le client et le commerçant, qui reste le vendeur des produits.',
        ],
      },
      {
        id: 'compte',
        heading: '2. Accès et compte',
        paragraphs: [
          'La consultation des offres est libre et ne nécessite pas de compte. Pour passer commande, vous devez créer un compte client avec votre nom, votre adresse e-mail et un mot de passe.',
          'Vous vous engagez à fournir des informations exactes et à garder votre mot de passe confidentiel. Toute action réalisée depuis votre compte est réputée effectuée par vous.',
        ],
      },
      {
        id: 'commercants',
        heading: '3. Commerçants partenaires',
        paragraphs: [
          'Un commerçant ne peut publier d’offres qu’après validation de son profil vendeur par l’équipe Barkaa. Barkaa peut suspendre un profil vendeur à tout moment en cas de manquement à ces conditions.',
        ],
        list: [
          'Proposer uniquement des produits propres à la consommation, conservés dans le respect des règles d’hygiène et de la chaîne du froid.',
          'Ne jamais proposer de produits dont la date limite de consommation est dépassée.',
          'Décrire honnêtement chaque offre : contenu, prix d’origine réel, stock disponible, heure limite et allergènes.',
          'Appliquer une remise d’au moins 30 % par rapport au prix d’origine.',
          'Honorer les commandes confirmées et les préparer dans les délais annoncés.',
        ],
      },
      {
        id: 'commandes',
        heading: '4. Commandes',
        paragraphs: [
          'Un panier peut contenir les offres de plusieurs commerçants : il donne lieu à une commande distincte par commerçant, enregistrées ensemble. Les prix sont figés au moment de la validation et le stock correspondant est réservé.',
          'Une offre dont l’heure limite est dépassée ou dont le stock est épuisé ne peut plus être commandée. Le contenu exact d’une box surprise peut varier selon les invendus du jour.',
        ],
      },
      {
        id: 'paiement',
        heading: '5. Prix et paiement',
        paragraphs: [
          'Les prix sont affichés en dinars tunisiens, toutes taxes comprises. Pendant la phase actuelle du service, le paiement est simulé : aucune donnée bancaire n’est demandée et aucun montant n’est débité via la plateforme.',
          'Ces conditions seront mises à jour avant l’ouverture du paiement en ligne.',
        ],
      },
      {
        id: 'retrait',
        heading: '6. Retrait et livraison',
        paragraphs: [
          'Selon l’offre, la commande est à retirer chez le commerçant ou livrée à l’adresse indiquée par le client. Le client s’engage à retirer sa commande dans le créneau indiqué ; une commande non retirée peut être perdue, les produits étant périssables.',
        ],
      },
      {
        id: 'annulation',
        heading: '7. Annulation',
        paragraphs: [
          'Le client peut annuler sa commande depuis son compte tant qu’elle est « En attente ». Une fois confirmée par le commerçant, l’annulation n’est plus possible depuis le compte ; le client peut contacter Barkaa en cas de difficulté.',
          'Le commerçant peut annuler une commande s’il n’est pas en mesure de l’honorer.',
        ],
      },
      {
        id: 'responsabilite',
        heading: '8. Responsabilité',
        paragraphs: [
          'Le commerçant est seul responsable de la qualité, de la conformité, de la sécurité sanitaire et de la description des produits qu’il vend. Les allergènes affichés sont ceux déclarés par le commerçant : en cas d’allergie sévère, vérifiez toujours auprès de lui.',
          'Barkaa met tout en œuvre pour assurer la disponibilité de la plateforme, sans pouvoir garantir un fonctionnement ininterrompu ou exempt d’erreurs.',
        ],
      },
      {
        id: 'usage',
        heading: '9. Usage acceptable et suspension',
        paragraphs: [
          'Il est interdit d’utiliser Barkaa de manière frauduleuse, de perturber son fonctionnement, d’accéder aux comptes d’autrui ou de publier des contenus trompeurs ou illicites. Barkaa peut suspendre ou supprimer un compte qui ne respecte pas ces conditions.',
        ],
      },
      {
        id: 'modifications',
        heading: '10. Modification et droit applicable',
        paragraphs: [
          'Barkaa peut modifier ces conditions pour suivre l’évolution du service ; la date de mise à jour figure en haut de cette page. Les conditions applicables sont celles en vigueur au moment de la commande.',
          'Ces conditions sont soumises au droit tunisien. En cas de litige, une solution amiable sera recherchée en priorité avant toute action devant les juridictions compétentes.',
        ],
        link: { label: 'Nous contacter', route: '/contact' },
      },
    ],
  },

  confidentialite: {
    eyebrow: 'Confidentialité',
    title: 'Politique de confidentialité',
    intro:
      'Cette page explique quelles données Barkaa collecte, pourquoi, combien de temps elles sont conservées et comment exercer vos droits. Nous collectons uniquement ce qui est nécessaire au fonctionnement du service.',
    arabic: 'الخصوصية',
    legal: true,
    updated: LEGAL_UPDATED,
    sections: [
      {
        id: 'responsable',
        heading: '1. Responsable du traitement',
        paragraphs: [
          'Les données personnelles sont traitées par l’éditeur de Barkaa, dont l’identité figure dans les mentions légales.',
        ],
        link: { label: 'Voir les mentions légales', route: '/mentions-legales' },
      },
      {
        id: 'donnees',
        heading: '2. Données collectées',
        list: [
          'Compte : prénom, nom, adresse e-mail, rôle (client, vendeur ou administrateur) et mot de passe, conservé uniquement sous forme de hash, jamais en clair.',
          'Profil vendeur : nom du commerce, téléphone, adresse, ville et coordonnées géographiques du commerce.',
          'Commandes : articles, quantités, prix, mode de retrait ou de livraison, adresse de livraison le cas échéant, et historique des statuts.',
          'Messages de contact : nom, adresse e-mail, sujet et contenu du message.',
          'Position : uniquement si vous l’acceptez dans votre navigateur, pour rechercher les offres proches. Elle sert à la recherche et n’est pas enregistrée dans votre compte.',
        ],
      },
      {
        id: 'finalites',
        heading: '3. Pourquoi nous les utilisons',
        list: [
          'Créer et sécuriser votre compte, et vous authentifier.',
          'Transmettre vos commandes au commerçant concerné et vous permettre de les suivre.',
          'Afficher les commerces et leurs offres sur la carte et dans les résultats de recherche.',
          'Répondre à vos messages et traiter les demandes de partenariat.',
          'Assurer la sécurité de la plateforme et prévenir les abus.',
        ],
        paragraphs: [
          'Vos données ne sont ni vendues ni utilisées à des fins publicitaires.',
        ],
      },
      {
        id: 'partage',
        heading: '4. Qui peut y accéder',
        paragraphs: [
          'Le commerçant auprès duquel vous commandez reçoit les informations nécessaires pour préparer et remettre la commande : votre nom, le contenu de la commande et, pour une livraison, l’adresse indiquée. L’équipe Barkaa y accède pour administrer le service.',
          'L’affichage de la page utilise deux services tiers qui reçoivent votre adresse IP lors du chargement : Google Fonts pour la police de caractères et OpenStreetMap pour les fonds de carte.',
        ],
      },
      {
        id: 'navigateur',
        heading: '5. Stockage dans votre navigateur',
        paragraphs: [
          'Barkaa n’utilise pas de cookies publicitaires ni d’outil de mesure d’audience. Lorsque vous êtes connecté, un jeton de session est conservé dans le stockage de session de votre navigateur ; il est effacé à la fermeture de l’onglet ou à la déconnexion. Votre panier n’est conservé que le temps de votre visite.',
        ],
      },
      {
        id: 'conservation',
        heading: '6. Durée de conservation',
        paragraphs: [
          'Les données de compte sont conservées tant que votre compte est actif. Les commandes sont conservées pendant la durée nécessaire au suivi du service et au respect des obligations légales. Les messages de contact sont conservés le temps de traiter votre demande.',
        ],
      },
      {
        id: 'securite',
        heading: '7. Sécurité',
        paragraphs: [
          'Les mots de passe sont hashés, l’accès aux données est limité selon le rôle de chaque utilisateur, et un commerçant ne peut consulter que ses propres offres et commandes.',
        ],
      },
      {
        id: 'droits',
        heading: '8. Vos droits',
        paragraphs: [
          'Conformément à la loi organique n° 2004-63 du 27 juillet 2004 portant sur la protection des données à caractère personnel, vous disposez d’un droit d’accès, de rectification et d’opposition sur vos données, ainsi que du droit d’en demander la suppression.',
          'Vous pouvez modifier votre nom, votre e-mail et votre mot de passe à tout moment depuis « Mon compte ». Pour toute autre demande, écrivez-nous depuis la page Contact. Vous pouvez également saisir l’Instance nationale de protection des données personnelles (INPDP).',
        ],
        link: { label: 'Exercer mes droits', route: '/contact' },
      },
    ],
  },

  'mentions-legales': {
    eyebrow: 'Mentions légales',
    title: 'Mentions légales',
    intro: 'Informations sur l’éditeur et l’hébergeur du site Barkaa.',
    arabic: 'معلومات قانونية',
    legal: true,
    updated: LEGAL_UPDATED,
    sections: [
      {
        id: 'editeur',
        heading: 'Éditeur du site',
        facts: [
          { label: 'Nom ou raison sociale', value: null },
          { label: 'Forme juridique', value: null },
          { label: 'Adresse du siège', value: null },
          { label: 'Identifiant unique (RNE)', value: null },
          { label: 'Directeur de la publication', value: null },
          { label: 'Zone d’activité', value: 'Grand Tunis' },
        ],
        link: { label: 'Nous contacter', route: '/contact' },
      },
      {
        id: 'hebergeur',
        heading: 'Hébergement',
        facts: [
          { label: 'Hébergeur', value: null },
          { label: 'Adresse', value: null },
        ],
      },
      {
        id: 'propriete',
        heading: 'Propriété intellectuelle',
        paragraphs: [
          'La marque Barkaa, le logo, la charte graphique et les textes du site sont protégés. Toute reproduction sans autorisation préalable est interdite.',
          'Les photos et descriptions des offres sont publiées par les commerçants partenaires, qui garantissent en détenir les droits.',
        ],
      },
      {
        id: 'credits',
        heading: 'Crédits',
        list: [
          'Fonds de carte : © les contributeurs d’OpenStreetMap, affichés avec la bibliothèque Leaflet.',
          'Police de caractères : Inter, distribuée sous licence SIL Open Font License.',
          'Site réalisé avec Angular, Express et PostgreSQL.',
        ],
      },
      {
        id: 'photos',
        heading: 'Crédits photos',
        paragraphs: [
          'Les photos d’illustration des offres proviennent de Wikimedia Commons. Elles ont été recadrées ; chacune reste soumise à la licence indiquée.',
        ],
        photoCredits: true,
      },
      {
        id: 'responsabilite',
        heading: 'Responsabilité',
        paragraphs: [
          'Les informations relatives aux produits (description, prix, stock, allergènes) sont fournies par les commerçants, sous leur responsabilité. L’éditeur s’efforce de maintenir le site à jour mais ne peut garantir l’absence d’erreurs.',
        ],
        link: { label: 'Conditions d’utilisation', route: '/conditions' },
      },
    ],
  },
};
