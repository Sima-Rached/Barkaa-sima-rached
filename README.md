# Barkaa — marché anti-gaspillage de proximité

Barkaa est une application web qui permet aux commerçants (boulangeries, épiceries, restaurants) de vendre leurs invendus du jour avec **au moins 30 % de remise**. Les clients réservent en ligne, puis récupèrent leur commande en boutique ou se font livrer.

![Accueil](docs/design-accueil.png)

| Couche | Technologie |
|---|---|
| Frontend | Angular 20 (composants standalone, Signals, formulaires réactifs), servi par Nginx |
| API REST | Node.js 22, Express 5, TypeScript, Zod, JWT, documentée avec OpenAPI / Swagger UI |
| Base de données | PostgreSQL 17 |
| Conteneurs | Docker, Docker Compose |

---

## 🚀 Lancement

### Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Docker Compose v2)
- Ports libres : `4200`, `3000` et `5432`

### Commande unique

```bash
docker compose up --build
```

Aucun fichier `.env` n'est nécessaire : `docker-compose.yml` fournit des valeurs de développement. Pour les modifier, copier `.env.example` vers `.env`.

Ordre de démarrage : PostgreSQL (healthcheck) → API (migrations automatiques) → `seed` (données de démo, puis le conteneur s'arrête) → frontend.

### URL d'accès

| Service | URL |
|---|---|
| Application Angular | http://localhost:4200 |
| Swagger UI | http://localhost:3000/swagger |
| Document OpenAPI (JSON) | http://localhost:3000/swagger.json |
| Santé de l'API | http://localhost:3000/api/health |

### Comptes de démonstration

Mot de passe : la valeur de `SEED_PASSWORD` dans `.env` (par défaut `Barkaa2026!demo` si la variable n'est pas définie).

| Rôle | E-mail | Ce qu'on peut tester |
|---|---|---|
| Client | `customer@barkaa.local` | panier multi-commerçants, commande, historique |
| Vendeur | `takacim@barkaa.local` | sa boutique et sa position (`/seller/shop`), CRUD de ses offres (`/seller/offers`) |
| Administrateur | `admin@barkaa.local` | espace admin (`/admin`) : validation des commerçants (`/admin/sellers`), catégories (`/admin/categories`) |

Se connecter en administrateur : **Connexion** → `admin@barkaa.local` + le mot de passe ci-dessus. La connexion ouvre directement `/admin` ; le menu du compte donne accès aux onglets d'administration.

Parcours vendeur : **Devenir vendeur partenaire** (`/devenir-vendeur`) crée un compte vendeur et sa boutique (avec sa position sur la carte). La boutique reste « En attente » jusqu'à sa validation dans `/admin/sellers` ; le vendeur suit son statut dans `/seller/shop` et peut publier ses offres une fois validé.

Photos des offres et détourages : `frontend/public/images/offers/` et `frontend/public/images/deco/` (Wikimedia Commons, auteurs et licences dans `frontend/public/images/offers/CREDITS.md` et sur la page Mentions légales).

Arrêt : `docker compose down`. Pour supprimer aussi les données : `docker compose down -v`.

---

## 📘 API REST et Swagger UI

![Swagger UI](docs/swagger.png)

Chaque endpoint est documenté : description, paramètres, corps de requête, codes de réponse et sécurité Bearer JWT.

**Entités avec CRUD complet** (consommées par Angular via `HttpClient`) :

| Entité | GET | POST | PUT | DELETE | Écran Angular |
|---|---|---|---|---|---|
| Offres | `/api/offers`, `/api/offers/{id}`, `/api/offers/mine` | `/api/offers` | `/api/offers/{id}` | `/api/offers/{id}` | `/seller/offers`, `/seller/offers/new`, `/seller/offers/:id/edit` |
| Catégories | `/api/categories` | `/api/categories` | `/api/categories/{id}` | `/api/categories/{id}` | `/admin/categories` |

Autres ressources : authentification (`/api/auth/*`), vendeurs (`/api/sellers/*`), commandes (`/api/orders/*`), tableaux de bord par rôle (`/api/dashboard/*`) et contact (`/api/contact`).

---

## 🅰️ Principes Angular mis en œuvre

| Principe | Où le trouver |
|---|---|
| Composants réutilisables, `input()` / `output()` | `shared/landing-hero` (`offerCount`, `featured` → `searchSubmitted`), `shared/filter-bar` (`filtersChange`), `shared/category-carousel` (`categorySelected`), `shared/vendor-carousel` (`vendorSelected`), `shared/landing-offer-card` |
| Directives structurelles | `@if`, `@for`, `@switch` dans tous les templates |
| **Pipes personnalisés** | `shared/pipes/discount.pipe.ts` (`offer \| discount` → % de remise), `shared/pipes/time-left.pipe.ts` (`date \| timeLeft` → « Encore 3 h ») |
| Services et injection de dépendances | `core/*.service.ts` (`inject()`) : catalogue, panier, commandes, authentification, offres vendeur, catégories admin |
| Routage et paramètres de route | `app.routes.ts` : `/offers/:id`, `/seller/offers/:id/edit`, routes enfants, query params pour les filtres |
| **Formulaires réactifs et validateurs personnalisés** | `core/validators.ts` : `matchFieldsValidator` (inscription), `minDiscountValidator(30)`, `dateOrderValidator`, `futureDateValidator`, `atLeastOneCheckedValidator` (formulaire d'offre) |
| HttpClient (CRUD complet) | `core/seller-offers.service.ts`, `core/category-admin.service.ts` |
| Gestion d'état avec Signals | `CartService` (panier), `SellerOffersService` / `CategoryAdminService` (`signal`, `computed`, `asReadonly`), `AuthService` |
| Tests unitaires | services (`seller-offers`, `cart`, `catalog`, `orders`, `auth`…), composants (`checkout`, `landing`, `contact`, `faq`), pipes et validateurs |
| **Bonus : guards** | `core/auth.guard.ts` : `authGuard`, `customerGuard`, `roleGuard('SELLER', 'ADMIN')` |
| **Bonus : interceptor** | `core/api.interceptor.ts` : ajout du token Bearer et gestion centralisée des erreurs (`ApiErrorService`) |

---

## 🧪 Tests

```bash
# Frontend (54 tests) — définir CHROME_BIN vers Chrome ou Edge si nécessaire
cd frontend && npm ci && npm run test:ci

# Backend (tests unitaires avec client PostgreSQL simulé)
cd backend && npm ci && npm test

# Parcours E2E Playwright (API simulée)
cd frontend && npm run test:e2e
```

## 💻 Développement sans Docker

```bash
cd backend && npm ci && npm run dev     # API sur :3000 (PostgreSQL requis, variables PG*)
cd frontend && npm ci && npm start      # Angular sur :4200, proxy /api → :3000
```

---

## 📁 Structure du dépôt

```
├── README.md
├── docker-compose.yml        # db + api + seed + frontend
├── .env.example
├── frontend/                 # Angular + Dockerfile multi-étapes (Node → Nginx) + nginx.conf
├── backend/                  # API Express + Dockerfile multi-étapes + migrations SQL
├── docs/                     # captures d'écran
├── rapport/                  # rapport du projet
└── presentation/             # support de soutenance
```

## 🌿 Organisation Git

- Les premières phases (socle, API, marketplace, panier, tableaux de bord, tests, refonte visuelle) ont été commitées directement sur `main`.
- Depuis le 14 décembre 2026, chaque tâche part d’une branche dédiée (`chore/…`, `docs/…`, `feature/…`) et est intégrée par Pull Request après relecture.
- Suivi des tâches sur le Kanban GitHub Projects « Suivi du projet - Barkaa » : 📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé.

## 📚 Sources externes

- [Angular](https://angular.dev), [Express](https://expressjs.com), [PostgreSQL](https://www.postgresql.org), [Zod](https://zod.dev)
- [swagger-ui-express](https://github.com/scottie1984/swagger-ui-express) pour Swagger UI
- [Leaflet](https://leafletjs.com) et les tuiles [OpenStreetMap](https://www.openstreetmap.org/copyright) (© contributeurs OpenStreetMap) pour la carte
- Polices [DM Sans](https://fonts.google.com/specimen/DM+Sans), [Fraunces](https://fonts.google.com/specimen/Fraunces), [Gochi Hand](https://fonts.google.com/specimen/Gochi+Hand) et [Aref Ruqaa](https://fonts.google.com/specimen/Aref+Ruqaa) (Google Fonts, licence SIL OFL)
- Photos des offres (`frontend/public/images/offers/`) et détourages décoratifs (`frontend/public/images/deco/`, fond blanc rendu transparent) : [Wikimedia Commons](https://commons.wikimedia.org), licences CC0, domaine public, CC BY et CC BY-SA ; auteur, licence et lien de chaque image dans `frontend/public/images/offers/CREDITS.md` et sur la page Mentions légales
- Style visuel inspiré de l’esthétique des boutiques en ligne « artisanales » (couleurs beurre/chocolat, typographie serif, tiroir de panier) ; aucun logo ni visuel d’une marque tierce n’est réutilisé
- Illustrations de `frontend/public/images/landing/` : créées avec [Canva](https://www.canva.com) (éléments de la bibliothèque Canva, utilisés selon sa [licence de contenu](https://www.canva.com/policies/content-license-agreement/)) ; les quatre `offer-*.svg` sont des illustrations génériques dessinées pour le projet
