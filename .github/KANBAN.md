# Suivi du projet - Barkaa

Tableau GitHub Projects du dépôt, conforme à l’énoncé du module Développement Angular.

- **Nom du projet** : `Suivi du projet - Barkaa`
- **Colonnes (champ Status)** : 📌 Backlog · 📝 À faire · 🔄 En cours · 👀 En revue · ✅ Terminé
- **Champs de chaque issue** : responsable (Assignees), description, date limite (champ date « Échéance »), état (colonne)
- **Modèle d’issue** : `.github/ISSUE_TEMPLATE/tache.yml` impose ces quatre informations, plus les critères d’acceptation et la branche ou la Pull Request liée.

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
Les dates des tâches terminées sont celles des commits ou des fusions correspondants dans l’historique Git.
Le numéro de tâche (#) est celui du tableau ; les numéros d’issue et de Pull Request GitHub sont indiqués dans la colonne « Lien ».

| # | Tâche | Description | Lien | Échéance | État |
|---|---|---|---|---|---|
| 1 | Cahier des charges | Besoins, rôles (client, vendeur, admin), règle des 30 % de remise minimum, périmètre Grand Tunis | - | 03/12/2026 | ✅ Terminé |
| 2 | Maquettes | Maquettes de l’accueil et du formulaire d’offre (`docs/design-*.png`) | - | 08/12/2026 | ✅ Terminé |
| 3 | Conception | Modèle de données PostgreSQL, routes REST, architecture Angular (pages, composants partagés, services) | - | 03/12/2026 | ✅ Terminé |
| 4 | Socle technique | Angular, Express TypeScript, PostgreSQL, `/api/health` | - | 03/12/2026 | ✅ Terminé |
| 5 | Authentification JWT et rôles | Inscription, connexion, middleware `authenticate` / `authorize` | issues #1 à #3 | 03/12/2026 | ✅ Terminé |
| 6 | Profils vendeurs | Demande de boutique, validation par l’admin, position sur la carte | issue #4 | 03/12/2026 | ✅ Terminé |
| 7 | CRUD catégories | API et écran admin `/admin/categories` | issue #5 | 03/12/2026 | ✅ Terminé |
| 8 | CRUD offres | API, formulaire réactif avec validateurs personnalisés, liste du vendeur | issues #6, #7 | 03/12/2026 | ✅ Terminé |
| 9 | Recherche, filtres, carte | Filtres, rayon de 5 km, carte Leaflet / OpenStreetMap | issue #8 | 03/12/2026 | ✅ Terminé |
| 10 | Panier et commandes | Panier multi-commerçants (Signals), commande transactionnelle, suivi des statuts | issues #9, #10 | 03/12/2026 | ✅ Terminé |
| 11 | Documentation Swagger | Document OpenAPI complet sur `/swagger`, capture dans le README | issue #11 | 11/12/2026 | ✅ Terminé |
| 12 | Tableaux de bord par rôle | Client, vendeur, administrateur | - | 03/12/2026 | ✅ Terminé |
| 13 | Tests | Tests unitaires Angular (services, composants, pipes, validateurs) et API | - | 04/12/2026 | ✅ Terminé |
| 14 | Pages d’information et identité visuelle | Pages légales, FAQ, contact, catégories, refonte visuelle | - | 11/12/2026 | ✅ Terminé |
| 15 | Conteneurisation | Dockerfiles multi-étapes, `docker-compose.yml`, `.dockerignore`, `.env.example` | - | 11/12/2026 | ✅ Terminé |
| 16 | Nettoyage du dépôt | Supprimer les fichiers inutiles, compléter les sources du README | PR #12 | 14/12/2026 | ✅ Terminé |
| 17 | Kanban conforme (fichier) | Colonnes de l’énoncé, tableau des tâches, modèle d’issue | PR #13 | 14/12/2026 | ✅ Terminé |
| 18 | Rapport | Rapport PDF : besoins, conception, architecture, choix techniques, tests, Docker, captures | PR #14 | 14/12/2026 | ✅ Terminé |
| 19 | Support de présentation | Diapositives (PDF) et script de démonstration | PR #15 | 14/12/2026 | ✅ Terminé |
| 20 | Tableau GitHub Projects | Renommer le projet et les colonnes, ajouter le champ `Échéance`, créer les issues des tâches 12 à 23 | branche `docs/kanban-suivi` | 15/12/2026 | 🔄 En cours |
| 21 | Dépôt dans l’organisation | Transférer le dépôt dans l’organisation du cours, le renommer `nom-prenom-projet-angular`, ajouter l’enseignant comme collaborateur | - | 16/12/2026 | 📝 À faire |
| 22 | Répétition de la démonstration | `docker compose up --build` sur une machine propre, parcours client, vendeur, admin et Swagger chronométré | - | 17/12/2026 | 📝 À faire |
| 23 | Soutenance | Présentation individuelle et démonstration | - | 18/12/2026 | 📝 À faire |

## Mise en place sur GitHub (à faire une fois dans l’interface)

1. Ouvrir le projet existant (onglet **Projects** du dépôt), **Settings** → renommer en `Suivi du projet - Barkaa`.
2. Dans le champ **Status**, renommer les options en 📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé (dans cet ordre).
3. **+ New field** → type **Date** → nom `Échéance`.
4. Créer les issues des tâches 12 à 23 avec le modèle « Tâche du projet » (GitHub leur donnera les numéros #16 et suivants, les numéros #12 à #15 étant déjà pris par les Pull Requests), les ajouter au projet, assigner @Sima-Rached, remplir `Échéance` et placer chaque carte dans la colonne indiquée ci-dessus. Fermer aussitôt les issues des tâches déjà terminées.
5. Ajouter les Pull Requests #12 à #15 au projet dans la colonne ✅ Terminé.
6. Dans chaque nouvelle Pull Request, écrire `Closes #n` : l’issue passe en ✅ Terminé à la fusion (workflow intégré **Item closed** du projet).
