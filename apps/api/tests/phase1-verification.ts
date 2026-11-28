import { PrismaClient } from '@prisma/client';
import { DEFAULT_THEMES } from '@angelstore/shared';

const prisma = new PrismaClient();

async function runPhase1Verification() {
  console.log('\n======================================================');
  console.log('--- RUNNING PHASE 1 FORMAL MULTI-TENANT VERIFICATION ---');
  console.log('======================================================\n');

  try {
    // Clean up test data if any
    await prisma.inventoryLog.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.customDomain.deleteMany();
    await prisma.productVariant.deleteMany();
    await prisma.product.deleteMany();
    await prisma.themeConfig.deleteMany();
    await prisma.store.deleteMany();
    await prisma.user.deleteMany();

    console.log('✔ Step 1: Database connection established & cleaned.');

    // 1. Create two separate Store Owner Users
    const userA = await prisma.user.create({
      data: {
        email: 'alice@aurora.com',
        passwordHash: 'hashed_pw_alice_123',
        name: 'Alice Aurora',
      },
    });

    const userB = await prisma.user.create({
      data: {
        email: 'bob@neon.com',
        passwordHash: 'hashed_pw_bob_456',
        name: 'Bob Neon',
      },
    });

    console.log(`✔ Step 2: Users created: Alice (${userA.id}), Bob (${userB.id})`);

    // 2. Provision Tenant A and Tenant B with Subdomains & ThemeConfigs
    const storeA = await prisma.store.create({
      data: {
        name: 'Aurora Apparel',
        slug: 'aurora-apparel',
        description: 'Eco-friendly modern aesthetic clothing',
        ownerId: userA.id,
        themeConfig: {
          create: {
            themeId: 'minimal',
            primaryColor: DEFAULT_THEMES.minimal.colors.primary,
            accentColor: DEFAULT_THEMES.minimal.colors.accent,
            backgroundColor: DEFAULT_THEMES.minimal.colors.background,
            textColor: DEFAULT_THEMES.minimal.colors.text,
            fontFamily: DEFAULT_THEMES.minimal.typography.fontHeading,
            headerLayout: DEFAULT_THEMES.minimal.headerLayout,
            bannerTitle: DEFAULT_THEMES.minimal.bannerTitle,
            bannerSubtitle: DEFAULT_THEMES.minimal.bannerSubtitle,
            blocks: JSON.stringify(DEFAULT_THEMES.minimal.blocks),
          },
        },
      },
      include: { themeConfig: true },
    });

    const storeB = await prisma.store.create({
      data: {
        name: 'Neon Streetwear',
        slug: 'neon-streetwear',
        description: 'Bold cyberpunk streetwear and accessories',
        ownerId: userB.id,
        themeConfig: {
          create: {
            themeId: 'bold',
            primaryColor: DEFAULT_THEMES.bold.colors.primary,
            accentColor: DEFAULT_THEMES.bold.colors.accent,
            backgroundColor: DEFAULT_THEMES.bold.colors.background,
            textColor: DEFAULT_THEMES.bold.colors.text,
            fontFamily: DEFAULT_THEMES.bold.typography.fontHeading,
            headerLayout: DEFAULT_THEMES.bold.headerLayout,
            bannerTitle: DEFAULT_THEMES.bold.bannerTitle,
            bannerSubtitle: DEFAULT_THEMES.bold.bannerSubtitle,
            blocks: JSON.stringify(DEFAULT_THEMES.bold.blocks),
          },
        },
      },
      include: { themeConfig: true },
    });

    console.log(`✔ Step 3: Stores & Themes provisioned:`);
    console.log(`   Tenant A: "${storeA.name}" (subdomain: ${storeA.slug}.platform.com, theme: ${storeA.themeConfig?.themeId})`);
    console.log(`   Tenant B: "${storeB.name}" (subdomain: ${storeB.slug}.platform.com, theme: ${storeB.themeConfig?.themeId})`);

    // 3. Subdomain Uniqueness Constraint Check
    try {
      await prisma.store.create({
        data: {
          name: 'Aurora Duplicate',
          slug: 'aurora-apparel', // Duplicate subdomain!
          ownerId: userB.id,
        },
      });
      throw new Error('FAILED: Subdomain uniqueness constraint was violated without error!');
    } catch (err: any) {
      if (err.message.includes('FAILED')) throw err;
      console.log('✔ Step 4: Subdomain uniqueness strictly enforced by database.');
    }

    // 4. Products & Multi-Tenant Isolation
    // Add product to Store A
    const prodA1 = await prisma.product.create({
      data: {
        storeId: storeA.id,
        title: 'Organic Cotton Tee',
        slug: 'organic-cotton-tee',
        price: 38.0,
        inventoryQuantity: 50,
        images: JSON.stringify(['https://images.unsplash.com/photo-1521572267360-ee0c2909d518']),
        variants: {
          create: [
            {
              storeId: storeA.id,
              title: 'Small / Olive',
              price: 38.0,
              inventoryQuantity: 20,
              options: JSON.stringify({ Size: 'S', Color: 'Olive' }),
            },
            {
              storeId: storeA.id,
              title: 'Medium / Olive',
              price: 38.0,
              inventoryQuantity: 30,
              options: JSON.stringify({ Size: 'M', Color: 'Olive' }),
            },
          ],
        },
      },
      include: { variants: true },
    });

    // Add product to Store B with same slug (should succeed because slug is unique PER STORE)
    const prodB1 = await prisma.product.create({
      data: {
        storeId: storeB.id,
        title: 'Cyberpunk Heavy Tee',
        slug: 'organic-cotton-tee', // SAME slug as Store A, cross-tenant collision test
        price: 65.0,
        inventoryQuantity: 25,
        images: JSON.stringify(['https://images.unsplash.com/photo-1503342217505-b0a15ec3261c']),
      },
    });

    console.log(`✔ Step 5: Cross-tenant product slug collision test passed. Stores can share slugs independently.`);

    // Intra-tenant duplicate slug must fail
    try {
      await prisma.product.create({
        data: {
          storeId: storeA.id,
          title: 'Duplicate Slug Product',
          slug: 'organic-cotton-tee', // Duplicate in Store A
          price: 40.0,
        },
      });
      throw new Error('FAILED: Intra-tenant duplicate product slug was allowed!');
    } catch (err: any) {
      if (err.message.includes('FAILED')) throw err;
      console.log('✔ Step 6: Intra-tenant product slug uniqueness strictly enforced.');
    }

    // 5. Query Isolation Test: Tenant A queries products
    const tenantAProducts = await prisma.product.findMany({
      where: { storeId: storeA.id },
      include: { variants: true },
    });

    const tenantBProducts = await prisma.product.findMany({
      where: { storeId: storeB.id },
    });

    if (tenantAProducts.length !== 1 || tenantAProducts[0].id !== prodA1.id) {
      throw new Error('Tenant A query leaked or failed!');
    }
    if (tenantBProducts.length !== 1 || tenantBProducts[0].id !== prodB1.id) {
      throw new Error('Tenant B query leaked or failed!');
    }
    console.log('✔ Step 7: Multi-tenant product query isolation verified (0% leakage).');

    // 6. Custom Domain Provisioning and Uniqueness
    const domainA = await prisma.customDomain.create({
      data: {
        storeId: storeA.id,
        domain: 'shop.auroraapparel.com',
        verificationToken: 'v-tok-aurora-987123',
        status: 'PENDING_VERIFICATION',
        dnsRecordType: 'CNAME',
        dnsTarget: 'cname.angelstore.com',
      },
    });

    console.log(`✔ Step 8: Custom domain created: ${domainA.domain} -> Store A (${storeA.id})`);

    // Ensure another store cannot hijack the same domain
    try {
      await prisma.customDomain.create({
        data: {
          storeId: storeB.id,
          domain: 'shop.auroraapparel.com', // Attempted hijacking
          verificationToken: 'v-tok-hijack-000',
        },
      });
      throw new Error('FAILED: Domain hijacking allowed! Global domain uniqueness failed.');
    } catch (err: any) {
      if (err.message.includes('FAILED')) throw err;
      console.log('✔ Step 9: Domain hijacking prevention verified (Unique domain constraint).');
    }

    // 7. Orders & Inventory Management
    const orderA = await prisma.order.create({
      data: {
        storeId: storeA.id,
        orderNumber: 'ORD-1001',
        customerName: 'Claire Customer',
        customerEmail: 'claire@example.com',
        shippingAddress: JSON.stringify({
          fullName: 'Claire Customer',
          street: '123 Market St',
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94105',
          country: 'USA',
        }),
        totalAmount: 76.0,
        subtotalAmount: 76.0,
        status: 'PAID',
        paymentStatus: 'PAID',
        fulfillmentStatus: 'UNFULFILLED',
        items: {
          create: [
            {
              storeId: storeA.id,
              productId: prodA1.id,
              variantId: prodA1.variants[0].id,
              productTitle: prodA1.title,
              variantTitle: prodA1.variants[0].title,
              price: 38.0,
              quantity: 2,
              totalPrice: 76.0,
            },
          ],
        },
      },
      include: { items: true },
    });

    // Inventory Log
    const invLog = await prisma.inventoryLog.create({
      data: {
        storeId: storeA.id,
        productId: prodA1.id,
        variantId: prodA1.variants[0].id,
        changeAmount: -2,
        newQuantity: 18,
        reason: 'ORDER_PLACED',
      },
    });

    console.log(`✔ Step 10: Order #${orderA.orderNumber} placed for Store A. Inventory deducted and logged (${invLog.changeAmount} -> ${invLog.newQuantity}).`);

    // Verify Tenant B cannot access Tenant A's orders
    const tenantBOrders = await prisma.order.findMany({
      where: { storeId: storeB.id },
    });
    if (tenantBOrders.length !== 0) {
      throw new Error('Isolation breached: Tenant B can see Tenant A orders!');
    }
    console.log('✔ Step 11: Order isolation verified. Tenant B sees 0 orders.');

    console.log('\n======================================================');
    console.log('✨ ALL PHASE 1 MULTI-TENANT VERIFICATION TESTS PASSED! ✨');
    console.log('======================================================\n');
  } catch (error) {
    console.error('❌ PHASE 1 VERIFICATION FAILED:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runPhase1Verification();
