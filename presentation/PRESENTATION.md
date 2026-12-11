# Présentation — Barkaa

## 1 — Objectif

Barkaa rapproche les consommateurs et les commerces de proximité pour proposer des produits alimentaires à prix réduit et limiter le gaspillage.

## 2 — Parcours utilisateur

- Découvrir et filtrer les offres locales.
- Ajouter des produits d’un seul vendeur au panier.
- Choisir le retrait ou la livraison et confirmer le paiement simulé.
- Suivre les commandes; les vendeurs gèrent leurs offres et l’administration modère les profils vendeurs.

## 3 — Architecture

- **Frontend** : Angular standalone, Signals, tests Karma et parcours Playwright.
- **API** : Express/TypeScript, JWT, rôles, validation Zod et PostgreSQL.
- **Déploiement** : Compose orchestre PostgreSQL et l’API; Nginx sert Angular et reverse-proxy `/api/`.

## 4 — Fiabilité et sécurité

- Commandes créées dans une transaction qui revalide stock, prix et mode de réception.
- Données de tableau de bord limitées côté serveur au rôle et au propriétaire.
- Secret JWT de production requis (minimum 32 caractères); processus Node du conteneur non-root.
- Seed d’exemple protégé, idempotent et réservé au développement.

## 5 — Validation

- Builds frontend et backend réussis.
- Tests unitaires et tests du checkout réussis; achat complet couvert par Playwright.
- Test PostgreSQL réel et démarrage Docker à exécuter dans un environnement disposant de Docker et d’une base de test.

## 6 — Démonstration

La capture du parcours d’achat est disponible dans [le rapport de livraison](./PHASE10_RELEASE_REPORT.md). Le parcours utilise des réponses API simulées; la validation du backend contre PostgreSQL reste une étape de déploiement.
