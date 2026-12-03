# Barkaa-sima-rached

## Phase 2 — Backend de base

L'API Express inclut:

- inscription et connexion JWT;
- mots de passe bcrypt;
- autorisation par rôles `CUSTOMER`, `SELLER`, `ADMIN`;
- profils vendeurs et modération;
- CRUD administrateur des catégories;
- pagination des catégories;
- migration PostgreSQL automatique au démarrage;
- réponses HTTP cohérentes 400, 401, 403, 404, 409 et 500.

## Phase 3 — Offres et commandes

- offres publiques avec recherche, filtres, catégorie, ville et prix;
- CRUD vendeur avec remise minimale de 30 %;
- création de commande transactionnelle avec verrouillage des offres;
- décrément atomique du stock;
- prix unitaires figés dans les lignes de commande;
- transitions séquentielles des statuts;
- historique des changements de statut;
- annulation client limitée aux commandes `PENDING`.

### Routes Phase 3

- `GET /api/offers`
- `GET /api/offers/:id`
- `POST /api/offers`
- `PUT /api/offers/:id`
- `DELETE /api/offers/:id`
- `GET /api/orders/mine`
- `POST /api/orders`
- `PATCH /api/orders/:id/status`

## Swagger

- Interface: `http://localhost:3000/swagger`
- Document OpenAPI: `http://localhost:3000/swagger.json`
- Authentification: schéma Bearer JWT
- Les statuts HTTP principaux sont décrits: 400, 401, 403, 404, 409, 201, 204 et 500

## Phase 5 — Interface Angular

- landing page Barkaa et navigation responsive;
- marketplace alimenté par l'API avec recherche, catégorie, ville, prix maximum et pagination via l'URL;
- page de détail d'offre et états de chargement, erreur et résultats vides;
- connexion JWT, route `/account` protégée, interceptor Bearer et gestion centralisée des erreurs.

Dans `frontend`, exécuter `npm run build` pour compiler le frontend et `npm test` pour lancer les tests Angular.

### Variables requises

Copier `.env.example` vers `.env`, puis fournir au minimum un `JWT_SECRET` robuste.

### Routes principales

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/categories`
- `POST /api/categories`
- `PUT /api/categories/:id`
- `DELETE /api/categories/:id`
- `POST /api/sellers/request`
- `PATCH /api/sellers/:id/status`

