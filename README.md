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
- L’accueil présente les catégories, les vendeurs, les offres réelles de l’API, les filtres URL et un formulaire contact.
- Les exemples visibles se chargent avec le seed de développement documenté en Phase 10; aucun catalogue fictif n’est injecté dans l’application.
- `/register` crée un compte client; bcrypt stocke un hash du mot de passe. Le profil peut modifier nom/e-mail et changer le mot de passe après vérification de l’ancien.
- Les messages du formulaire sont validés puis enregistrés dans PostgreSQL (`contact_messages`); aucun envoi d’e-mail automatique n’est configuré.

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

## Phase 9 — Tests

- Dans `backend`, `npm test` lance les tests unitaires avec un client PostgreSQL simulé.
- L’intégration réelle utilise `TEST_DATABASE_URL` vers une base dédiée dont le nom contient un segment `test`, puis lance `npm run test:integration`. Le test crée et supprime un schéma isolé.
- Dans `frontend`, `npm run test:ci` lance les tests unitaires et composants en mode headless; définir `CHROME_BIN` vers Edge/Chrome installé si nécessaire.
- `npm run test:e2e` lance le parcours navigateur marketplace → panier → checkout → historique; les appels API sont simulés pour ce test. Définir `CHROME_BIN` ou `PLAYWRIGHT_EXECUTABLE_PATH` vers Edge/Chrome installé, ou installer Chromium avec `npx playwright install chromium`.

## Phase 10 — Exécution Docker

### Préparer et démarrer

1. Installer Docker Desktop et vérifier que Docker Compose v2 est disponible.
2. Copier `.env.example` vers `.env`, définir `POSTGRES_PASSWORD` et générer un secret JWT d’au moins 32 caractères, par exemple :

   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
   ```

3. Démarrer les services depuis la racine du dépôt :

   ```powershell
   docker compose up --build -d
   docker compose ps
   ```

   PostgreSQL est contrôlé par `pg_isready`; l’API attend sa disponibilité, exécute les migrations idempotentes, puis le frontend attend le healthcheck de l’API.

### Adresses et configuration

- Frontend/Nginx : `http://localhost:8080` (SPA fallback et proxy `/api/` vers l’API).
- API : `http://localhost:3000/api/health`; Swagger : `http://localhost:3000/swagger`.
- Ports configurables dans `.env` : `POSTGRES_PORT` (5432), `API_PORT` (3000), `FRONTEND_PORT` (8080).
- `JWT_SECRET` est obligatoire en production et doit contenir au moins 32 caractères. `JWT_EXPIRES_IN` vaut `1h` par défaut.
- Le volume Docker `postgres_data` conserve les données lors de `docker compose down`. Ne pas utiliser `docker compose down -v` sauf si la suppression des données est voulue.

### Données de démonstration (développement uniquement)

Le seed est opt-in, idempotent et destiné à une base de développement. Après le démarrage de l’API, dans PowerShell :

```powershell
$env:SEED_PASSWORD = Read-Host "Mot de passe des comptes de démonstration (12 à 72 caractères)"
docker compose run --rm -e NODE_ENV=development -e ALLOW_DEMO_SEED=true -e SEED_PASSWORD api npm run seed
Remove-Item Env:SEED_PASSWORD
```

Le même mot de passe est appliqué aux comptes de démonstration `admin@barkaa.local`, `customer@barkaa.local`, `taxipizza@barkaa.local`, `nuveole@barkaa.local`, `takacim@barkaa.local` et `monoprix@barkaa.local`. Le seed réinitialise les quantités et dates des offres de démonstration à chaque exécution. Les remises respectent le minimum métier de 30 %; la box dessert est donc à 20 → 14 TND. Ne pas exécuter ce seed sur une base de production.

Le backend est construit en plusieurs étapes; l’image d’exécution n’inclut que les dépendances de production et tourne sous l’utilisateur `node`. Nginx sert les fichiers Angular et transmet `/api/` au service Compose `api`.

Le [rapport de livraison](./docs/PHASE10_RELEASE_REPORT.md) et la [présentation du projet](./docs/PHASE10_PRESENTATION.md) sont disponibles; le parcours E2E régénère une capture avec API simulée.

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

