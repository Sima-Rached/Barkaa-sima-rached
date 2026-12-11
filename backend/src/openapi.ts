export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Barkaa API',
    version: '4.0.0',
    description: 'API REST pour la marketplace alimentaire Barkaa.',
  },
  servers: [{ url: '/api', description: 'API Barkaa' }],
  tags: [
    { name: 'Auth' },
    { name: 'Categories' },
    { name: 'Sellers' },
    { name: 'Offers' },
    { name: 'Orders' },
    { name: 'Dashboard' },
    { name: 'Contact' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      Error: {
        type: 'object',
        properties: { error: { type: 'string' } },
        required: ['error'],
      },
      RegisterRequest: {
        type: 'object',
        required: ['email', 'password', 'firstName', 'lastName'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string', minLength: 8, maxLength: 72 },
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          role: { type: 'string', enum: ['CUSTOMER', 'SELLER'], default: 'CUSTOMER' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      LoginResponse: {
        type: 'object',
        properties: {
          accessToken: { type: 'string' },
          tokenType: { type: 'string', example: 'Bearer' },
          user: { type: 'object' },
        },
        ProfileUpdateRequest: {
          type: 'object',
          required: ['email', 'firstName', 'lastName'],
          properties: {
            email: { type: 'string', format: 'email' },
            firstName: { type: 'string', maxLength: 100 },
            lastName: { type: 'string', maxLength: 100 },
          },
        },
        PasswordChangeRequest: {
          type: 'object',
          required: ['currentPassword', 'newPassword'],
          properties: {
            currentPassword: { type: 'string', maxLength: 72 },
            newPassword: { type: 'string', minLength: 8, maxLength: 72 },
          },
        },
        ContactMessageRequest: {
          type: 'object',
          required: ['name', 'email', 'subject', 'message'],
          properties: {
            name: { type: 'string', maxLength: 150 },
            email: { type: 'string', format: 'email', maxLength: 255 },
            subject: { type: 'string', maxLength: 200 },
            message: { type: 'string', minLength: 10, maxLength: 5000 },
          },
        },
      },
      CategoryRequest: {
        type: 'object',
        required: ['name'],
        properties: { name: { type: 'string', maxLength: 100 } },
      },
      SellerRequest: {
        type: 'object',
        required: ['shopName'],
        properties: {
          shopName: { type: 'string' },
          phone: { type: 'string' },
          address: { type: 'string' },
          city: {
            type: 'string',
            description: 'Ville obligatoire avant approbation du profil vendeur.',
          },
          latitude: { type: 'number', minimum: -90, maximum: 90 },
          longitude: { type: 'number', minimum: -180, maximum: 180 },
        },
      },
      OfferRequest: {
        type: 'object',
        required: [
          'categoryId',
          'title',
          'originalPrice',
          'discountedPrice',
          'quantity',
          'startsAt',
          'expiresAt',
        ],
        properties: {
          categoryId: { type: 'string', format: 'uuid' },
          title: { type: 'string' },
          description: { type: 'string' },
          originalPrice: { type: 'number', exclusiveMinimum: 0 },
          discountedPrice: { type: 'number', exclusiveMinimum: 0 },
          quantity: { type: 'integer', minimum: 0 },
          startsAt: { type: 'string', format: 'date-time' },
          expiresAt: { type: 'string', format: 'date-time' },
          fulfillmentMethods: {
            type: 'array',
            items: { type: 'string', enum: ['DELIVERY', 'PICKUP'] },
          },
          status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'] },
        },
      },
      OrderRequest: {
        type: 'object',
        required: ['fulfillmentMethod', 'items'],
        properties: {
          fulfillmentMethod: { type: 'string', enum: ['DELIVERY', 'PICKUP'] },
          deliveryAddress: {
            type: 'string',
            description: 'Obligatoire lorsque fulfillmentMethod vaut DELIVERY.',
          },
          items: {
            type: 'array',
            minItems: 1,
            items: {
              type: 'object',
              required: ['offerId', 'quantity'],
              properties: {
                offerId: { type: 'string', format: 'uuid' },
                quantity: { type: 'integer', minimum: 1 },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/contact': {
      post: {
        tags: ['Contact'],
        summary: 'Envoyer un message au support',
        description: 'Enregistre un message du formulaire de contact (sans authentification).',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'subject', 'message'],
                properties: {
                  name: { type: 'string', minLength: 1, maxLength: 150 },
                  email: { type: 'string', format: 'email', maxLength: 255 },
                  subject: { type: 'string', minLength: 1, maxLength: 200 },
                  message: { type: 'string', minLength: 10, maxLength: 5000 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Message enregistré' },
          '400': { description: 'Données invalides' },
          '500': { description: 'Erreur lors de l’enregistrement' },
        },
      },
    },
    '/health': {
      get: {
        tags: ['Auth'],
        summary: 'Vérifier l’état de l’API',
        responses: {
          '200': { description: 'API disponible' },
          '503': { description: 'Base de données indisponible' },
        },
      },
    },
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Créer un compte',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: {
          '201': { description: 'Compte créé' },
          '400': { description: 'Données invalides', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          '409': { description: 'E-mail déjà utilisé' },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Se connecter',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: {
          '200': {
            description: 'Connexion réussie',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } },
          },
          '400': { description: 'Données invalides' },
          '401': { description: 'Identifiants invalides' },
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Obtenir le compte courant',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Compte courant' },
          '401': { description: 'Token absent ou invalide' },
          '404': { description: 'Utilisateur introuvable' },
        },
      },
      patch: {
        tags: ['Auth'],
        summary: 'Modifier le profil courant',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/ProfileUpdateRequest' } } },
        },
        responses: {
          '200': { description: 'Profil mis à jour' },
          '400': { description: 'Données invalides' },
          '401': { description: 'Authentification requise' },
          '409': { description: 'E-mail déjà utilisé' },
        },
      },
    },
    '/auth/me/password': {
      put: {
        tags: ['Auth'],
        summary: 'Changer le mot de passe courant',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PasswordChangeRequest' } } },
        },
        responses: {
          '200': { description: 'Mot de passe mis à jour' },
          '400': { description: 'Mot de passe actuel incorrect ou données invalides' },
          '401': { description: 'Authentification requise' },
        },
      },
    },
    '/categories': {
      get: {
        tags: ['Categories'],
        summary: 'Lister les catégories',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } },
        ],
        responses: { '200': { description: 'Liste paginée' } },
      },
      post: {
        tags: ['Categories'],
        summary: 'Créer une catégorie',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoryRequest' } } },
        },
        responses: {
          '201': { description: 'Catégorie créée' },
          '400': { description: 'Données invalides' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Rôle insuffisant' },
          '409': { description: 'Catégorie déjà existante' },
        },
      },
    },
    '/categories/{id}': {
      put: {
        tags: ['Categories'],
        summary: 'Modifier une catégorie',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoryRequest' } } },
        },
        responses: {
          '200': { description: 'Catégorie modifiée' },
          '400': { description: 'Données invalides' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Rôle insuffisant' },
          '404': { description: 'Catégorie introuvable' },
          '409': { description: 'Conflit de nom' },
        },
      },
      delete: {
        tags: ['Categories'],
        summary: 'Supprimer une catégorie',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '204': { description: 'Catégorie supprimée' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Rôle insuffisant' },
          '404': { description: 'Catégorie introuvable' },
          '409': { description: 'Catégorie utilisée par des offres' },
        },
      },
    },
    '/sellers/request': {
      post: {
        tags: ['Sellers'],
        summary: 'Demander un profil vendeur',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/SellerRequest' } } },
        },
        '/contact': {
          post: {
            tags: ['Contact'],
            summary: 'Enregistrer un message de contact',
            requestBody: {
              required: true,
              content: { 'application/json': { schema: { $ref: '#/components/schemas/ContactMessageRequest' } } },
            },
            responses: {
              '201': { description: 'Message enregistré' },
              '400': { description: 'Données invalides' },
              '500': { description: 'Échec de l’enregistrement' },
            },
          },
        },
        responses: {
          '201': { description: 'Demande créée' },
          '400': { description: 'Données invalides' },
          '401': { description: 'Authentification requise' },
        },
      },
    },
    '/sellers': {
      get: {
        tags: ['Sellers'],
        summary: 'Lister les commerçants (administrateur)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'status', in: 'query', required: false, schema: { type: 'string', enum: ['PENDING', 'APPROVED', 'SUSPENDED'] } },
        ],
        responses: {
          '200': { description: 'Commerçants avec leur titulaire et leur nombre d’offres' },
          '400': { description: 'Statut invalide' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Réservé aux administrateurs' },
        },
      },
    },
    '/sellers/me': {
      get: {
        tags: ['Sellers'],
        summary: 'Lire le profil de sa boutique',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Profil vendeur, avec sa position' },
          '401': { description: 'Authentification requise' },
          '404': { description: 'Aucun profil vendeur' },
        },
      },
    },
    '/sellers/me/location': {
      patch: {
        tags: ['Sellers'],
        summary: 'Mettre à jour la position de sa boutique (sans repasser en attente de validation)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['latitude', 'longitude'],
                properties: {
                  latitude: { type: 'number', minimum: -90, maximum: 90 },
                  longitude: { type: 'number', minimum: -180, maximum: 180 },
                  address: { type: 'string', maxLength: 500 },
                  city: { type: 'string', maxLength: 100 },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Profil vendeur mis à jour' },
          '400': { description: 'Coordonnées invalides' },
          '401': { description: 'Authentification requise' },
          '404': { description: 'Aucun profil vendeur' },
        },
      },
    },
    '/sellers/{id}/status': {
      patch: {
        tags: ['Sellers'],
        summary: 'Approuver ou suspendre un vendeur',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: { status: { type: 'string', enum: ['APPROVED', 'SUSPENDED'] } },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Statut modifié' },
          '400': { description: 'Données invalides' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Rôle insuffisant' },
          '404': { description: 'Vendeur introuvable' },
          '409': { description: 'La ville est obligatoire avant approbation' },
        },
      },
    },
    '/offers': {
      get: {
        tags: ['Offers'],
        summary: 'Lister les offres disponibles',
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'categoryId', in: 'query', schema: { type: 'string', format: 'uuid' } },
          { name: 'city', in: 'query', schema: { type: 'string' } },
          { name: 'maxPrice', in: 'query', schema: { type: 'number', minimum: 0 } },
          {
            name: 'minDiscount',
            in: 'query',
            schema: { type: 'number', minimum: 0, maximum: 100 },
            description: 'Remise minimale en pourcentage, calculée depuis les prix original et réduit.',
          },
          {
            name: 'region',
            in: 'query',
            schema: { type: 'string', enum: ['grand-tunis'] },
            description: 'Filtre approximatif de la région du Grand Tunis.',
          },
          {
            name: 'latitude',
            in: 'query',
            schema: { type: 'number', minimum: -90, maximum: 90 },
            description: 'À fournir avec longitude pour activer la recherche autour de la position.',
          },
          {
            name: 'longitude',
            in: 'query',
            schema: { type: 'number', minimum: -180, maximum: 180 },
          },
          {
            name: 'radiusKm',
            in: 'query',
            schema: { type: 'number', minimum: 1, maximum: 100, default: 25 },
          },
        ],
        responses: {
          '200': { description: 'Liste paginée; les coordonnées publiques sont arrondies.' },
          '400': { description: 'Paramètres géographiques invalides' },
        },
      },
      post: {
        tags: ['Offers'],
        summary: 'Créer une offre',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/OfferRequest' } } },
        },
        responses: {
          '201': { description: 'Offre créée' },
          '400': { description: 'Données ou remise invalides' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Vendeur non approuvé ou rôle insuffisant' },
          '404': { description: 'Catégorie introuvable' },
        },
      },
    },
    '/offers/mine': {
      get: {
        tags: ['Offers'],
        summary: 'Lister les offres du vendeur connecté',
        description:
          'Retourne toutes les offres du vendeur authentifié (actives, inactives ou expirées), triées de la plus récente à la plus ancienne. Un administrateur reçoit toutes les offres.',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Liste des offres du vendeur ({ items: Offer[] })' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Rôle insuffisant (SELLER ou ADMIN requis)' },
        },
      },
    },
    '/offers/{id}': {
      get: {
        tags: ['Offers'],
        summary: 'Obtenir une offre',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '200': { description: 'Offre trouvée' },
          '404': { description: 'Offre introuvable' },
        },
      },
      put: {
        tags: ['Offers'],
        summary: 'Modifier une offre',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/OfferRequest' } } },
        },
        responses: {
          '200': { description: 'Offre modifiée' },
          '400': { description: 'Données invalides' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Rôle insuffisant' },
          '404': { description: 'Offre introuvable ou accès refusé' },
        },
      },
      delete: {
        tags: ['Offers'],
        summary: 'Supprimer une offre',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        responses: {
          '204': { description: 'Offre supprimée' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Rôle insuffisant' },
          '404': { description: 'Offre introuvable ou accès refusé' },
          '409': { description: 'Offre déjà commandée : la passer en INACTIVE plutôt que la supprimer' },
        },
      },
    },
    '/orders/mine': {
      get: {
        tags: ['Orders'],
        summary: 'Lister les commandes du client',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Commandes et lignes de commande du client' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Réservé aux clients' },
        },
      },
    },
    '/dashboard/customer': {
      get: {
        tags: ['Dashboard'],
        summary: 'Obtenir le tableau de bord du client connecté',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Statistiques et commandes récentes du client courant' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Réservé aux clients' },
        },
      },
    },
    '/dashboard/seller': {
      get: {
        tags: ['Dashboard'],
        summary: 'Obtenir le tableau de bord du vendeur connecté',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Statistiques, offres et commandes du vendeur courant' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Réservé aux vendeurs approuvés' },
        },
      },
    },
    '/dashboard/admin': {
      get: {
        tags: ['Dashboard'],
        summary: 'Obtenir le tableau de bord administrateur',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Statistiques globales, utilisateurs récents et demandes vendeur en attente' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Réservé aux administrateurs' },
        },
      },
    },
    '/orders': {
      post: {
        tags: ['Orders'],
        summary: 'Créer une commande transactionnelle',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/OrderRequest' } } },
        },
        responses: {
          '201': { description: 'Commande créée' },
          '400': { description: 'Données invalides' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Rôle insuffisant' },
          '409': { description: 'Stock insuffisant ou offre indisponible' },
          '500': { description: 'Erreur serveur' },
        },
      },
    },
    '/orders/checkout': {
      post: {
        tags: ['Orders'],
        summary: 'Valider un panier multi-commerçants (une commande par commerçant, en une transaction)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['orders'],
                properties: {
                  orders: {
                    type: 'array',
                    minItems: 1,
                    maxItems: 20,
                    items: { $ref: '#/components/schemas/OrderRequest' },
                  },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Commandes créées : { orders: [...] }' },
          '400': { description: 'Données invalides' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Rôle insuffisant' },
          '409': { description: 'Stock insuffisant ou offre indisponible : aucune commande n’est créée' },
          '500': { description: 'Erreur serveur' },
        },
      },
    },
    '/orders/{id}/status': {
      patch: {
        tags: ['Orders'],
        summary: 'Changer le statut d’une commande',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: {
                    type: 'string',
                    enum: ['CONFIRMED', 'PREPARING', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'],
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Statut modifié' },
          '400': { description: 'Données invalides' },
          '401': { description: 'Authentification requise' },
          '403': { description: 'Accès refusé' },
          '404': { description: 'Commande introuvable' },
          '409': { description: 'Transition interdite' },
        },
      },
    },
  },
} as const;
