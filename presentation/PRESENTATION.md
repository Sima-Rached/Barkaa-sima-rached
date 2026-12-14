# Présentation — Barkaa

Support de soutenance : **`presentation.pdf`** (15 diapositives 16:9).
Version navigateur : ouvrir `presentation.html`, puis flèches ← → (ou clic) pour avancer.

Durée visée : environ 7 minutes de présentation, puis 8 minutes de démonstration.

## Notes pour chaque diapositive

1. **Titre** : Barkaa, « bénédiction, abondance » en arabe. Une marketplace anti-gaspillage pour le Grand Tunis.
2. **Le problème et l'idée** : des invendus encore bons ; le commerçant les publie avec au moins 30 % de remise, le client les réserve à moins de 5 km.
3. **Trois rôles** : client, vendeur, administrateur. Chaque espace est protégé côté Angular (guards) et côté API (JWT et rôles).
4. **Architecture** : Angular servi par Nginx, qui relaie `/api` vers Express, puis PostgreSQL. Une seule origine pour le navigateur, donc pas de CORS.
5. **Principes Angular** : passer la liste rapidement, chaque point est montré dans la démonstration.
6. **Signals** : le panier est un état partagé ; `count` et `groups` sont des `computed`, impossibles à désynchroniser des lignes.
7. **Formulaire réactif** : `minDiscountValidator` est un validateur de groupe car il compare deux champs ; la règle des 30 % est aussi vérifiée par l'API et par une contrainte SQL.
8. **Guards et interceptor** : le guard évite une page inutile, mais la sécurité réelle est dans l'API ; l'interceptor ajoute le token et centralise les erreurs, puis relance l'erreur pour l'écran concerné.
9. **Swagger** : 29 opérations documentées, test d'une route protégée avec « Authorize ».
10. **Commandes fiables** : transaction et `SELECT … FOR UPDATE` : deux clients ne peuvent pas acheter le même dernier article.
11. **Docker** : quatre services, contrôles de santé, builds multi-étapes, aucun secret dans le dépôt.
12. **Tests** : 61 tests Angular, 29 tests API ; `HttpTestingController` remplace le serveur dans les tests de services.
13. **Gestion de projet** : Kanban conforme à l'énoncé ; être transparent sur Git : branches et Pull Requests depuis le 14 décembre.
14. **Limites** : paiement simulé, token sans rafraîchissement, panier non sauvegardé, stock non restitué à l'annulation.
15. **Démonstration** : enchaîner sur le script ci-dessous.

## Script de démonstration

1. `docker compose up --build`, puis `http://localhost:4200`.
2. Visiteur : marché, filtre « autour de moi », détail d'une offre (`/offers/:id`).
3. Panier avec deux commerçants, tiroir, paiement : le guard demande la connexion.
4. Client : validation du panier (une commande par commerçant), « Mes commandes ».
5. Vendeur : nouvelle offre à 20 % de remise (erreur du validateur), correction à 40 %, modification, suppression.
6. Administrateur : CRUD des catégories, validation d'un commerçant.
7. Swagger : « Authorize » avec un token, un appel réussi, puis un appel refusé (`403`).

Les offres de démonstration expirent en fin de journée : faire la démonstration en journée ou relancer le service `seed`.
