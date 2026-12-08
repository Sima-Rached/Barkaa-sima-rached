# Rapport de livraison — Phase 10

Date : 4 décembre 2026

## Livrable

Barkaa est organisé en trois services Compose : PostgreSQL 17, API Express/Node et frontend Angular servi par Nginx. Les migrations idempotentes sont appliquées au démarrage de l’API; les healthchecks séquencent le démarrage. Nginx sert la SPA avec fallback Angular et transmet `/api/` à l’API.

L’image backend est multi-stage, n’installe que les dépendances runtime dans l’image finale et exécute Node comme utilisateur non privilégié. En production, l’API refuse de démarrer sans `JWT_SECRET` d’au moins 32 caractères. Le seed de démonstration utilise un mot de passe fourni au lancement, exige une confirmation explicite, refuse `NODE_ENV=production` et réinitialise les comptes et offres de démo de façon idempotente.

## Validation locale

- Build backend et frontend réussis.
- Tests backend : 20 réussis; l’intégration PostgreSQL a été ignorée en l’absence de `TEST_DATABASE_URL`.
- Tests Angular : 13 réussis.
- Parcours d’achat Playwright dans Edge : réussi; les réponses API sont simulées pour rendre le parcours reproductible.
- `compose.yaml` analysé et vérifié statiquement (services, dépendances de healthcheck et secret JWT requis).

## Limites restantes

Docker Desktop et PostgreSQL ne sont pas disponibles dans l’environnement de validation. Les images Docker, les healthchecks exécutés, le proxy Nginx en conteneur, le seed sur une base réelle et le test PostgreSQL ne sont donc pas validés en exécution. Avant une mise en production, démarrer une base de test, lancer `npm run test:integration`, puis exécuter `docker compose up --build` et vérifier `docker compose ps`.

## Capture du parcours

La capture est produite par le test E2E avec des réponses API de démonstration; elle n’est pas une capture d’un environnement de production.

![Parcours d’achat simulé dans l’interface Barkaa](./phase10-purchase-flow.png)
