# Barkaa Scrum Backlog

## Informations Scrum
- **Produit** : Barkaa, marketplace alimentaire de proximité
- **Sprint actif** : Phase 10 — Production
- **Capacité indicative** : 5 issues prioritaires par sprint
- **Définition de fini** : code testé, erreurs HTTP gérées, données validées, documentation mise à jour et issue liée à une Pull Request

## Étiquettes recommandées
- `phase-1`, `phase-2`, `phase-3`, `phase-4`, `phase-5`
- `phase-6`, `phase-7`, `phase-8`, `phase-9`, `phase-10`
- `backend`, `frontend`, `database`, `security`, `testing`, `devops`, `documentation`
- `priority:high`, `priority:medium`, `priority:low`
- `type:epic`, `type:story`, `type:task`, `type:bug`

## Epic 1 — Initialisation et infrastructure
### Issue 1 — Finaliser la base Angular, Express et PostgreSQL
**Phase** : 1
**Priorité** : High
**Statut initial** : Done

**Critères d’acceptation**
- Angular, Express TypeScript et PostgreSQL sont configurés.
- Docker Compose démarre les trois services.
- L’endpoint `/api/health` fonctionne.
- Les commandes de build frontend/backend sont documentées.

## Epic 2 — Backend de base
### Issue 2 — Implémenter l’inscription utilisateur
**Phase** : 2
**Priorité** : High
**Labels** : `phase-2`, `backend`, `security`, `priority:high`
**Statut** : In Review

**Critères d’acceptation**
- L’inscription valide les données avec Zod ou l’équivalent.
- Le mot de passe est hashé avec bcrypt.
- Les champs sensibles ne sont jamais retournés.
- Un e-mail déjà utilisé retourne HTTP 409.
- Les données invalides retournent HTTP 400.

### Issue 3 — Implémenter la connexion JWT
**Phase** : 2
**Priorité** : High
**Labels** : `phase-2`, `backend`, `security`, `priority:high`
**Statut** : In Review

**Critères d’acceptation**
- Les identifiants sont vérifiés côté backend.
- Un utilisateur absent ou un mot de passe incorrect retourne HTTP 401.
- Un token d’accès JWT est généré.
- Le token porte l’identifiant utilisateur et son rôle.
- Les variables JWT sensibles viennent de l’environnement.

### Issue 4 — Ajouter le middleware d’autorisation par rôle
**Phase** : 2
**Priorité** : High
**Labels** : `phase-2`, `backend`, `security`, `priority:high`
**Statut** : In Review

**Critères d’acceptation**
- Les rôles CUSTOMER, SELLER et ADMIN sont définis.
- Les routes protégées sans token retournent HTTP 401.
- Une requête avec un rôle insuffisant retourne HTTP 403.
- Les vendeurs ne peuvent modifier que leurs propres données.
- Les catégories ne sont modifiables que par un administrateur.

### Issue 5 — Créer les profils vendeurs et leur approbation
**Phase** : 2
**Priorité** : High
**Labels** : `phase-2`, `backend`, `database`, `priority:high`
**Statut** : In Review

**Critères d’acceptation**
- Un utilisateur peut demander un profil vendeur.
- Les statuts PENDING, APPROVED et SUSPENDED sont appliqués.
- Un administrateur peut approuver ou suspendre un vendeur.
- Les coordonnées obligatoires sont séparées de l’adresse textuelle.
- Les vendeurs non approuvés ne peuvent pas publier d’offres.

### Issue 6 — Implémenter le CRUD administrateur des catégories
**Phase** : 2
**Priorité** : Medium
**Labels** : `phase-2`, `backend`, `database`, `priority:medium`
**Statut** : In Review

**Critères d’acceptation**
- Seul un administrateur peut créer, modifier ou supprimer une catégorie.
- Les noms sont uniques.
- Une suppression conflictuelle retourne HTTP 409.
- Les réponses utilisent les statuts HTTP documentés.
- L’API supporte la pagination.

## Epic 3 — Offres, stock et commandes
### Issue 7 — Modéliser le schéma Prisma métier
**Phase** : 3
**Priorité** : High
**Labels** : `phase-3`, `backend`, `database`, `priority:high`
**Statut** : In Progress

**Critères d’acceptation**
- Les entités User, Seller, Category, Offer, OfferImage, Order, OrderItem et Review sont présentes.
- Les prix commandés sont figés dans OrderItem.
- Les contraintes Prisma et les index sont documentés.
- Les relations et cardinalités sont expliquées.
- Les migrations sont reproductibles.

### Issue 8 — Implémenter le CRUD complet des offres
**Phase** : 3
**Priorité** : High
**Labels** : `phase-3`, `backend`, `database`, `priority:high`
**Statut** : In Progress

**Critères d’acceptation**
- Seul un vendeur approuvé peut créer une offre.
- La remise minimale est supérieure ou égale à 30 %.
- Le stock, les dates, les prix et les statuts sont validés.
- Une offre expirée ou épuisée est indisponible.
- Un vendeur ne peut modifier que ses propres offres.

### Issue 9 — Implémenter la recherche, les filtres et la pagination
**Phase** : 3
**Priorité** : Medium
**Labels** : `phase-3`, `backend`, `priority:medium`
**Statut** : In Progress

**Critères d’acceptation**
- Recherche par texte, catégorie, ville, prix et disponibilité.
- Les filtres sont validés côté API.
- Les résultats sont paginés.
- Les offres expirées ou épuisées sont exclues.
- Les paramètres et réponses sont décrits dans Swagger.

### Issue 10 — Sécuriser la création transactionnelle des commandes
**Phase** : 3
**Priorité** : High
**Labels** : `phase-3`, `backend`, `database`, `security`, `priority:high`
**Statut** : In Progress

**Critères d’acceptation**
- La création utilise une transaction atomique.
- Le stock est vérifié puis décrémenté dans la transaction.
- Les prix sont recalculés depuis PostgreSQL.
- Les lignes conservent les prix appliqués.
- Une erreur annule complètement la transaction.
- Les transitions de statut sont validées selon le rôle.

### Issue 11 — Implémenter les transitions et l’historique des commandes
**Phase** : 3
**Priorité** : High
**Labels** : `phase-3`, `backend`, `database`, `priority:high`
**Statut** : In Progress

**Critères d’acceptation**
- PENDING, CONFIRMED, PREPARING, READY_FOR_PICKUP, OUT_FOR_DELIVERY, COMPLETED, CANCELLED sont appliqués.
- Chaque acteur ne peut effectuer que les transitions autorisées.
- Customer ne peut annuler qu’une commande PENDING.
- Les transitions interdites retournent HTTP 409.
- Un changement est enregistré et visible dans l’historique.

## Epic 4 — Documentation API Swagger
### Issue 12 — Générer et valider Swagger/OpenAPI
**Phase** : 4
**Priorité** : Medium
**Labels** : `phase-4`, `backend`, `documentation`, `priority:medium`
**Statut** : In Progress

**Critères d’acceptation**
- Swagger est disponible à `/swagger`.
- Toutes les routes principales sont documentées.
- Les schémas requête/réponse sont présents.
- L’authentification Bearer est configurée.
- Les statuts HTTP 400, 401, 403, 404, 409, 201 et 204 sont représentés.

## Epic 5 — Frontend Angular
### Issue 13 — Construire le layout responsive et la landing page
**Phase** : 5
**Priorité** : High
**Labels** : `phase-5`, `frontend`, `priority:high`

**Critères d’acceptation**
- Une navigation responsive est disponible.
- La landing page présente les propositions de valeur de Barkaa.
- Les composants standalone sont utilisés.
- Une page d’erreur et un chargement cohérents sont prévus.
- **Avancement local** : layout et landing page implémentés; build de production réussi.

### Issue 14 — Construire le marketplace et les filtres dans l’URL
**Phase** : 5
**Priorité** : High
**Labels** : `phase-5`, `frontend`, `priority:high`

**Critères d’acceptation**
- Les offres sont chargées depuis l’API.
- Recherche, catégorie, ville, prix maximum et pagination utilisent les query params.
- Une page de détail affiche une offre.
- Les états chargement, vide et erreur sont visibles.
- La pagination est gérée côté Angular.
- **Avancement local** : marketplace, filtres URL et détail d’offre implémentés; build de production réussi.

### Issue 15 — Ajouter les guards, l’interceptor JWT et les erreurs HTTP
**Phase** : 5
**Priorité** : High
**Labels** : `phase-5`, `frontend`, `security`, `priority:high`

**Critères d’acceptation**
- Les routes protégées utilisent des guards.
- Le token est ajouté aux requêtes HTTP.
- Les réponses 401 et 403 ont un comportement cohérent.
- Les erreurs HTTP sont centralisées.
- L’état utilisateur utilise les Signals.
- **Avancement local** : connexion, guard, interceptor et gestion centralisée implémentés; tests navigateur à valider.

### État de validation — Phase 5
- `npm run build` frontend réussit sans avertissement de budget CSS.
- Les deux tests Angular passent avec Edge en mode headless.
- Les issues GitHub Phase 5 et leur placement dans le projet restent à synchroniser.

## Epic 6 — Géolocalisation
### Issue 16 — Ajouter la recherche géographique de Grand Tunis
**Phase** : 6
**Priorité** : Medium
**Labels** : `phase-6`, `frontend`, `backend`, `priority:medium`

**Critères d’acceptation**
- Ville, quartier ou secteur est obligatoire pour les vendeurs approuvés.
- Les coordonnées sont stockées séparément de l’adresse textuelle.
- Un refus de géolocalisation utilise un fallback adresse/ville.
- La distance est calculée côté backend ou expliquée côté frontend.
- Les résultats sont filtrables sur Grand Tunis.

### Issue 17 — Ajouter la carte Leaflet/OpenStreetMap
**Phase** : 6
**Priorité** : Medium
**Labels** : `phase-6`, `frontend`, `priority:medium`

**Critères d’acceptation**
- Une carte affiche les offres ou vendeurs disponibles.
- Les marqueurs ne révèlent pas d’adresse privée inutile.
- Un état sans carte/géolocalisation reste utilisable.

### État d’avancement — Phase 6
- Recherche autour de la position après action explicite, rayon par défaut de 25 km.
- Filtre Grand Tunis basé sur les coordonnées; fallback manuel par ville si la géolocalisation est refusée.
- Carte OpenStreetMap avec marqueurs agrégés et coordonnées arrondies à deux décimales; la ville est requise avant approbation vendeur.
- Builds backend/frontend réussis; 10 tests backend et 2 tests frontend passent.
- Migration PostgreSQL ajoutée mais non exécutée ici; synchronisation des issues GitHub à faire.

## Epic 7 — Panier et commandes
### Issue 18 — Implémenter le panier avec Signals
**Phase** : 7
**Priorité** : High
**Labels** : `phase-7`, `frontend`, `priority:high`

**Critères d’acceptation**
- Le panier est géré par Signals.
- Les quantités sont limitées au stock disponible.
- Les totaux sont indicatifs jusqu’au recalcul backend.
- Les offres expirées ou indisponibles sont retirées ou bloquées.
- Le panier ne mélange pas les vendeurs ni les modes de réception incompatibles.

### Issue 19 — Implémenter checkout, paiement simulé et historique
**Phase** : 7
**Priorité** : High
**Labels** : `phase-7`, `frontend`, `backend`, `priority:high`

**Critères d’acceptation**
- Customer choisit DELIVERY ou PICKUP.
- Checkout vérifie les données puis appelle l’API transactionnelle.
- Le paiement est clairement identifié comme une simulation.
- L’historique affiche les commandes du client.
- Les adresses privées ne sont pas exposées dans les vues publiques.

### État d’avancement — Phase 7
- Panier Signal, quantités contrôlées par stock et compatibilité vendeur/mode de réception.
- Checkout pickup/livraison, adresse obligatoire pour livraison, confirmation de simulation sans paiement réel.
- Historique client connecté avec lignes, commerçant, total et statut de commande.
- Builds backend/frontend réussis; 13 tests backend et 5 tests frontend passent.
- Issues GitHub Phase 7 à synchroniser dans le projet distant.

## Epic 8 — Dashboards
### Issue 20 — Ajouter les dashboards client, vendeur et administrateur
**Phase** : 8
**Priorité** : Medium
**Labels** : `phase-8`, `frontend`, `backend`, `priority:medium`

**Critères d’acceptation**
- Chaque dashboard est limité au rôle approprié.
- Le vendeur voit ses offres, commandes et statistiques.
- L’administrateur voit les utilisateurs et vendeurs à modérer.
- Les graphiques sont basés sur des données réelles de l’API.
- Les états vide, chargement et erreur sont gérés.

**Statut local** : Terminé — endpoints sécurisés, vues par rôle, modération vendeur et tests implémentés; builds backend/frontend réussis, 13 tests backend et 7 tests frontend réussis.

## Epic 9 — Qualité
### Issue 21 — Ajouter les tests frontend et backend ciblés
**Phase** : 9
**Priorité** : High
**Labels** : `phase-9`, `testing`, `priority:high`

**Critères d’acceptation**
- Les services Angular principaux ont des tests unitaires.
- Les composants Angular critiques ont des tests ciblés.
- Les services backend utilisent des tests unitaires avec mocks.
- Les parcours intégration utilisent PostgreSQL réel.
- Un test E2E couvre l’achat complet.

**Statut local** : En cours — 16 tests backend, 13 tests Angular et le parcours E2E réussissent. Le test PostgreSQL réel est prêt mais non exécuté faute de serveur local/Docker.

## Epic 10 — Production
### Issue 22 — Finaliser Docker, Nginx, seed et documentation
**Phase** : 10
**Priorité** : High
**Labels** : `phase-10`, `devops`, `documentation`, `priority:high`

**Critères d’acceptation**
- Dockerfiles Angular/backend sont documentés.
- Nginx sert le frontend et proxyfie `/api`.
- PostgreSQL possède un seed reproductible.
- README décrit installation, variables, tests et ports.
- Captures d’écran, rapport et présentation sont préparés.

**Statut local** : En cours — Dockerfiles/Nginx vérifiés et durcis; seed opt-in, JWT production, guide Compose, rapport, présentation et capture E2E ajoutés. Vérification Docker réelle en attente, Docker n’étant pas installé localement.
