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

## Phase 6 — Géolocalisation

- La marketplace peut rechercher autour de la position après clic explicite; la permission est facultative.
- Sans accès à la position, la recherche par ville reste disponible.
- Le filtre Grand Tunis utilise une zone géographique approximative et les offres géolocalisées sont affichées sur une carte OpenStreetMap.
- Les marqueurs sont arrondis à deux décimales et regroupés par zone; l’API limite la recherche par rayon à 100 km (25 km par défaut).

## Phase 7 — Panier et commandes

- panier Angular géré par Signals, quantités limitées au stock connu et offres d’un même vendeur;
- checkout avec retrait ou livraison; l’adresse est obligatoire pour la livraison;
- paiement explicitement simulé, sans collecte ni débit de données bancaires;
- historique client depuis `GET /api/orders/mine`, avec lignes, totaux et statuts;
- le backend revérifie le stock, le prix et les modes de réception au moment de créer la commande.

## Phase 8 — Dashboards

- `/account` affiche un tableau de bord différent selon le rôle connecté.
- Les endpoints `/api/dashboard/customer`, `/api/dashboard/seller` et `/api/dashboard/admin` appliquent l’autorisation côté serveur et ne retournent que les données utiles au rôle.
- Les vues présentent des statistiques issues de PostgreSQL, des graphiques, les états de chargement/erreur/vide et la modération des demandes vendeur pour l’administration.
- L’espace vendeur requiert un profil approuvé; les commandes exposées au vendeur n’incluent pas l’adresse de livraison du client.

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

