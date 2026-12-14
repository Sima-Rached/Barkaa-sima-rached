# Suivi du projet - Barkaa

Tableau GitHub Projects du dépôt, conforme à l’énoncé du module Développement Angular.

- **Nom du projet** : `Suivi du projet - Barkaa`
- **Colonnes (champ Status)** : 📌 Backlog · 📝 À faire · 🔄 En cours · 👀 En revue · ✅ Terminé
- **Champs de chaque issue** : responsable (Assignees), description, date limite (champ date « Échéance »), état (colonne)
- **Modèle d’issue** : `.github/ISSUE_TEMPLATE/tache.yml` impose ces quatre informations.

## Règles de mouvement

| Colonne | Une issue y entre quand… |
|---|---|
| 📌 Backlog | la tâche est identifiée mais pas encore détaillée |
| 📝 À faire | la description, les critères d’acceptation et l’échéance sont remplis |
| 🔄 En cours | une branche `feature/…`, `docs/…` ou `chore/…` est créée pour elle |
| 👀 En revue | une Pull Request liée (`Closes #n`) est ouverte |
| ✅ Terminé | la Pull Request est fusionnée dans `main` et les critères sont vérifiés |

## Tâches

Responsable de toutes les tâches : @Sima-Rached (projet individuel).
Les dates des tâches terminées sont celles des commits correspondants dans l’historique Git.

| # | Tâche | Description | Échéance | État |
|---|---|---|---|---|
| 1 | Cahier des charges | Besoins, rôles (client, vendeur, admin), règle des 30 % de remise minimum, périmètre Grand Tunis | 03/12/2026 | ✅ Terminé |
| 2 | Maquettes | Maquettes de l’accueil et du formulaire d’offre (`docs/design-*.png`) | 08/12/2026 | ✅ Terminé |
| 3 | Conception | Modèle de données PostgreSQL, routes REST, architecture Angular (pages, composants partagés, services) | 03/12/2026 | ✅ Terminé |
| 4 | Socle technique | Angular, Express TypeScript, PostgreSQL, `/api/health` | 03/12/2026 | ✅ Terminé |
| 5 | Authentification JWT et rôles (issues #1 à #3) | Inscription, connexion, middleware `authenticate` / `authorize` | 03/12/2026 | ✅ Terminé |
| 6 | Profils vendeurs (issue #4) | Demande de boutique, validation par l’admin, position sur la carte | 03/12/2026 | ✅ Terminé |
| 7 | CRUD catégories (issue #5) | API et écran admin `/admin/categories` | 03/12/2026 | ✅ Terminé |
| 8 | CRUD offres (issues #6, #7) | API, formulaire réactif avec validateurs personnalisés, liste du vendeur | 03/12/2026 | ✅ Terminé |
| 9 | Recherche, filtres, carte (issue #8) | Filtres, rayon de 5 km, carte Leaflet / OpenStreetMap | 03/12/2026 | ✅ Terminé |
| 10 | Panier et commandes (issues #9, #10) | Panier multi-commerçants (Signals), commande transactionnelle, suivi des statuts | 03/12/2026 | ✅ Terminé |
| 11 | Documentation Swagger (issue #11) | Document OpenAPI complet sur `/swagger`, capture dans le README | 11/12/2026 | ✅ Terminé |
| 12 | Tableaux de bord par rôle | Client, vendeur, administrateur | 03/12/2026 | ✅ Terminé |
| 13 | Tests | Tests unitaires Angular (services, composants, pipes, validateurs) et API | 04/12/2026 | ✅ Terminé |
| 14 | Pages d’information et identité visuelle | Pages légales, FAQ, contact, catégories, refonte visuelle | 11/12/2026 | ✅ Terminé |
| 15 | Conteneurisation | Dockerfiles multi-étapes, `docker-compose.yml`, `.dockerignore`, `.env.example` | 11/12/2026 | ✅ Terminé |
| 16 | Nettoyage du dépôt | Supprimer les fichiers inutiles, compléter les sources du README | 18/12/2026 | 👀 En revue |
| 17 | Kanban conforme | Renommer le projet, colonnes de l’énoncé, issues complètes | 18/12/2026 | 👀 En revue |
| 18 | Rapport | Rapport PDF : besoins, conception, architecture, choix techniques, tests, Docker, captures | 18/12/2026 | 👀 En revue |
| 19 | Support de présentation | Diapositives (PDF) et script de démonstration | 18/12/2026 | 👀 En revue |
| 20 | Soutenance | Démonstration individuelle avec `docker compose up --build` | 18/12/2026 | 📝 À faire |

## Mise en place sur GitHub (à faire une fois dans l’interface)

1. Ouvrir le projet existant (onglet **Projects** du dépôt), **Settings** → renommer en `Suivi du projet - Barkaa`.
2. Dans le champ **Status**, renommer les options en 📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé (dans cet ordre).
3. **+ New field** → type **Date** → nom `Échéance`.
4. Créer les issues manquantes (12 à 20) avec le modèle « Tâche du projet », les ajouter au projet, assigner @Sima-Rached, remplir `Échéance` et placer chaque carte dans la colonne indiquée ci-dessus.
5. Dans chaque Pull Request, écrire `Closes #n` : l’issue passe en ✅ Terminé à la fusion (workflow intégré **Item closed** du projet).
