import { createApp } from '../../api/src/app.js';
import { prisma } from '../../api/src/prisma.js';
import http from 'http';

async function runStorefrontVerification() {
  console.log('\n======================================================');
  console.log('--- RUNNING PHASE 4 NEXT.JS STOREFRONT ENGINE VERIFICATION ---');
  console.log('======================================================\n');

  // Start API server on ephemeral port
  const apiApp = createApp();
  const server = http.createServer(apiApp);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const port = (server.address() as any).port;
  const apiUrl = `http://127.0.0.1:${port}`;
  console.log(`📡 Backend API Server live at: ${apiUrl}`);

  try {
    // 1. Query Tenant A via Subdomain Host Header
    console.log('\n1. Testing Subdomain Resolution (Tenant A: Aurora Apparel)...');
    const resA = await fetch(`${apiUrl}/api/storefront/resolve`, {
      headers: {
        'x-forwarded-host': 'aurora-apparel.angelstore.local',
      },
    });

    if (!resA.ok) {
      throw new Error(`Failed to resolve storefront for aurora-apparel. Status: ${resA.status}`);
    }
    const dataA = await resA.json();

    if (dataA.store.slug !== 'aurora-apparel') {
      throw new Error(`Expected store slug 'aurora-apparel', got '${dataA.store.slug}'`);
    }
    console.log(`  ✔ Correct Tenant Loaded: "${dataA.store.name}" (${dataA.store.slug})`);
    console.log(`  ✔ Primary Brand Color: ${dataA.theme.primaryColor}`);
    console.log(`  ✔ Active Layout Blocks: ${dataA.theme.blocks.length} blocks rendered`);
    console.log(`  ✔ Product Catalog Loaded: ${dataA.products.length} products`);

    // 2. Query Tenant A via Mock Custom Domain
    console.log('\n2. Testing Mock Custom Domain Resolution (shop.auroraapparel.com)...');
    const resCustom = await fetch(`${apiUrl}/api/storefront/resolve`, {
      headers: {
        'x-forwarded-host': 'shop.auroraapparel.com',
      },
    });

    if (!resCustom.ok) {
      throw new Error(`Failed to resolve storefront for custom domain. Status: ${resCustom.status}`);
    }
    const dataCustom = await resCustom.json();

    if (dataCustom.store.slug !== 'aurora-apparel' || !dataCustom.domainInfo.isCustomDomain) {
      throw new Error(`Custom domain failed to route to Tenant A! Data: ${JSON.stringify(dataCustom.domainInfo)}`);
    }
    console.log(`  ✔ Custom Domain "${dataCustom.domainInfo.customDomain}" successfully routed to Tenant "${dataCustom.store.name}"`);

    // 3. Query Tenant B via Subdomain (Neon Streetwear - Bold Theme)
    console.log('\n3. Testing Isolated Tenant B Resolution (Neon Streetwear - Bold Theme)...');
    const storeBRecord = await prisma.store.findUnique({ where: { slug: 'neon-streetwear' } });
    if (storeBRecord) {
      await prisma.themeConfig.update({
        where: { storeId: storeBRecord.id },
        data: {
          themeId: 'bold',
          primaryColor: '#6366F1',
          accentColor: '#F43F5E',
          backgroundColor: '#0F172A',
          textColor: '#F8FAFC',
        },
      });
    }

    const resB = await fetch(`${apiUrl}/api/storefront/resolve`, {
      headers: {
        'x-forwarded-host': 'neon-streetwear.angelstore.local',
      },
    });

    if (!resB.ok) {
      throw new Error(`Failed to resolve storefront for neon-streetwear. Status: ${resB.status}`);
    }
    const dataB = await resB.json();

    if (dataB.store.slug !== 'neon-streetwear') {
      throw new Error(`Expected store slug 'neon-streetwear', got '${dataB.store.slug}'`);
    }
    if (dataB.theme.themeId !== 'bold') {
      throw new Error(`Expected themeId 'bold', got '${dataB.theme.themeId}'`);
    }
    console.log(`  ✔ Correct Tenant B Loaded: "${dataB.store.name}"`);
    console.log(`  ✔ Bold Theme Verified: primaryColor=${dataB.theme.primaryColor}, themeId=${dataB.theme.themeId}`);

    // 4. Test Customer Checkout on Storefront Engine
    console.log('\n4. Testing Full Customer Checkout Flow on Storefront Engine...');
    const targetProduct = dataA.products[0];
    if (!targetProduct) {
      throw new Error('No product found on Tenant A to test checkout');
    }

    const checkoutRes = await fetch(`${apiUrl}/api/storefront/checkout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-host': 'shop.auroraapparel.com',
      },
      body: JSON.stringify({
        customerName: 'Marcus Aurelius',
        customerEmail: 'marcus@philosophy.org',
        customerPhone: '+1-555-0144',
        shippingAddress: {
          fullName: 'Marcus Aurelius',
          street: '1 Imperial Way',
          city: 'Rome',
          state: 'NY',
          postalCode: '13440',
          country: 'USA',
        },
        items: [
          {
            productId: targetProduct.id,
            variantId: targetProduct.variants?.[0]?.id || undefined,
            quantity: 1,
          },
        ],
      }),
    });

    if (!checkoutRes.ok) {
      const err = await checkoutRes.json();
      throw new Error(`Checkout failed: ${JSON.stringify(err)}`);
    }

    const orderData = await checkoutRes.json();
    console.log(`  ✔ Customer Order Placed: #${orderData.order.orderNumber}`);
    console.log(`  ✔ Total Paid: ${orderData.order.currency} ${orderData.order.totalAmount}`);
    console.log(`  ✔ Android Push Notification Alert Generated: "${orderData.pushNotification.title}"`);

    console.log('\n======================================================');
    console.log('✨ ALL PHASE 4 STOREFRONT ENGINE VERIFICATION TESTS PASSED! ✨');
    console.log('======================================================\n');
  } catch (error) {
    console.error('❌ PHASE 4 VERIFICATION FAILED:', error);
    process.exit(1);
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runStorefrontVerification();
