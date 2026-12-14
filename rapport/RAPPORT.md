# Barkaa — Marketplace anti-gaspillage du Grand Tunis

**Rapport de projet — Module Développement Angular (ICE4)**

Réalisé individuellement par **Sima Rached** · Décembre 2026
Dépôt : `https://github.com/Sima-Rached/Barkaa-sima-rached`

---

## Sommaire

1. Contexte et objectif
2. Cahier des charges
3. Conception
4. Réalisation du frontend Angular
5. API REST et documentation Swagger
6. Interface et parcours utilisateur
7. Choix techniques
8. Tests
9. Conteneurisation avec Docker
10. Gestion de projet
11. Limites et perspectives
12. Sources et crédits
13. Conclusion

---

## 1. Contexte et objectif

Chaque soir, boulangeries, pâtisseries, épiceries et restaurants jettent des produits encore bons. **Barkaa** (« بركة », la bénédiction, l'abondance) met ces invendus en relation avec les habitants du quartier : le commerçant publie ses produits du jour avec **au moins 30 % de remise**, le client les réserve en ligne puis les récupère en boutique ou se fait livrer.

Le projet répond à l'énoncé du module : une application Angular connectée à une API REST documentée avec Swagger UI, l'ensemble démarrant avec `docker compose up --build`.

## 2. Cahier des charges

### 2.1 Acteurs

| Rôle | Ce qu'il fait |
|---|---|
| Visiteur | Parcourt le marché, filtre, consulte une offre, remplit son panier |
| Client (`CUSTOMER`) | Valide son panier, suit et annule ses commandes, gère son compte |
| Vendeur (`SELLER`) | Demande l'ouverture de sa boutique, publie et gère ses offres, traite ses commandes |
| Administrateur (`ADMIN`) | Valide ou suspend les commerçants, gère les catégories, consulte les indicateurs |

### 2.2 Besoins fonctionnels

- **Catalogue** : liste paginée des offres actives, recherche texte, filtres (catégorie, ville, région, prix maximum, remise minimum, commerçant), recherche « autour de moi » dans un rayon de 5 km, carte des offres.
- **Offre** : fiche détaillée avec prix, remise, stock, échéance, modes de réception et carte de la boutique.
- **Panier** : plusieurs commerçants dans un même panier ; une commande est créée par commerçant au moment de valider.
- **Commandes** : validation transactionnelle, suivi des statuts (en attente → confirmée → en préparation → prête ou en livraison → terminée), annulation par le client tant que la commande est en attente.
- **Espace vendeur** : inscription vendeur, profil de boutique avec position sur la carte, CRUD des offres, tableau de bord.
- **Administration** : validation des commerçants, CRUD des catégories, tableau de bord global.
- **Pages d'information** : histoire, fonctionnement, impact, FAQ, contact, conditions, confidentialité, mentions légales.

### 2.3 Règles métier

- Une offre affiche **au moins 30 % de remise** : vérifié dans le formulaire, par l'API et par une contrainte SQL.
- Une offre expirée ou épuisée ne peut pas être ajoutée au panier.
- Chez un même commerçant, les articles du panier doivent partager au moins un mode de réception.
- Un vendeur doit être **validé** par l'administrateur avant de publier.
- Le rôle `ADMIN` ne peut pas être choisi à l'inscription.

### 2.4 Besoins non fonctionnels

Interface en français et responsive (mobile d'abord), accessibilité (navigation clavier, libellés, contrastes), sécurité (JWT, mots de passe hachés, validation serveur, requêtes paramétrées), démarrage en une commande.

## 3. Conception

### 3.1 Architecture

```
Navigateur ──▶ Nginx (conteneur frontend, port 4200)
                 ├─ /          → application Angular compilée (SPA)
                 └─ /api/...   → proxy vers l'API
                                   │
                                   ▼
                 API Express + TypeScript (port 3000)
                 routes → middleware JWT/rôles → validation zod → SQL paramétré
                 /swagger : documentation OpenAPI
                                   │
                                   ▼
                 PostgreSQL 17 (volume persistant)
```

Le navigateur ne parle qu'à une seule origine : Angular appelle des URL relatives `/api/...`, ce qui évite toute configuration CORS et garde le même code en développement (proxy `ng serve`) et dans Docker (proxy Nginx).

### 3.2 Modèle de données

Dix tables, créées par des migrations SQL exécutées au démarrage de l'API :

| Table | Rôle |
|---|---|
| `users` | Comptes (e-mail unique, hash bcrypt, rôle `CUSTOMER` / `SELLER` / `ADMIN`) |
| `sellers` | Boutique d'un vendeur : nom, adresse, ville, latitude/longitude, statut `PENDING` / `APPROVED` / `SUSPENDED` |
| `categories` | Rayons (nom, slug) |
| `offers` | Offre : prix d'origine et réduit, stock, début et fin, modes de réception, statut |
| `offer_images` | Photos d'une offre |
| `orders` | Commande (un commerçant par commande), mode de réception, statut, montant |
| `order_items` | Lignes de commande avec le prix au moment de l'achat |
| `order_status_history` | Historique des changements de statut |
| `reviews` | Avis (préparé pour une évolution) |
| `contact_messages` | Messages du formulaire de contact |

Les règles importantes sont aussi des contraintes : `CHECK (discounted_price <= original_price * 0.70)`, statuts limités par `CHECK`, clés étrangères entre offres, vendeurs et commandes.

### 3.3 Cycle de vie d'une commande

```
PENDING ──▶ CONFIRMED ──▶ PREPARING ──▶ READY_FOR_PICKUP ──┐
   │                                └─▶ OUT_FOR_DELIVERY ──┴─▶ COMPLETED
   └─▶ CANCELLED (par le client, seulement en attente)
```

Seules ces transitions sont acceptées par l'API (`PATCH /api/orders/{id}/status`) ; chaque changement est historisé.

### 3.4 Organisation du frontend

```
frontend/src/app/
├── core/     services, guards, interceptor, validateurs, modèles
├── shared/   composants réutilisables (hero, cartes d'offre, carrousels,
│             barre de filtres, carte Leaflet, tiroir du panier) et pipes
└── pages/    une page par route (24 pages)
```

## 4. Réalisation du frontend Angular

Angular 20 avec des composants **standalone** (sans NgModule) et le nouveau control flow (`@if`, `@for`, `@switch`).

### 4.1 Composants et communication

Les composants partagés reçoivent leurs données par `input()` et préviennent leur parent par `output()` (équivalents des décorateurs `@Input` / `@Output`).

```ts
// shared/landing-hero.component.ts
readonly offerCount = input(0);
readonly featured = input<Offer | null>(null);
readonly searchSubmitted = output<string>();
```

```html
<!-- pages/landing-page.component.ts -->
<app-landing-hero [offerCount]="count()" (searchSubmitted)="onSearch($event)" />
```

Autres exemples : `category-carousel` (`categorySelected`), `filter-bar` (`filtersChange`), `cart-drawer` (`open` → `closed`).

### 4.2 Directives et pipes personnalisés

- `@for (offer of offers(); track offer.id)` et `@if` dans tous les gabarits.
- **`DiscountPipe`** calcule le pourcentage de remise : `-{{ offer | discount }}%`.
- **`TimeLeftPipe`** affiche le temps restant : `{{ offer.expiresAt | timeLeft }}` → « Encore 3 h ». Il accepte une date de référence pour être testé de façon déterministe.

### 4.3 Services et injection de dépendances

Toute la logique métier et l'accès aux données sont dans des services `@Injectable({ providedIn: 'root' })`, obtenus avec `inject()` : `AuthService`, `CartService`, `CatalogService`, `SellerOffersService`, `CategoryAdminService`, `OrdersService`, `SellerProfileService`, `DashboardService`, `ContactService`, `ApiErrorService`. Les services convertissent le format de l'API (`discounted_price`) en modèles typés (`discountedPrice`).

### 4.4 Routage et paramètres de route

`app.routes.ts` déclare les routes, leurs titres et leurs guards. Paramètres : `offers/:id`, `categories/:slug`, `seller/offers/:id/edit`. Le même composant `OfferFormPageComponent` crée ou modifie une offre selon la présence de `:id` :

```ts
protected readonly offerId = this.route.snapshot.paramMap.get('id');
```

### 4.5 Formulaires réactifs et validateurs personnalisés

Le formulaire d'offre est un `FormGroup` construit avec `FormBuilder`. Aux validateurs standards s'ajoutent cinq validateurs personnalisés (`core/validators.ts`) :

| Validateur | Règle |
|---|---|
| `minDiscountValidator(30)` | le prix réduit offre au moins 30 % de remise (validateur de groupe) |
| `dateOrderValidator('startsAt','expiresAt')` | la fin est après le début |
| `futureDateValidator()` | l'échéance est dans le futur |
| `atLeastOneCheckedValidator()` | au moins un mode de réception coché |
| `matchFieldsValidator('password','confirmPassword')` | confirmation du mot de passe à l'inscription |

```ts
export function minDiscountValidator(minPercent: number): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const original = Number(group.get('originalPrice')?.value);
    const discounted = Number(group.get('discountedPrice')?.value);
    if (!(original > 0) || !(discounted > 0)) return null;
    const actual = Math.round((1 - discounted / original) * 100);
    return actual >= minPercent ? null : { minDiscount: { required: minPercent, actual } };
  };
}
```

### 4.6 HttpClient et CRUD complet

| Entité | Lecture | Création | Modification | Suppression | Écran |
|---|---|---|---|---|---|
| Offres | `GET /api/offers/mine`, `GET /api/offers/{id}` | `POST /api/offers` | `PUT /api/offers/{id}` | `DELETE /api/offers/{id}` | `/seller/offers` |
| Catégories | `GET /api/categories` | `POST /api/categories` | `PUT /api/categories/{id}` | `DELETE /api/categories/{id}` | `/admin/categories` |

Après chaque création, modification ou suppression, le service met à jour son état local : la liste change sans recharger la page.

### 4.7 Gestion d'état avec les Signals

L'état partagé vit dans les services sous forme de Signals. Exemple du panier :

```ts
private readonly lineState = signal<CartLine[]>([]);
readonly lines = this.lineState.asReadonly();
readonly count = computed(() => this.lines().reduce((s, l) => s + l.quantity, 0));
readonly groups = computed<CartGroup[]>(() => /* un groupe par commerçant */);
```

L'en-tête, le tiroir, la page panier et le paiement lisent les mêmes Signals : une seule source de vérité, sans abonnement à gérer. `asReadonly()` empêche les composants de modifier l'état autrement que par les méthodes du service.

### 4.8 Bonus : guards et interceptor

- **Guards fonctionnels** (`core/auth.guard.ts`) : `authGuard` (connecté), `customerGuard` (client), et `roleGuard(...roles)` paramétrable, par exemple `roleGuard('SELLER', 'ADMIN')` sur l'espace vendeur. Un utilisateur non connecté est redirigé vers `/login?returnUrl=...`.
- **Interceptor fonctionnel** (`core/api.interceptor.ts`) : ajoute `Authorization: Bearer <token>` aux requêtes `/api/`, et centralise les erreurs HTTP dans `ApiErrorService`, qui affiche un message global. Un `HttpContextToken` permet à un écran de gérer lui-même ses erreurs.

Le guard améliore l'expérience ; la sécurité réelle reste côté API, qui vérifie toujours le token et le rôle.

## 5. API REST et documentation Swagger

API **Express 5 + TypeScript**, un routeur par ressource : `auth`, `categories`, `sellers`, `offers`, `orders`, `dashboard`, `contact`.

- **Validation** : chaque corps de requête est validé par un schéma **zod** ; une erreur renvoie `400` avec le détail.
- **Sécurité** : mots de passe hachés avec **bcrypt** (coût 12), **JWT** signé (durée 1 h), middleware `authenticate` (`401`) puis `authorize(...)` (`403`), requêtes SQL paramétrées, en-têtes de sécurité côté Nginx. En production, l'API refuse un secret JWT de moins de 32 caractères.
- **Commandes transactionnelles** : `BEGIN … COMMIT` (ou `ROLLBACK`), lecture des offres avec `SELECT … FOR UPDATE` pour verrouiller le stock, décrément `quantity = quantity - $1`. Un panier multi-commerçants (`POST /api/orders/checkout`) crée toutes ses commandes dans une seule transaction.

**Swagger UI** est servi sur `http://localhost:3000/swagger` (document JSON sur `/swagger.json`). Les **29 opérations** sont décrites avec résumé, paramètres, corps de requête, codes de réponse et schéma de sécurité `bearerAuth` (bouton « Authorize »).

![Swagger UI de l’API Barkaa](captures/12-swagger.png)
*Swagger UI : opérations groupées par ressource, bouton « Authorize » pour le JWT (capture complète : `docs/swagger.png`).*

## 6. Interface et parcours utilisateur

L'identité visuelle (jaune beurre, chocolat, typographies Fraunces et DM Sans, photos détourées) est animée : bandeau défilant, cartes qui se soulèvent au survol, tiroir du panier qui glisse, illustrations qui flottent. Les animations sont désactivées si l'utilisateur demande moins de mouvement (`prefers-reduced-motion`).

![Accueil](captures/01-accueil.png)
*Figure 1 — Accueil : recherche, offres du jour, catégories, offres proches.*

![Marché](captures/02-marche.png)
*Figure 2 — Le marché : filtres, « autour de moi (5 km) » et carte OpenStreetMap.*

![Détail d'une offre](captures/03-detail-offre.png)
*Figure 3 — Détail d'une offre (route `/offers/:id`).*

![Tiroir du panier](captures/06-tiroir-panier.png)
*Figure 4 — Panier multi-commerçants dans le tiroir latéral (état en Signals).*

![Paiement](captures/07-paiement.png)
*Figure 5 — Paiement : un mode de réception par commerçant, une commande par commerçant (paiement simulé).*

![Mes offres](captures/08-vendeur-offres.png)
*Figure 6 — Espace vendeur : liste des offres avec modification et suppression.*

![Formulaire d'offre](captures/09-formulaire-validation.png)
*Figure 7 — Formulaire réactif : le validateur personnalisé refuse une remise de 20 %.*

![Catégories admin](captures/10-admin-categories.png)
*Figure 8 — Administration : CRUD des catégories.*

![Commerçants admin](captures/11-admin-commercants.png)
*Figure 9 — Administration : validation des commerçants et carte des boutiques.*

![Catégories](captures/04-categories.png)
*Figure 10 — Page des catégories.*

<img src="captures/05-mobile.png" alt="Accueil sur mobile" width="300">

*Figure 11 — Accueil sur téléphone (390 px).*

## 7. Choix techniques

| Choix | Justification | Alternative écartée |
|---|---|---|
| Angular 20, standalone, control flow `@if/@for` | Moins de configuration, gabarits plus lisibles, version actuelle | NgModules, `*ngIf`/`*ngFor` |
| Services + Signals | État partagé simple (panier, session) et réactif, sans abonnement à gérer | NgRx, jugé trop lourd pour cette taille |
| Guards et interceptor fonctionnels | Style recommandé, `inject()`, `roleGuard` paramétrable | Classes `CanActivate` |
| Express + TypeScript + zod | Même langage que le frontend ; zod valide à l'exécution ce que TypeScript ne voit qu'à la compilation | Spring Boot, ASP.NET Core |
| PostgreSQL | Données relationnelles, transactions et verrous pour le stock, contraintes `CHECK` | Base NoSQL |
| JWT + bcrypt | API sans session serveur, adaptée à une SPA ; mots de passe hachés et salés | Sessions serveur |
| Token en `sessionStorage` | Disparaît à la fermeture de l'onglet | Cookie `HttpOnly` (plus sûr face au XSS, mais demande une protection CSRF) |
| Leaflet + OpenStreetMap | Gratuit, sans clé d'API, chargé à la demande | Google Maps |
| Nginx en proxy | Une seule origine, pas de CORS, image finale légère | Servir Angular depuis Express |

## 8. Tests

| Partie | Outil | Résultat |
|---|---|---|
| Frontend | Karma + Jasmine (`npm run test:ci`) | **61 tests réussis** |
| API | `node:test` + tsx (`npm test`) | **29 tests réussis**, 1 test d'intégration PostgreSQL ignoré sans base |

Ce qui est couvert :

- **Services** : `CartService` (ajout, stock, offres expirées, panier multi-commerçants), `SellerOffersService` et `CatalogService` (requêtes HTTP vérifiées avec `HttpTestingController`), `AuthService`, `OrdersService`, `ContactService`, `DashboardService`.
- **Composants** : `App` (navigation, ouverture du tiroir), pages d'accueil, de paiement, FAQ, contact et pages d'information.
- **Pipes et validateurs** : `pipes.spec.ts`, `validators.spec.ts`.
- **API** : autorisation par rôle (`403`), politique d'authentification, prix minimum de 30 %, rayon de 5 km, document OpenAPI, création de commandes multi-commerçants.

Exemple de test de service HTTP, sans réseau réel :

```ts
service.load();
http.expectOne('/api/offers/mine').flush({ items: [apiOffer] });
expect(service.offers()[0].discountedPrice).toBe(12);
```

## 9. Conteneurisation avec Docker

```bash
docker compose up --build
```

| Service | Image | Rôle |
|---|---|---|
| `db` | `postgres:17-alpine` | Base de données, volume `postgres_data`, contrôle de santé `pg_isready` |
| `api` | `backend/Dockerfile` | API ; démarre quand la base est saine, applique les migrations |
| `seed` | `backend/Dockerfile` | Charge les comptes et offres de démonstration, puis s'arrête |
| `frontend` | `frontend/Dockerfile` | Nginx sert Angular et relaie `/api/` |

- **Frontend** : build multi-étapes, `node:22-alpine` compile Angular, puis seul le dossier compilé est copié dans `nginx:alpine`. `try_files … /index.html` permet de rafraîchir n'importe quelle route Angular.
- **API** : build multi-étapes, `npm ci --omit=dev` dans l'image finale, exécution avec l'utilisateur `node` (pas root).
- **Configuration** : `.env.example` documente toutes les variables ; `.env` est ignoré par Git ; le compose fournit des valeurs de développement par défaut pour démarrer sans configuration. `.dockerignore` exclut `node_modules`, `dist` et les fichiers `.env`.

| Accès | URL |
|---|---|
| Application | http://localhost:4200 |
| Swagger UI | http://localhost:3000/swagger |
| Santé de l'API | http://localhost:3000/api/health |

## 10. Gestion de projet

- **Kanban** : projet GitHub « Suivi du projet - Barkaa », colonnes 📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé. Chaque tâche est une issue avec responsable, description, date limite et état ; un modèle d'issue (`.github/ISSUE_TEMPLATE/tache.yml`) impose ces champs. Le détail est dans `.github/KANBAN.md`.
- **Déroulement** : socle, API et fonctionnalités principales du 3 au 4 décembre (phases 1 à 9), puis page d'accueil, pages d'information, refonte visuelle et documentation du 8 au 11 décembre.
- **Git** : les premières phases ont été commitées directement sur `main`. Depuis le 14 décembre, chaque tâche part d'une branche (`chore/…`, `docs/…`, `feature/…`) et est intégrée par Pull Request. Avec le recul, travailler par branche dès le début aurait donné un historique plus régulier et plus lisible.

## 11. Limites et perspectives

- **Paiement** simulé : brancher une passerelle de paiement réelle.
- **Session** : pas de rafraîchissement du token ; passer à un cookie `HttpOnly` avec jeton de rafraîchissement.
- **Panier** conservé en mémoire : il est perdu au rechargement de la page ; le sauvegarder dans le navigateur ou côté serveur.
- **Stock** : non restitué à l'annulation d'une commande.
- **Temps restant** : le pipe `timeLeft` est pur et ne se met pas à jour seul si la page reste ouverte ; ajouter un minuteur en Signal.
- **Qualité** : ajouter des tests de bout en bout (Playwright) et une intégration continue qui lance les tests à chaque Pull Request.

## 12. Sources et crédits

- Frameworks et bibliothèques : Angular, Express, PostgreSQL, zod, jsonwebtoken, bcryptjs, swagger-ui-express, Leaflet.
- Cartes : tuiles © contributeurs OpenStreetMap.
- Polices : DM Sans, Fraunces, Gochi Hand, Aref Ruqaa (Google Fonts, licence SIL OFL).
- Photos : Wikimedia Commons (CC0, domaine public, CC BY, CC BY-SA) ; auteur, licence et lien de chaque image dans `frontend/public/images/offers/CREDITS.md` et sur la page Mentions légales.
- Illustrations de `public/images/landing/` : créées avec Canva.

## 13. Conclusion

Barkaa couvre l'ensemble des principes demandés : composants réutilisables communiquant par entrées et sorties, directives et pipes personnalisés, services injectés, routage paramétré, formulaires réactifs avec validateurs personnalisés, CRUD complet via HttpClient, état en Signals et tests, auxquels s'ajoutent les guards et l'interceptor. L'API est entièrement documentée dans Swagger UI et l'ensemble démarre avec une seule commande Docker.

Le projet m'a surtout appris à placer chaque règle au bon endroit : l'interface pour guider l'utilisateur, l'API pour protéger, la base de données pour garantir la cohérence.
