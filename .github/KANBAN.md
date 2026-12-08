# Kanban GitHub recommandé

## Projet distant
- **Projet** : [Barkaa Scrum](https://github.com/users/Sima-Rached/projects/1)
- **Issues Phase 2** :
  - [#1 Inscription utilisateur](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/1)
  - [#2 Connexion JWT](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/2)
  - [#3 Autorisation par rôle](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/3)
  - [#4 Profils vendeurs](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/4)
  - [#5 CRUD catégories](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/5)

Créer un projet GitHub Projects nommé **Barkaa Scrum** et utiliser ces colonnes :

1. **Backlog**
2. **Ready**
3. **In Progress**
4. **In Review**
5. **Done**

## Règles de mouvement
- Une issue reste en **Backlog** tant que ses dépendances ne sont pas identifiées.
- Une issue passe en **Ready** lorsque son objectif, ses critères d’acceptation et ses labels sont complets.
- Une issue passe en **In Progress** uniquement lorsqu’un développeur est assigné.
- Une issue passe en **In Review** lorsqu’une Pull Request est ouverte.
- Une issue passe en **Done** lorsqu’elle est mergée dans `main` et que ses critères d’acceptation sont vérifiés.

## WIP limits
- Ready : aucune limite
- In Progress : 2 maximum
- In Review : 3 maximum

## Priorité initiale
Le sprint Phase 2 doit commencer par :
1. Issue 1 — Inscription utilisateur — **In Review**
2. Issue 2 — Connexion JWT — **In Review**
3. Issue 3 — Autorisation par rôle — **In Review**
4. Issue 4 — Profils vendeurs — **In Review**
5. Issue 5 — CRUD catégories — **In Review**

## Mise à jour du 3 décembre 2026
- Les routes `/api/auth/register`, `/api/auth/login` et `/api/auth/me` ont été implémentées.
- Les garde-fous JWT et rôles ont été ajoutés.
- Le profil vendeur et la modération sont disponibles.
- Le CRUD administrateur des catégories est disponible avec pagination.
- La migration PostgreSQL Phase 2 est ajoutée.
- Les tests d’autorisation passent et le backend compile.
- La validation Docker reste bloquée localement tant que Docker n’est pas installé.

## Phase 3 — Mise à jour
- [#6 Modèle métier Phase 3](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/6)
- [#7 CRUD des offres](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/7)
- [#8 Recherche, filtres et pagination](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/8)
- [#9 Commandes transactionnelles](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/9)
- [#10 Transitions des commandes](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/10)
- Les migrations PostgreSQL Phase 3 ont été ajoutées.
- Les routes `/api/offers` et `/api/orders` sont implémentées.
- Les tests de remise minimale passent.
- Les builds backend passent.

## Phase 4 — Mise à jour
- [#11 Swagger/OpenAPI](https://github.com/Sima-Rached/Barkaa-sima-rached/issues/11)
- Swagger UI sera disponible à `/swagger`.
- Le document OpenAPI sera disponible à `/swagger.json`.
- Les routes, schémas, paramètres, réponses HTTP et JWT Bearer sont documentés.
- Issue #11 est encore en **Backlog** sur le projet GitHub; la déplacer après validation.

## Phase 5 — Interface Angular
- Layout responsive, landing page, marketplace filtrable, détail d’offre, connexion et espace protégé implémentés.
- Build de production réussi; les deux tests Angular passent avec Edge headless.
- Issues GitHub Phase 5 à créer et ajouter au projet **Barkaa Scrum** après validation des tests.
- État local : implémentation terminée, revue et synchronisation distantes en attente.

## Phase 6 — Géolocalisation et carte
- Recherche par rayon autour de la position uniquement après clic; les coordonnées ne sont pas ajoutées à l’URL.
- Filtres Grand Tunis et ville, rayon de 25 km, avec saisie de ville comme solution de repli.
- Carte OpenStreetMap; positions d’offres arrondies à deux décimales et offres regroupées par zone.
- L’approbation d’un vendeur exige désormais une ville; les coordonnées doivent être fournies par paire.
- Issues GitHub Phase 6 et placement dans le projet à synchroniser après validation.
- Builds et tests ciblés réussis; migration PostgreSQL ajoutée, mais non exécutée faute de Docker.

## Phase 7 — Panier et commandes
- Panier réactif avec Signals, limites de stock et panier mono-vendeur; modes de réception incompatibles refusés.
- Checkout protégé avec retrait/livraison, adresse requise pour la livraison et simulation clairement sans débit réel.
- Historique des commandes accessible aux clients; commandes et prix restent validés par l’API.
- Builds backend/frontend réussis; 13 tests backend et 5 tests frontend passent.
- Issues GitHub Phase 7 à créer et ajouter au projet **Barkaa Scrum** après validation.

## Phase 8 — Dashboards par rôle
- Endpoints protégés `/api/dashboard/customer`, `/seller` et `/admin`; les données vendeur et client sont filtrées côté serveur.
- Espace client avec totaux et commandes récentes; espace vendeur avec offres, commandes, ventes et statistiques.
- Espace administrateur avec agrégats, utilisateurs récents et demandes vendeur; approbation/suspension directement depuis le tableau de bord.
- Graphiques simples calculés à partir des réponses API; états de chargement, erreur et absence de données prévus.
- Builds backend/frontend réussis; 13 tests backend et 7 tests frontend réussis.
- Issue GitHub Phase 8 et placement dans le projet à synchroniser après validation distante.

## Phase 9 — Qualité et tests
- Tests Angular pour auth/catalogue/commandes/dashboard/panier et test ciblé du checkout.
- Service de création de commandes isolé; tests avec client PostgreSQL simulé couvrent commit, rollback stock et erreur DB.
- Test Playwright Edge couvre marketplace → panier → livraison simulée → historique (API interceptée).
- Test d’intégration PostgreSQL réel isolé dans un schéma temporaire; non exécuté localement car aucun service PostgreSQL/Docker n’est disponible.
- Résultats : backend 16 réussis; Angular 13 réussis; E2E Edge 1 réussi. Le test PostgreSQL réel est explicitement ignoré sans `TEST_DATABASE_URL`.
- État local : intégration PostgreSQL à exécuter sur une base de test avec `TEST_DATABASE_URL`; issue GitHub Phase 9 à synchroniser.

## Phase 10 — Production et déploiement
- Compose orchestre PostgreSQL, API et frontend avec healthchecks; Nginx sert la SPA et proxyfie `/api/`.
- L’API exige un `JWT_SECRET` robuste en production et son image exécute Node sous un utilisateur non-root.
- Seed de démonstration idempotent protégé par `ALLOW_DEMO_SEED=true` et un mot de passe fourni hors du dépôt.
- README décrit ports, variables, démarrage, persistance du volume et seed de développement; rapport et présentation ajoutés dans `docs/`.
- Build backend et frontend, tests backend (20 réussis), tests Angular (13 réussis), parcours E2E Edge (1 réussi, capture produite) et parsing statique du Compose réussis; test Docker bloqué localement car Docker Desktop n’est pas disponible.
