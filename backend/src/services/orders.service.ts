type SqlValue = string | number | null;

interface QueryResult {
  rows: Array<Record<string, unknown>>;
  rowCount: number | null;
}

export interface OrderTransactionClient {
  query(queryText: string, values?: SqlValue[]): Promise<QueryResult>;
  release(): void;
}

export interface OrderDatabase {
  connect(): Promise<OrderTransactionClient>;
}

export interface CreateOrderInput {
  fulfillmentMethod: 'DELIVERY' | 'PICKUP';
  deliveryAddress?: string;
  items: Array<{ offerId: string; quantity: number }>;
}

interface OfferRow {
  id: string;
  seller_id: string;
  quantity: number;
  status: string;
  fulfillment_methods: string[];
  starts_at: Date;
  expires_at: Date;
  discounted_price: string;
  seller_status: string;
}

function readOfferRow(row: Record<string, unknown> | undefined): OfferRow | undefined {
  if (!row) {
    return undefined;
  }
  if (
    typeof row['id'] !== 'string' ||
    typeof row['seller_id'] !== 'string' ||
    typeof row['quantity'] !== 'number' ||
    typeof row['status'] !== 'string' ||
    !Array.isArray(row['fulfillment_methods']) ||
    !row['fulfillment_methods'].every((method: unknown) => typeof method === 'string') ||
    !(row['starts_at'] instanceof Date) ||
    !(row['expires_at'] instanceof Date) ||
    (typeof row['discounted_price'] !== 'string' && typeof row['discounted_price'] !== 'number') ||
    typeof row['seller_status'] !== 'string'
  ) {
    throw new Error('Offer query returned malformed data');
  }
  return {
    id: row['id'],
    seller_id: row['seller_id'],
    quantity: row['quantity'],
    status: row['status'],
    fulfillment_methods: row['fulfillment_methods'],
    starts_at: row['starts_at'],
    expires_at: row['expires_at'],
    discounted_price: String(row['discounted_price']),
    seller_status: row['seller_status'],
  };
}

export class OrderConflictError extends Error {}

export function offerSupportsFulfillment(
  availableMethods: string[],
  requestedMethod: CreateOrderInput['fulfillmentMethod'],
) {
  return availableMethods.includes(requestedMethod);
}

export async function createOrder(
  database: OrderDatabase,
  customerId: string,
  input: CreateOrderInput,
) {
  const [order] = await createOrders(database, customerId, [input]);
  return order;
}

/**
 * Crée une commande par commerçant en une seule transaction :
 * si l’une échoue (stock, offre expirée…), aucune n’est enregistrée.
 */
export async function createOrders(
  database: OrderDatabase,
  customerId: string,
  inputs: CreateOrderInput[],
) {
  const client = await database.connect();
  let transactionStarted = false;

  try {
    await client.query('BEGIN');
    transactionStarted = true;
    const orders: Array<Record<string, unknown>> = [];
    for (const input of inputs) {
      orders.push(await insertOrder(client, customerId, input));
    }
    await client.query('COMMIT');
    transactionStarted = false;
    return orders;
  } catch (error) {
    if (transactionStarted) {
      await client.query('ROLLBACK');
    }
    throw error;
  } finally {
    client.release();
  }
}

async function insertOrder(
  client: OrderTransactionClient,
  customerId: string,
  input: CreateOrderInput,
) {
  let sellerId: string | undefined;
  let total = 0;
  const lines: Array<{
    offerId: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }> = [];

  for (const item of input.items) {
    const offerResult = await client.query(
      `SELECT o.*, s.status AS seller_status
       FROM offers o
       JOIN sellers s ON s.id = o.seller_id
       WHERE o.id = $1
       FOR UPDATE OF o`,
      [item.offerId],
    );
    const offer = readOfferRow(offerResult.rows[0]);

    if (
      !offer ||
      offer.status !== 'ACTIVE' ||
      offer.seller_status !== 'APPROVED' ||
      offer.starts_at > new Date() ||
      offer.expires_at <= new Date()
    ) {
      throw new OrderConflictError('Offer is unavailable');
    }
    if (!offerSupportsFulfillment(offer.fulfillment_methods, input.fulfillmentMethod)) {
      throw new OrderConflictError('Selected fulfillment method is unavailable for an offer');
    }
    if (offer.quantity < item.quantity) {
      throw new OrderConflictError('Insufficient stock');
    }
    if (sellerId && sellerId !== offer.seller_id) {
      throw new OrderConflictError('All items must belong to the same seller');
    }
    sellerId = offer.seller_id;

    const unitPrice = Number(offer.discounted_price);
    const lineTotal = unitPrice * item.quantity;
    total += lineTotal;
    lines.push({ offerId: offer.id, quantity: item.quantity, unitPrice, lineTotal });

    const decrement = await client.query(
      `UPDATE offers
       SET quantity = quantity - $1, updated_at = NOW()
       WHERE id = $2 AND quantity >= $1
       RETURNING id`,
      [item.quantity, offer.id],
    );
    if (decrement.rowCount === 0) {
      throw new OrderConflictError('Stock changed during checkout');
    }
  }

  if (!sellerId) {
    throw new OrderConflictError('No valid offer found');
  }

  const orderResult = await client.query(
    `INSERT INTO orders
     (customer_id, seller_id, fulfillment_method, delivery_address, total_amount)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [
      customerId,
      sellerId,
      input.fulfillmentMethod,
      input.deliveryAddress ?? null,
      total.toFixed(2),
    ],
  );
  const order = orderResult.rows[0];
  if (!order || typeof order['id'] !== 'string') {
    throw new Error('Order insert did not return an order ID');
  }

  for (const line of lines) {
    await client.query(
      `INSERT INTO order_items
       (order_id, offer_id, quantity, unit_price, line_total)
       VALUES ($1,$2,$3,$4,$5)`,
      [
        order['id'],
        line.offerId,
        line.quantity,
        line.unitPrice.toFixed(2),
        line.lineTotal.toFixed(2),
      ],
    );
  }

  await client.query(
    `INSERT INTO order_status_history
     (order_id, from_status, to_status, changed_by)
     VALUES ($1, NULL, 'PENDING', $2)`,
    [order['id'], customerId],
  );
  return order;
}
