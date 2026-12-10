import { expect, test } from '@playwright/test';

const offerId = '450da09b-a2f0-4465-80f3-56f012423a20';
const testUser = {
  id: 'c209e4fb-faa6-4f3e-b846-793631d43640',
  email: 'customer@example.test',
  firstName: 'Test',
  lastName: 'Customer',
  role: 'CUSTOMER',
};

test('landing page uses supplied imagery, applies URL filters and fits desktop/tablet/mobile', async ({ page }) => {
  const categoryNames = ['Légumes & Fruits', 'Viandes', 'Viennoiserie', 'Douceurs', 'Boissons'];
  await page.route('**/api/categories', async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        items: categoryNames.map((name, index) => ({
          id: `category-${index + 1}`,
          name,
          slug: `category-${index + 1}`,
        })),
      }),
    });
  });
  await page.route('**/api/offers**', async (route) => {
    const offers = [
      {
        id: 'offer-vegetable',
        title: 'Vegetable Mix',
        description: '5 kg carottes, 3 kg concombre, 2 kg brocoli, 5 kg tomates',
        original_price: '25',
        discounted_price: '10',
        category_name: 'Légumes & Fruits',
        shop_name: 'Taxi Pizza',
      },
      {
        id: 'offer-dessert',
        title: 'Mystery Dessert box',
        description: '4-5 items - disponible jusqu’à 22:00',
        original_price: '20',
        discounted_price: '15',
        category_name: 'Douceurs',
        shop_name: 'Takacim',
      },
      {
        id: 'offer-pizza',
        title: 'L Pizza 4 Saisons',
        description: null,
        original_price: '25',
        discounted_price: '20',
        category_name: 'Pizza',
        shop_name: 'Taxi Pizza',
      },
      {
        id: 'offer-juice',
        title: 'Jus Orange Frais',
        description: null,
        original_price: '10',
        discounted_price: '8',
        category_name: 'Boissons',
        shop_name: 'Nuveole',
      },
      {
        id: 'offer-cheesecake',
        title: 'Cheesecake Fraise',
        description: null,
        original_price: '12',
        discounted_price: '7.8',
        category_name: 'Douceurs',
        shop_name: 'Takacim',
      },
      {
        id: 'offer-shrimp',
        title: 'Crevettes',
        description: null,
        original_price: '27',
        discounted_price: '18.9',
        category_name: 'Fruits de mer',
        shop_name: 'Monoprix',
      },
    ].map((offer) => ({
      seller_id: offer.shop_name,
      quantity: 3,
      expires_at: '2027-01-01T22:00:00.000Z',
      city: 'Tunis',
      latitude: null,
      longitude: null,
      fulfillment_methods: ['PICKUP', 'DELIVERY'],
      images: [],
      ...offer,
    }));
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        items: offers,
        pagination: { page: 1, limit: 8, total: offers.length },
      }),
    });
  });
  await page.route('**/api/contact', async (route) => {
    const body = route.request().postDataJSON() as Record<string, string>;
    expect(body).toEqual({
      name: 'Sana Test',
      email: 'sana@example.test',
      subject: 'Question sur une offre',
      message: 'Bonjour, pouvez-vous m’aider avec cette offre ?',
    });
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Votre message a bien été enregistré.' }),
    });
  });

  await page.setViewportSize({ width: 1414, height: 1000 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Par Catégorie' })).toBeVisible();
  await expect(page.locator('.daily-card').nth(0)).toContainText('Vegetable Mix');
  await expect(page.locator('.daily-card').nth(1)).toContainText('Mystery Dessert box');
  await expect(page.getByRole('link', { name: 'L Pizza 4 Saisons', exact: true })).toBeVisible();
  await expect(page.locator('.discount-star').nth(0)).toContainText('60');
  await expect(page.locator('.discount-star').nth(1)).toContainText('25');
  await page.screenshot({ path: '../docs/landing-desktop.png', fullPage: true });

  await page.setViewportSize({ width: 768, height: 1024 });
  const tabletOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(tabletOverflow).toBe(false);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('button', { name: 'Ouvrir le menu' })).toBeVisible();
  const horizontalOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(horizontalOverflow).toBe(false);
  await page.screenshot({ path: '../docs/landing-mobile.png', fullPage: true });

  // sur mobile, les filtres sont dans un panneau repliable
  const filtersToggle = page.getByRole('button', { name: /^Filtres/ });
  if (await filtersToggle.isVisible()) {
    await filtersToggle.click();
  }
  await page.locator('.landing-filters [name="city"]').fill('Tunis');
  await page.locator('.landing-filters [name="minDiscount"]').selectOption('50');
  await page.getByRole('button', { name: 'Voir les offres' }).click();
  await expect(page).toHaveURL(/city=Tunis/);
  await expect(page).toHaveURL(/minDiscount=50/);
  await page.getByRole('button', { name: 'Ajouter au panier' }).nth(2).click();
  await expect(page.locator('.cart-count')).toContainText('(1)');
  await page.goto('/contact');
  await page.locator('#contact-name').fill('Sana Test');
  await page.locator('#contact-email').fill('sana@example.test');
  await page.locator('#contact-subject').fill('Question sur une offre');
  await page.locator('#contact-message').fill('Bonjour, pouvez-vous m’aider avec cette offre ?');
  await page.getByRole('button', { name: 'Envoyer le message' }).click();
  await expect(page.locator('.contact-success')).toContainText('Votre message a bien été enregistré.');
});

test('customer creates an account and manages profile and password', async ({ page }) => {
  const registeredUser = {
    id: 'new-customer-1',
    email: 'sana@example.test',
    firstName: 'Sana',
    lastName: 'Test',
    role: 'CUSTOMER',
  };
  let registrationBody: Record<string, unknown> | undefined;
  let profileBody: Record<string, unknown> | undefined;
  let passwordBody: Record<string, unknown> | undefined;

  await page.route('**/api/auth/register', async (route) => {
    registrationBody = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({ user: registeredUser }),
    });
  });
  await page.route('**/api/auth/login', async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ accessToken: 'registered-token', tokenType: 'Bearer', user: registeredUser }),
    });
  });
  await page.route('**/api/auth/me', async (route) => {
    profileBody = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ ...registeredUser, firstName: 'Sana Updated', email: 'updated@example.test' }),
    });
  });
  await page.route('**/api/auth/me/password', async (route) => {
    passwordBody = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Password updated' }),
    });
  });
  await page.route('**/api/dashboard/customer', async (route) => {
    await route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify({
        stats: { totalOrders: 0, pendingOrders: 0, totalOrdered: '0' },
        recentOrders: [],
      }),
    });
  });

  await page.goto('/register');
  await page.locator('#first-name').fill('Sana');
  await page.locator('#last-name').fill('Test');
  await page.locator('#register-email').fill('sana@example.test');
  await page.locator('#register-password').fill('secure-password-2026');
  await page.locator('#confirm-password').fill('secure-password-2026');
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await expect(page).toHaveURL(/\/account$/);
  expect(registrationBody).toEqual({
    firstName: 'Sana',
    lastName: 'Test',
    email: 'sana@example.test',
    password: 'secure-password-2026',
    role: 'CUSTOMER',
  });

  await page.locator('#profile-first-name').fill('Sana Updated');
  await page.locator('#profile-email').fill('updated@example.test');
  await page.getByRole('button', { name: 'Enregistrer mes informations' }).click();
  await expect(page.locator('.form-success')).toContainText('Vos informations ont été enregistrées.');
  expect(profileBody).toEqual({
    firstName: 'Sana Updated',
    lastName: 'Test',
    email: 'updated@example.test',
  });

  await page.locator('#current-password').fill('secure-password-2026');
  await page.locator('#new-password').fill('new-secure-password-2026');
  await page.getByRole('button', { name: 'Changer le mot de passe' }).click();
  await expect(page.getByText('Votre mot de passe a été modifié.', { exact: true })).toBeVisible();
  expect(passwordBody).toEqual({
    currentPassword: 'secure-password-2026',
    newPassword: 'new-secure-password-2026',
  });
});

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
  await page.screenshot({ path: '../docs/phase10-purchase-flow.png', fullPage: true });
});
