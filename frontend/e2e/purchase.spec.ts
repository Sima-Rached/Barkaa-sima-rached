import { expect, test } from '@playwright/test';

const offerId = '450da09b-a2f0-4465-80f3-56f012423a20';
const testUser = {
  id: 'c209e4fb-faa6-4f3e-b846-793631d43640',
  email: 'customer@example.test',
  firstName: 'Test',
  lastName: 'Customer',
  role: 'CUSTOMER',
};

test('customer completes a delivery purchase from marketplace through order history', async ({ page }) => {
  let submittedOrder: Record<string, unknown> | undefined;
  let authorizationHeader: string | undefined;

  await page.addInitScript(({ user }) => {
    sessionStorage.setItem('barkaa.accessToken', 'e2e-token');
    sessionStorage.setItem('barkaa.user', JSON.stringify(user));
  }, { user: testUser });

  await page.route('**/api/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const respond = (body: unknown, status = 200) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });

    if (url.pathname === '/api/categories') {
      await respond({ items: [{ id: 'category-1', name: 'Boulangerie', slug: 'boulangerie' }] });
      return;
    }
    if (url.pathname === '/api/offers' && request.method() === 'GET') {
      await respond({
        items: [{
          id: offerId,
          seller_id: 'seller-1',
          title: 'Panier de pain',
          description: 'Pain frais du jour',
          original_price: '10.00',
          discounted_price: '6.00',
          quantity: 3,
          expires_at: '2027-01-01T00:00:00.000Z',
          category_name: 'Boulangerie',
          shop_name: 'Boulangerie du Centre',
          city: 'Tunis',
          latitude: null,
          longitude: null,
          fulfillment_methods: ['PICKUP', 'DELIVERY'],
          images: [],
        }],
        pagination: { page: 1, limit: 20, total: 1 },
      });
      return;
    }
    if (url.pathname === `/api/offers/${offerId}`) {
      await respond({
        id: offerId,
        seller_id: 'seller-1',
        title: 'Panier de pain',
        description: 'Pain frais du jour',
        original_price: '10.00',
        discounted_price: '6.00',
        quantity: 3,
        expires_at: '2027-01-01T00:00:00.000Z',
        category_name: 'Boulangerie',
        shop_name: 'Boulangerie du Centre',
        city: 'Tunis',
        latitude: null,
        longitude: null,
        fulfillment_methods: ['PICKUP', 'DELIVERY'],
        images: [],
      });
      return;
    }
    if (url.pathname === '/api/orders' && request.method() === 'POST') {
      authorizationHeader = request.headers()['authorization'];
      submittedOrder = request.postDataJSON() as Record<string, unknown>;
      await respond({
        id: 'order-1',
        fulfillment_method: 'DELIVERY',
        delivery_address: '10 Rue de Tunis',
        status: 'PENDING',
        total_amount: '6.00',
        created_at: '2026-12-03T10:00:00.000Z',
      }, 201);
      return;
    }
    if (url.pathname === '/api/orders/mine') {
      await respond({
        items: [{
          id: 'order-1',
          fulfillment_method: 'DELIVERY',
          delivery_address: '10 Rue de Tunis',
          status: 'PENDING',
          total_amount: '6.00',
          created_at: '2026-12-03T10:00:00.000Z',
          items: [{
            id: 'item-1',
            offerId,
            offerTitle: 'Panier de pain',
            shopName: 'Boulangerie du Centre',
            quantity: 1,
            unitPrice: '6.00',
            lineTotal: '6.00',
          }],
        }],
      });
      return;
    }
    await respond({ error: `Unexpected API request: ${request.method()} ${url.pathname}` }, 500);
  });

  await page.goto('/marketplace');
  await page.getByRole('heading', { name: /bonnes trouvailles/i }).waitFor();
  await page.getByRole('link', { name: 'Voir Panier de pain' }).click();
  await page.getByRole('button', { name: 'Ajouter au panier' }).click();
  await expect(page).toHaveURL(/\/cart$/);
  await page.getByRole('link', { name: 'Passer à la commande' }).click();
  await expect(page).toHaveURL(/\/checkout$/);

  await page.locator('input[value="DELIVERY"]').check();
  await page.locator('#delivery-address').fill('10 Rue de Tunis');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Confirmer la commande simulée' }).click();

  await expect(page).toHaveURL(/\/orders$/);
  await expect(page.getByRole('heading', { name: 'Mes commandes' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Panier (0)' })).toBeVisible();
  await expect(page.getByText('Panier de pain')).toBeVisible();
  await expect(page.getByText('6.00 DT', { exact: true })).toBeVisible();
  expect(submittedOrder).toEqual({
    fulfillmentMethod: 'DELIVERY',
    deliveryAddress: '10 Rue de Tunis',
    items: [{ offerId, quantity: 1 }],
  });
  expect(authorizationHeader).toBe('Bearer e2e-token');
});
