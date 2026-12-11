import bcrypt from 'bcryptjs';
import { pool } from './db.js';
import { resolveSeedPassword } from './seed-policy.js';

const demoUsers = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'admin@barkaa.local',
    firstName: 'Barkaa',
    lastName: 'Admin',
    role: 'ADMIN',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    email: 'taxipizza@barkaa.local',
    firstName: 'Taxi',
    lastName: 'Pizza',
    role: 'SELLER',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    email: 'nuveole@barkaa.local',
    firstName: 'Nuveole',
    lastName: 'Vendeur',
    role: 'SELLER',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    email: 'takacim@barkaa.local',
    firstName: 'Takacim',
    lastName: 'Vendeur',
    role: 'SELLER',
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    email: 'monoprix@barkaa.local',
    firstName: 'Monoprix',
    lastName: 'Vendeur',
    role: 'SELLER',
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    email: 'customer@barkaa.local',
    firstName: 'Barkaa',
    lastName: 'Customer',
    role: 'CUSTOMER',
  },
] as const;

const demoCategories = [
  { id: '10000000-0000-4000-8000-000000000001', name: 'Fruits et légumes', slug: 'fruits-legumes' },
  { id: '10000000-0000-4000-8000-000000000002', name: 'Viandes', slug: 'viandes' },
  { id: '10000000-0000-4000-8000-000000000003', name: 'Viennoiserie', slug: 'viennoiserie' },
  { id: '10000000-0000-4000-8000-000000000004', name: 'Douceurs', slug: 'douceurs' },
  { id: '10000000-0000-4000-8000-000000000005', name: 'Boissons', slug: 'boissons' },
  { id: '10000000-0000-4000-8000-000000000006', name: 'Pizza', slug: 'pizza' },
  { id: '10000000-0000-4000-8000-000000000007', name: 'Fruits de mer', slug: 'fruits-de-mer' },
] as const;

const demoSellers = [
  // Coordonnées approximatives du quartier indiqué (carte et recherche « Autour de moi »).
  { email: 'taxipizza@barkaa.local', shopName: 'Taxi Pizza', address: 'Centre-ville', city: 'Tunis', latitude: 36.7995, longitude: 10.1797 },
  { email: 'nuveole@barkaa.local', shopName: 'Nuveole', address: 'Avenue Habib Bourguiba', city: 'Tunis', latitude: 36.8003, longitude: 10.186 },
  { email: 'takacim@barkaa.local', shopName: 'Takacim', address: 'La Marsa', city: 'La Marsa', latitude: 36.8781, longitude: 10.3247 },
  { email: 'monoprix@barkaa.local', shopName: 'Monoprix', address: 'Les Berges du Lac', city: 'Tunis', latitude: 36.838, longitude: 10.238 },
] as const;

const demoOffers = [
  {
    id: '20000000-0000-4000-8000-000000000001',
    image: '/images/offers/vegetables.jpg',
    categorySlug: 'fruits-legumes',
    sellerEmail: 'taxipizza@barkaa.local',
    title: 'Vegetable Mix',
    description: '5 kg carottes, 3 kg concombre, 2 kg brocoli, 5 kg tomates.',
    originalPrice: 25,
    discountedPrice: 10,
    quantity: 12,
    expiresInHours: 8,
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    image: '/images/offers/dessert-box.jpg',
    categorySlug: 'douceurs',
    sellerEmail: 'takacim@barkaa.local',
    title: 'Mystery Dessert box',
    description: '4-5 items - disponible jusqu’à 22:00.',
    originalPrice: 20,
    discountedPrice: 14,
    quantity: 8,
    expiresInHours: 12,
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    image: '/images/offers/pizza.jpg',
    categorySlug: 'pizza',
    sellerEmail: 'taxipizza@barkaa.local',
    title: 'L Pizza 4 Saisons',
    description: 'Pizza préparée le jour même.',
    originalPrice: 25,
    discountedPrice: 17.5,
    quantity: 6,
    expiresInHours: 720,
  },
  {
    id: '20000000-0000-4000-8000-000000000004',
    image: '/images/offers/orange-juice.jpg',
    categorySlug: 'boissons',
    sellerEmail: 'nuveole@barkaa.local',
    title: 'Jus Orange Frais',
    description: 'Jus frais à retirer en boutique.',
    originalPrice: 10,
    discountedPrice: 7,
    quantity: 10,
    expiresInHours: 720,
  },
  {
    id: '20000000-0000-4000-8000-000000000005',
    image: '/images/offers/cheesecake.jpg',
    categorySlug: 'douceurs',
    sellerEmail: 'takacim@barkaa.local',
    title: 'Cheesecake Fraise',
    description: 'Part de cheesecake aux fraises.',
    originalPrice: 12,
    discountedPrice: 7.8,
    quantity: 5,
    expiresInHours: 720,
  },
  {
    id: '20000000-0000-4000-8000-000000000006',
    image: '/images/offers/shrimp.jpg',
    categorySlug: 'fruits-de-mer',
    sellerEmail: 'monoprix@barkaa.local',
    title: 'Crevettes',
    description: 'Crevettes fraîches en lot.',
    originalPrice: 27,
    discountedPrice: 18.9,
    quantity: 6,
    expiresInHours: 720,
  },
] as const;

async function seedDemoData() {
  const password = resolveSeedPassword(
    process.env['ALLOW_DEMO_SEED'],
    process.env['NODE_ENV'],
    process.env['SEED_PASSWORD'],
  );
  const passwordHash = await bcrypt.hash(password, 12);
  const client = await pool.connect();
  let transactionStarted = false;
  try {
    await client.query('BEGIN');
    transactionStarted = true;

    const userIds = new Map<string, string>();
    for (const user of demoUsers) {
      const result = await client.query(
        `INSERT INTO users (id, email, password_hash, first_name, last_name, role)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (email) DO UPDATE SET
           password_hash = EXCLUDED.password_hash,
           first_name = EXCLUDED.first_name,
           last_name = EXCLUDED.last_name,
           role = EXCLUDED.role
         RETURNING id`,
        [user.id, user.email, passwordHash, user.firstName, user.lastName, user.role],
      );
      const userId = result.rows[0]?.['id'];
      if (typeof userId !== 'string') {
        throw new Error(`Seed did not return the ID for ${user.email}`);
      }
      userIds.set(user.email, userId);
    }

    for (const category of demoCategories) {
      await client.query(
        `INSERT INTO categories (id, name, slug)
         VALUES ($1, $2, $3)
         ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name`,
        [category.id, category.name, category.slug],
      );
    }

    const sellerIds = new Map<string, string>();
    for (const seller of demoSellers) {
      const userId = userIds.get(seller.email);
      if (!userId) {
        throw new Error(`Seed did not return the user ID for ${seller.email}`);
      }
      const result = await client.query(
        `INSERT INTO sellers (user_id, shop_name, address, city, latitude, longitude, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'APPROVED')
         ON CONFLICT (user_id) DO UPDATE SET
           shop_name = EXCLUDED.shop_name,
           address = EXCLUDED.address,
           city = EXCLUDED.city,
           latitude = EXCLUDED.latitude,
           longitude = EXCLUDED.longitude,
           status = EXCLUDED.status
         RETURNING id`,
        [userId, seller.shopName, seller.address, seller.city, seller.latitude, seller.longitude],
      );
      const sellerId = result.rows[0]?.['id'];
      if (typeof sellerId !== 'string') {
        throw new Error(`Seed did not return the seller ID for ${seller.email}`);
      }
      sellerIds.set(seller.email, sellerId);
    }

    for (const offer of demoOffers) {
      const sellerId = sellerIds.get(offer.sellerEmail);
      if (!sellerId) {
        throw new Error(`Seed did not return a seller ID for ${offer.sellerEmail}`);
      }
      await client.query(
        `INSERT INTO offers
          (id, seller_id, category_id, title, description, original_price,
           discounted_price, quantity, starts_at, expires_at, fulfillment_methods, status)
         VALUES (
           $1, $2, (SELECT id FROM categories WHERE slug = $3), $4, $5, $6, $7, $8,
           NOW(), NOW() + ($9::int * INTERVAL '1 hour'),
           ARRAY['PICKUP', 'DELIVERY']::VARCHAR[], 'ACTIVE'
         )
         ON CONFLICT (id) DO UPDATE SET
           seller_id = EXCLUDED.seller_id,
           category_id = EXCLUDED.category_id,
           title = EXCLUDED.title,
           description = EXCLUDED.description,
           original_price = EXCLUDED.original_price,
           discounted_price = EXCLUDED.discounted_price,
           quantity = EXCLUDED.quantity,
           starts_at = EXCLUDED.starts_at,
           expires_at = EXCLUDED.expires_at,
           fulfillment_methods = EXCLUDED.fulfillment_methods,
           status = EXCLUDED.status`,
        [
          offer.id,
          sellerId,
          offer.categorySlug,
          offer.title,
          offer.description,
          offer.originalPrice,
          offer.discountedPrice,
          offer.quantity,
          offer.expiresInHours,
        ],
      );
      // Photo de démonstration (servie par le frontend, voir public/images/offers/CREDITS.md).
      await client.query('DELETE FROM offer_images WHERE offer_id = $1', [offer.id]);
      await client.query(
        `INSERT INTO offer_images (offer_id, url, alt_text, sort_order) VALUES ($1, $2, $3, 0)`,
        [offer.id, offer.image, offer.title],
      );
    }

    await client.query('COMMIT');
    transactionStarted = false;
    console.log(`Development seed completed with ${demoUsers.length} accounts and ${demoOffers.length} offers.`);
  } catch (error) {
    if (transactionStarted) {
      await client.query('ROLLBACK');
    }
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seedDemoData().catch((error: unknown) => {
  console.error('Development seed failed:', error);
  process.exitCode = 1;
});
