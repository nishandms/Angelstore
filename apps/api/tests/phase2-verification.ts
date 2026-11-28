import { createApp } from '../src/app.js';
import { prisma } from '../src/prisma.js';
import http from 'http';

const app = createApp();

// Simple fetch wrapper to test the live express app without extra heavy libraries
async function apiRequest(
  serverUrl: string,
  method: string,
  path: string,
  body?: any,
  headers: Record<string, string> = {}
) {
  const options: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${serverUrl}${path}`, options);
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data };
}

async function runPhase2Verification() {
  console.log('\n======================================================');
  console.log('--- RUNNING PHASE 2 FORMAL MULTI-TENANT API VERIFICATION ---');
  console.log('======================================================\n');

  // Start test server on random ephemeral port
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const port = (server.address() as any).port;
  const baseUrl = `http://127.0.0.1:${port}`;
  console.log(`📡 Ephemeral Test API Server running at: ${baseUrl}`);

  try {
    // Clean up test data
    await prisma.inventoryLog.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.customDomain.deleteMany();
    await prisma.productVariant.deleteMany();
    await prisma.product.deleteMany();
    await prisma.themeConfig.deleteMany();
    await prisma.store.deleteMany();
    await prisma.user.deleteMany();

    // 1. Register User A (Alice - Aurora Apparel)
    const regA = await apiRequest(baseUrl, 'POST', '/api/auth/register', {
      email: 'alice@aurora.com',
      password: 'Password123!',
      name: 'Alice Aurora',
      storeName: 'Aurora Apparel',
      storeSlug: 'aurora-apparel',
    });

    if (regA.status !== 201) {
      throw new Error(`Failed to register Alice: ${JSON.stringify(regA.data)}`);
    }
    const tokenA = regA.data.token;
    const storeA = regA.data.store;
    console.log(`✔ Step 1: Registered Alice & auto-provisioned Store A (${storeA.name}, slug: ${storeA.slug})`);

    // 2. Register User B (Bob - Neon Streetwear)
    const regB = await apiRequest(baseUrl, 'POST', '/api/auth/register', {
      email: 'bob@neon.com',
      password: 'Password123!',
      name: 'Bob Neon',
      storeName: 'Neon Streetwear',
      storeSlug: 'neon-streetwear',
    });

    if (regB.status !== 201) {
      throw new Error(`Failed to register Bob: ${JSON.stringify(regB.data)}`);
    }
    const tokenB = regB.data.token;
    const storeB = regB.data.store;
    console.log(`✔ Step 2: Registered Bob & auto-provisioned Store B (${storeB.name}, slug: ${storeB.slug})`);

    // 3. Alice creates a product in Store A
    const prodRes = await apiRequest(
      baseUrl,
      'POST',
      `/api/stores/${storeA.id}/products`,
      {
        title: 'Linen Summer Shirt',
        price: 49.99,
        inventoryQuantity: 30,
        images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c'],
        variants: [
          { title: 'Medium / White', price: 49.99, inventoryQuantity: 15, options: { Size: 'M', Color: 'White' } },
          { title: 'Large / White', price: 49.99, inventoryQuantity: 15, options: { Size: 'L', Color: 'White' } },
        ],
      },
      { Authorization: `Bearer ${tokenA}` }
    );

    if (prodRes.status !== 201) {
      throw new Error(`Failed to create product in Store A: ${JSON.stringify(prodRes.data)}`);
    }
    const productA = prodRes.data.product;
    console.log(`✔ Step 3: Alice created product "${productA.title}" with 2 variants in Store A.`);

    // 4. SECURITY CHECK: Bob attempts to read Alice's products via Store A's storeId
    console.log('🔒 Testing Multi-Tenant Boundary: Bob attempts unauthorized access to Store A...');
    const leakAttempt = await apiRequest(
      baseUrl,
      'GET',
      `/api/stores/${storeA.id}/products`,
      undefined,
      { Authorization: `Bearer ${tokenB}` }
    );

    if (leakAttempt.status === 403) {
      console.log(`✔ Step 4: Access DENIED (403 Forbidden). Bob cannot view Alice's products.`);
    } else {
      throw new Error(`SECURITY BREACH! Bob accessed Store A products with status ${leakAttempt.status}`);
    }

    // 5. SECURITY CHECK: Bob attempts to POST a product into Alice's Store A
    const postAttempt = await apiRequest(
      baseUrl,
      'POST',
      `/api/stores/${storeA.id}/products`,
      {
        title: 'Hacked Product by Bob',
        price: 1.0,
      },
      { Authorization: `Bearer ${tokenB}` }
    );

    if (postAttempt.status === 403) {
      console.log(`✔ Step 5: Tampering DENIED (403 Forbidden). Bob cannot inject products into Store A.`);
    } else {
      throw new Error(`SECURITY BREACH! Bob injected a product into Store A! Status: ${postAttempt.status}`);
    }

    // 6. SECURITY CHECK: Bob attempts to update Alice's theme
    const themeHackAttempt = await apiRequest(
      baseUrl,
      'PUT',
      `/api/stores/${storeA.id}/theme`,
      { primaryColor: '#FF0000' },
      { Authorization: `Bearer ${tokenB}` }
    );

    if (themeHackAttempt.status === 403) {
      console.log(`✔ Step 6: Theme modification DENIED (403 Forbidden). Bob cannot alter Alice's branding.`);
    } else {
      throw new Error(`SECURITY BREACH! Bob modified Store A theme! Status: ${themeHackAttempt.status}`);
    }

    // 7. SECURITY CHECK: Bob attempts to hijack a custom domain into Alice's store
    const domainHackAttempt = await apiRequest(
      baseUrl,
      'POST',
      `/api/stores/${storeA.id}/domains`,
      { domain: 'hacked.com' },
      { Authorization: `Bearer ${tokenB}` }
    );

    if (domainHackAttempt.status === 403) {
      console.log(`✔ Step 7: Domain attachment DENIED (403 Forbidden). Bob cannot bind domains to Store A.`);
    } else {
      throw new Error(`SECURITY BREACH! Bob bound a domain to Store A! Status: ${domainHackAttempt.status}`);
    }

    // 8. Custom Domain Setup & DNS Simulation on Store A by Alice
    const addDomainRes = await apiRequest(
      baseUrl,
      'POST',
      `/api/stores/${storeA.id}/domains`,
      { domain: 'shop.auroraapparel.com' },
      { Authorization: `Bearer ${tokenA}` }
    );
    if (addDomainRes.status !== 201) {
      throw new Error(`Failed to add custom domain: ${JSON.stringify(addDomainRes.data)}`);
    }
    const domainRecord = addDomainRes.data.domain;
    console.log(`✔ Step 8: Alice configured custom domain "${domainRecord.domain}" with verification token.`);

    // Verify DNS
    const verifyDomainRes = await apiRequest(
      baseUrl,
      'POST',
      `/api/stores/${storeA.id}/domains/${domainRecord.id}/verify`,
      { simulateSuccess: true },
      { Authorization: `Bearer ${tokenA}` }
    );
    if (verifyDomainRes.status !== 200 || !verifyDomainRes.data.verified) {
      throw new Error(`Domain verification failed: ${JSON.stringify(verifyDomainRes.data)}`);
    }
    console.log(`✔ Step 9: Custom domain verified and marked ACTIVE.`);

    // 9. Public Storefront Host Header Resolution Testing
    console.log('\n🌐 Testing Production Host Resolution Middleware...');

    // 9a. Subdomain Host resolution: aurora-apparel.angelstore.local
    const subRes = await apiRequest(
      baseUrl,
      'GET',
      '/api/storefront/resolve',
      undefined,
      { 'x-forwarded-host': 'aurora-apparel.angelstore.local' }
    );

    if (subRes.status !== 200 || subRes.data.store?.slug !== 'aurora-apparel') {
      throw new Error(`Subdomain resolution failed: ${JSON.stringify(subRes.data)}`);
    }
    console.log(`✔ Step 10a: Host "aurora-apparel.angelstore.local" resolved to "${subRes.data.store.name}" with ${subRes.data.products.length} products.`);

    // 9b. Custom Domain Host resolution: shop.auroraapparel.com
    const customRes = await apiRequest(
      baseUrl,
      'GET',
      '/api/storefront/resolve',
      undefined,
      { 'x-forwarded-host': 'shop.auroraapparel.com' }
    );

    if (customRes.status !== 200 || customRes.data.store?.slug !== 'aurora-apparel') {
      throw new Error(`Custom domain resolution failed: ${JSON.stringify(customRes.data)}`);
    }
    console.log(`✔ Step 10b: Host "shop.auroraapparel.com" resolved to Store A via CustomDomain mapping.`);

    // 9c. Subdomain Host resolution: neon-streetwear.angelstore.local (Bob's store)
    const bobSubRes = await apiRequest(
      baseUrl,
      'GET',
      '/api/storefront/resolve',
      undefined,
      { 'x-forwarded-host': 'neon-streetwear.angelstore.local' }
    );

    if (bobSubRes.status !== 200 || bobSubRes.data.store?.slug !== 'neon-streetwear') {
      throw new Error(`Subdomain resolution failed for Bob: ${JSON.stringify(bobSubRes.data)}`);
    }
    console.log(`✔ Step 10c: Host "neon-streetwear.angelstore.local" resolved to Store B (Isolated Tenant).`);

    // 10. Public Storefront Checkout Simulation & Inventory Decrement
    console.log('\n🛒 Testing Public Storefront Checkout Flow...');
    const checkoutRes = await apiRequest(
      baseUrl,
      'POST',
      '/api/storefront/checkout',
      {
        customerName: 'Diana Shopper',
        customerEmail: 'diana@customer.com',
        customerPhone: '+1-555-0199',
        shippingAddress: {
          fullName: 'Diana Shopper',
          street: '450 Sunset Blvd',
          city: 'Los Angeles',
          state: 'CA',
          postalCode: '90028',
          country: 'USA',
        },
        items: [
          {
            productId: productA.id,
            variantId: productA.variants[0].id,
            quantity: 2,
          },
        ],
      },
      { 'x-forwarded-host': 'aurora-apparel.angelstore.local' }
    );

    if (checkoutRes.status !== 201) {
      throw new Error(`Checkout failed: ${JSON.stringify(checkoutRes.data)}`);
    }
    const order = checkoutRes.data.order;
    console.log(`✔ Step 11: Order placed! #${order.orderNumber} Total: $${order.totalAmount}`);
    console.log(`   Simulated Push Notification: "${checkoutRes.data.pushNotification.title}"`);

    // 11. Verify Alice sees the order in her Store Manager Dashboard
    const aliceOrders = await apiRequest(
      baseUrl,
      'GET',
      `/api/stores/${storeA.id}/orders`,
      undefined,
      { Authorization: `Bearer ${tokenA}` }
    );
    if (aliceOrders.data.orders.length !== 1) {
      throw new Error('Alice does not see the placed order!');
    }
    console.log(`✔ Step 12: Alice's dashboard displays Order #${order.orderNumber}.`);

    // 12. Verify Bob's dashboard shows 0 orders (zero data leakage)
    const bobOrders = await apiRequest(
      baseUrl,
      'GET',
      `/api/stores/${storeB.id}/orders`,
      undefined,
      { Authorization: `Bearer ${tokenB}` }
    );
    if (bobOrders.data.orders.length !== 0) {
      throw new Error('Security violation: Bob can see Alice orders!');
    }
    console.log(`✔ Step 13: Bob's dashboard shows 0 orders (complete isolation).`);

    // 13. Alice fulfills the order
    const fulfillRes = await apiRequest(
      baseUrl,
      'PATCH',
      `/api/stores/${storeA.id}/orders/${order.id}/fulfill`,
      {},
      { Authorization: `Bearer ${tokenA}` }
    );
    if (fulfillRes.status !== 200 || fulfillRes.data.order.fulfillmentStatus !== 'FULFILLED') {
      throw new Error(`Order fulfillment failed: ${JSON.stringify(fulfillRes.data)}`);
    }
    console.log(`✔ Step 14: Alice marked Order #${order.orderNumber} as FULFILLED.`);

    console.log('\n======================================================');
    console.log('✨ ALL PHASE 2 FORMAL VERIFICATION TESTS PASSED! ✨');
    console.log('======================================================\n');
  } catch (error) {
    console.error('❌ PHASE 2 VERIFICATION FAILED:', error);
    process.exit(1);
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runPhase2Verification();
