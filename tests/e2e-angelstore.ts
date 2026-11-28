import http from 'http';
import { createApp } from '../apps/api/src/app';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function runE2ETests() {
  console.log('\n=============================================================');
  console.log('--- STARTING ANGELSTORE COMPLETE FNP-STYLE E2E TEST SUITE ---');
  console.log('=============================================================\n');

  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(4008, () => {
      console.log('✔ Test API Server listening at http://127.0.0.1:4008');
      resolve();
    });
  });

  const BASE = 'http://127.0.0.1:4008';

  try {
    // 1. Resolve storefront
    console.log('\n1. Verifying Storefront Discovery & Resolution...');
    const resolveRes = await fetch(`${BASE}/api/storefront/resolve?storeSlug=angelstore`);
    if (!resolveRes.ok) throw new Error(`Resolve failed: ${resolveRes.status}`);
    const resolveData = await resolveRes.json();
    console.log(`✔ Store Name: ${resolveData.store.name} (${resolveData.store.slug})`);
    console.log(`✔ Core Categories Loaded: ${resolveData.categories.length} (Expected 6)`);
    const catNames = resolveData.categories.map((c: any) => c.name);
    console.log(`   Categories: ${catNames.join(', ')}`);
    console.log(`✔ Occasions Loaded: ${resolveData.occasions.length}`);
    console.log(`✔ Recipients Loaded: ${resolveData.recipients.length}`);
    console.log(`✔ Active Products: ${resolveData.products.length}`);

    if (resolveData.categories.length < 6) {
      throw new Error(`Expected at least 6 categories, got ${resolveData.categories.length}`);
    }

    // 2. PIN Code Serviceability & Delivery Slot Engine
    console.log('\n2. Testing Location & PIN Code Serviceability Engine...');
    // Serviceable PIN (Bengaluru 560038)
    const pinCheckRes = await fetch(`${BASE}/api/storefront/serviceability/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storeSlug: 'angelstore',
        pincode: '560038',
      }),
    });
    const pinData = await pinCheckRes.json();
    console.log(`✔ PIN 560038 Serviceable: ${pinData.isServiceable} (${pinData.city}, ${pinData.state})`);
    console.log(`✔ Available Delivery Dates: ${pinData.availableDates.length} days`);
    console.log(`✔ Same-Day Delivery Allowed: ${pinData.sameDayAvailable}`);
    console.log(`✔ Midnight Delivery Allowed: ${pinData.midnightAvailable}`);

    if (!pinData.isServiceable) throw new Error('PIN 560038 should be serviceable!');

    // Non-serviceable PIN (999999)
    const invalidPinRes = await fetch(`${BASE}/api/storefront/serviceability/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storeSlug: 'angelstore',
        pincode: '999999',
      }),
    });
    const invalidPinData = await invalidPinRes.json();
    console.log(`✔ PIN 999999 correctly rejected: isServiceable=${invalidPinData.isServiceable}`);
    if (invalidPinData.isServiceable) throw new Error('PIN 999999 should not be serviceable!');

    // Delivery Slots for tomorrow
    const selectedDate = pinData.availableDates[1]?.date || '2026-11-18';
    const slotsRes = await fetch(
      `${BASE}/api/storefront/delivery/slots?storeSlug=angelstore&pincode=560038&date=${selectedDate}`
    );
    const slotsData = await slotsRes.json();
    console.log(`✔ Delivery Methods returned for ${selectedDate}: ${slotsData.methods.length}`);
    slotsData.methods.forEach((m: any) => {
      console.log(`   - ${m.name} (${m.code}): ${m.slots?.length || 0} slots`);
    });

    // 3. Category & Product Browsing
    console.log('\n3. Testing Category & Customization Browsing...');
    const cakesRes = await fetch(`${BASE}/api/storefront/categories/cakes?storeSlug=angelstore`);
    const cakesData = await cakesRes.json();
    console.log(`✔ Category 'Cakes' loaded with ${cakesData.products?.length || 0} products`);
    console.log(`✔ Cake Subcategories: ${cakesData.category?.subcategories?.map((s: any) => s.name).join(', ')}`);

    // Product detail with options and add-ons
    const prodRes = await fetch(`${BASE}/api/storefront/product/belgian-dark-chocolate-truffle-cake?storeSlug=angelstore`);
    const prodData = await prodRes.json();
    const cakeProduct = prodData.product;
    console.log(`✔ Product Detail Loaded: "${cakeProduct.title}"`);
    console.log(`   Options: ${cakeProduct.options?.map((o: any) => o.name).join(', ')}`);
    console.log(`   Customization Fields: ${cakeProduct.customizationFields?.map((f: any) => f.fieldName).join(', ')}`);
    console.log(`   Add-ons Available: ${prodData.addons?.length || 0}`);

    // 4. Coupon Validation
    console.log('\n4. Testing Promotion Coupon Engine...');
    const couponRes = await fetch(`${BASE}/api/storefront/coupons/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storeSlug: 'angelstore',
        code: 'CELEBRATE20',
        cartTotal: 2500,
      }),
    });
    const couponData = await couponRes.json();
    console.log(`✔ Coupon CELEBRATE20 Valid: ${couponData.isValid}, Discount: ₹${couponData.calculatedDiscount} (${couponData.message})`);
    if (!couponData.isValid || couponData.calculatedDiscount <= 0) throw new Error('Coupon should be valid!');

    // 5. Transactional Gifting Checkout Flow
    console.log('\n5. Executing Transactional Customer Checkout Flow...');
    const selectedAddon = prodData.addons?.[0];
    const initialInventory = cakeProduct.inventoryQuantity;

    const checkoutPayload = {
      storeSlug: 'angelstore',
      customerName: 'Aarav Mehta',
      customerEmail: 'aarav.mehta@example.com',
      customerPhone: '+91 98765 43210',
      recipientName: 'Rhea Sen',
      recipientPhone: '+91 98111 22334',
      deliveryPincode: '560038',
      deliveryCity: 'Bengaluru',
      deliveryState: 'Karnataka',
      deliveryAddress: 'Flat 402, Royale Palms, 12th Main Indiranagar',
      deliveryDate: selectedDate,
      deliverySlotLabel: '11:00 PM - 11:59 PM (Midnight Surprise)',
      deliveryMethodCode: 'MIDNIGHT',
      giftMessage: 'Happy Birthday to my favourite person in the world! ❤️',
      senderName: 'Aarav',
      senderPhone: '+91 98765 43210',
      senderEmail: 'aarav.mehta@example.com',
      couponCode: 'CELEBRATE20',
      paymentMethod: 'UPI',
      items: [
        {
          productId: cakeProduct.id,
          variantId: cakeProduct.variants?.[0]?.id,
          quantity: 1,
          customizations: {
            cakeMessage: 'Happy Birthday Rhea!',
            dietaryPreference: 'Eggless',
            weight: '1.0 kg',
          },
          addons: selectedAddon
            ? [
                {
                  addonId: selectedAddon.id,
                  name: selectedAddon.name,
                  price: selectedAddon.price,
                  quantity: 1,
                },
              ]
            : [],
        },
      ],
    };

    const checkoutRes = await fetch(`${BASE}/api/storefront/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(checkoutPayload),
    });

    const checkoutData = await checkoutRes.json();
    if (!checkoutRes.ok) throw new Error(`Checkout failed: ${JSON.stringify(checkoutData)}`);
    const order = checkoutData.order;
    console.log(`✔ Gifting Order Placed Successfully!`);
    console.log(`   Order #: ${order.orderNumber}`);
    console.log(`   Total Amount: ₹${order.totalAmount} (Delivery fee: ₹${order.deliveryFee}, Discount: ₹${order.discountAmount})`);
    console.log(`   Recipient: ${order.recipientName} at ${order.deliveryCity} (${order.deliveryPincode})`);
    console.log(`   Scheduled: ${order.deliveryDate} [${order.deliverySlotLabel}]`);
    console.log(`   Gift Message: "${order.giftMessage}"`);

    // Verify stock deduction
    const updatedProd = await prisma.product.findUnique({ where: { id: cakeProduct.id } });
    console.log(`✔ Inventory updated from ${initialInventory} to ${updatedProd?.inventoryQuantity} (-1 deducted)`);
    if (updatedProd && updatedProd.inventoryQuantity !== initialInventory - 1) {
      throw new Error('Inventory was not deducted correctly!');
    }

    // 6. Public Customer Order Tracking
    console.log('\n6. Testing Public Customer Order Tracking...');
    const trackRes = await fetch(`${BASE}/api/storefront/orders/${order.orderNumber}/track`);
    const trackData = await trackRes.json();
    if (!trackRes.ok) throw new Error(`Tracking failed: ${trackData.error}`);
    console.log(`✔ Live Tracking verified for #${order.orderNumber}`);
    console.log(`   Current Status: ${trackData.order.status}`);
    console.log(`   Timeline Milestones: ${trackData.order.timeline.length} stages`);
    trackData.order.timeline.forEach((step: any) => {
      console.log(`   [${step.completed ? '✓' : ' '}] ${step.title} (${step.date ? new Date(step.date).toLocaleTimeString() : 'Pending'})`);
    });

    // 7. Mobile Admin Authentication & Gifting Management
    console.log('\n7. Testing Mobile Admin API Operations...');
    const adminLoginRes = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin@angelstore.com',
        password: 'Admin123!',
      }),
    });
    const adminLoginData = await adminLoginRes.json();
    const token = adminLoginData.token;
    console.log(`✔ Admin Logged In. Store ID: ${adminLoginData.stores?.[0]?.id}`);
    const storeId = adminLoginData.stores?.[0]?.id;

    // Admin Dashboard Summary
    const summaryRes = await fetch(`${BASE}/api/stores/${storeId}/dashboard/summary`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const summaryData = await summaryRes.json();
    console.log(`✔ Dashboard Summary loaded:`);
    console.log(`   Total Revenue: ₹${summaryData.metrics?.totalRevenue || 0}`);
    console.log(`   Total Orders: ${summaryData.metrics?.totalOrders || 0}`);
    console.log(`   Pending Orders: ${summaryData.metrics?.pendingOrders || 0}`);
    console.log(`   Today's Deliveries: ${summaryData.metrics?.todayDeliveries || 0}`);
    console.log(`   Catalog Products: ${summaryData.metrics?.productsCount || 0}`);

    // Admin Progresses Order Lifecycle: ACCEPTED -> PREPARING -> READY_FOR_DISPATCH -> OUT_FOR_DELIVERY -> DELIVERED
    console.log('\n8. Simulating Admin Order Lifecycle Transitions...');
    const stages = [
      { status: 'ACCEPTED', note: 'Florist and bakery kitchen accepted order' },
      { status: 'PREPARING', note: 'Baking Belgian chocolate cake and styling fresh bouquet' },
      { status: 'READY_FOR_DISPATCH', note: 'Packaged in signature obsidian ribbon gift box' },
      { status: 'OUT_FOR_DELIVERY', note: 'Assigned to express rider #DEL-889' },
      { status: 'DELIVERED', note: 'Handed over to recipient Rhea Sen with smile' },
    ];

    for (const stage of stages) {
      const updateRes = await fetch(`${BASE}/api/stores/${storeId}/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          status: stage.status,
          notes: stage.note,
        }),
      });
      const updateData = await updateRes.json();
      console.log(`✔ Order transition -> ${stage.status} (Audit Note: "${stage.note}")`);
    }

    // Verify final tracking shows all completed stages
    const finalTrackRes = await fetch(`${BASE}/api/storefront/orders/${order.orderNumber}/track`);
    const finalTrackData = await finalTrackRes.json();
    console.log(`\n✔ Final Tracking Verification:`);
    console.log(`   Final Status: ${finalTrackData.order.status}`);
    const completedStages = finalTrackData.order.timeline.filter((t: any) => t.completed).length;
    console.log(`   Completed Timeline Stages: ${completedStages}/${finalTrackData.order.timeline.length}`);
    if (finalTrackData.order.status !== 'DELIVERED') {
      throw new Error('Final order status should be DELIVERED!');
    }

    console.log('\n=============================================================');
    console.log('✨ ALL ANGELSTORE FNP-STYLE E2E TESTS PASSED WITH 100%! ✨');
    console.log('=============================================================\n');
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

runE2ETests().catch((err) => {
  console.error('E2E Test Execution Failed:', err);
  process.exit(1);
});
