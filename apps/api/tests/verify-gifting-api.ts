import { createApp } from '../src/app.js';
import http from 'http';

async function testGiftingAPI() {
  console.log('=== STARTING GIFTING API VERIFICATION TEST ===\n');

  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(4005, () => {
      console.log('Test Server listening on port 4005');
      resolve();
    });
  });

  const baseUrl = 'http://localhost:4005';

  try {
    // 1. Healthcheck
    console.log('1. Testing /health...');
    const healthRes = await fetch(`${baseUrl}/health`);
    const healthData = await healthRes.json();
    console.log('Health check:', healthData.status === 'healthy' ? 'PASSED' : 'FAILED');

    // 2. Storefront Resolve / Bootstrap
    console.log('\n2. Testing /api/storefront/resolve?storeSlug=angelstore...');
    const resolveRes = await fetch(`${baseUrl}/api/storefront/resolve?storeSlug=angelstore`);
    const resolveData = await resolveRes.json();
    console.log('Store name:', resolveData.store?.name);
    console.log('Categories count:', resolveData.categories?.length);
    console.log('Subcategories found:', resolveData.categories?.[0]?.children?.length);
    console.log('Occasions count:', resolveData.occasions?.length);
    console.log('Recipients count:', resolveData.recipients?.length);
    console.log('Coupons count:', resolveData.coupons?.length);
    console.log('Products count:', resolveData.products?.length);

    if (!resolveData.categories || resolveData.categories.length < 6) {
      throw new Error(`Expected at least 6 categories, got ${resolveData.categories?.length}`);
    }

    // 3. Serviceability Check
    console.log('\n3. Testing /api/storefront/serviceability/check (PIN: 560038)...');
    const serviceRes = await fetch(`${baseUrl}/api/storefront/serviceability/check?storeSlug=angelstore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pincode: '560038' }),
    });
    const serviceData = await serviceRes.json();
    console.log('Serviceable:', serviceData.isServiceable);
    console.log('City:', serviceData.city);
    console.log('Available dates count:', serviceData.availableDates?.length);
    console.log('Same-day available:', serviceData.sameDayAvailable);
    console.log('Midnight available:', serviceData.midnightAvailable);

    if (!serviceData.isServiceable) {
      throw new Error('PIN 560038 should be serviceable!');
    }

    // 4. Delivery Slots for Date
    const chosenDate = serviceData.availableDates[0].date;
    console.log(`\n4. Testing /api/storefront/delivery/slots for date ${chosenDate}...`);
    const slotRes = await fetch(
      `${baseUrl}/api/storefront/delivery/slots?storeSlug=angelstore&pincode=560038&date=${chosenDate}`
    );
    const slotData = await slotRes.json();
    console.log('Methods available for date:', slotData.methods?.length);
    console.log('First method name:', slotData.methods?.[0]?.name);
    console.log('First method slots count:', slotData.methods?.[0]?.slots?.length);

    // 5. Coupon Validation
    console.log('\n5. Testing /api/storefront/coupons/validate (Code: ANGELGIFT10, cartTotal: 1500)...');
    const couponRes = await fetch(`${baseUrl}/api/storefront/coupons/validate?storeSlug=angelstore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: 'ANGELGIFT10', cartTotal: 1500 }),
    });
    const couponData = await couponRes.json();
    console.log('Coupon valid:', couponData.isValid);
    console.log('Discount calculated: ₹', couponData.calculatedDiscount);

    if (!couponData.isValid || couponData.calculatedDiscount !== 150) {
      throw new Error('Coupon calculation unexpected!');
    }

    // 6. Category Landing Page
    console.log('\n6. Testing /api/storefront/categories/cakes?storeSlug=angelstore...');
    const catRes = await fetch(`${baseUrl}/api/storefront/categories/cakes?storeSlug=angelstore`);
    const catData = await catRes.json();
    console.log('Category name:', catData.category?.name);
    console.log('Category subcategories count:', catData.category?.subcategories?.length);
    console.log('Category products count:', catData.products?.length);

    // 7. Product Detail Page with Customization Fields
    const sampleProduct = resolveData.products.find((p: any) => p.slug.includes('belgian-dark-chocolate'));
    console.log(`\n7. Testing /api/storefront/product/${sampleProduct.slug}?storeSlug=angelstore...`);
    const prodRes = await fetch(`${baseUrl}/api/storefront/product/${sampleProduct.slug}?storeSlug=angelstore`);
    const prodData = await prodRes.json();
    console.log('Product title:', prodData.product?.title);
    console.log('Options:', prodData.product?.options?.map((o: any) => o.name).join(', '));
    console.log('Customization fields:', prodData.product?.customizationFields?.map((c: any) => c.label).join(', '));
    console.log('Add-ons available:', prodData.addons?.length);

    // 8. Place Gifting Order
    console.log('\n8. Testing /api/storefront/checkout with full gifting data...');
    const orderRes = await fetch(`${baseUrl}/api/storefront/checkout?storeSlug=angelstore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Ananya Sharma',
        customerEmail: 'ananya@example.com',
        customerPhone: '+91 9988776655',
        recipientName: 'Kavita Sharma',
        recipientPhone: '+91 9876543210',
        deliveryPincode: '560038',
        deliveryCity: 'Bengaluru (Indiranagar)',
        deliveryState: 'Karnataka',
        deliveryAddress: 'Flat 402, Prestige Palms, 100ft Road, Indiranagar',
        deliveryDate: chosenDate,
        deliverySlotLabel: '11:00 PM - 11:59 PM (Midnight Surprise)',
        deliveryMethodCode: 'MIDNIGHT',
        deliveryFee: 249,
        giftMessage: 'Happy 50th Birthday Mom! You are our biggest blessing.',
        senderName: 'Ananya Sharma',
        couponCode: 'ANGELGIFT10',
        paymentMethod: 'ONLINE',
        items: [
          {
            productId: sampleProduct.id,
            quantity: 1,
            cakeMessage: 'Happy 50th Mom!',
            selectedOptions: { Weight: '1.0 Kg', 'Dietary Preference': 'Eggless' },
            customizations: [
              {
                fieldLabel: 'Message on Cake',
                fieldType: 'TEXT',
                value: 'Happy 50th Mom!',
                priceDelta: 0,
              },
            ],
          },
        ],
      }),
    });

    const orderData = await orderRes.json();
    console.log('Order created:', orderData.message);
    console.log('Order Number:', orderData.order?.orderNumber);
    console.log('Order Total: ₹', orderData.order?.totalAmount);

    if (!orderData.order?.orderNumber) {
      throw new Error(`Order placement failed: ${JSON.stringify(orderData)}`);
    }

    // 9. Track Placed Order
    console.log(`\n9. Testing /api/storefront/orders/${orderData.order.orderNumber}/track...`);
    const trackRes = await fetch(
      `${baseUrl}/api/storefront/orders/${orderData.order.orderNumber}/track?storeSlug=angelstore`
    );
    const trackData = await trackRes.json();
    console.log('Tracked Order status:', trackData.order?.status);
    console.log('Recipient:', trackData.order?.recipientName);
    console.log('Delivery Date:', trackData.order?.deliveryDate);
    console.log('Delivery Slot:', trackData.order?.deliverySlotLabel);
    console.log('Gift message:', trackData.order?.giftMessage);
    console.log('Timeline steps count:', trackData.order?.timeline?.length);
    console.log('First timeline step:', trackData.order?.timeline?.[0]?.title, trackData.order?.timeline?.[0]?.completed);

    console.log('\n=== ALL API TESTS PASSED SUCCESSFULLY! ===\n');
  } catch (err) {
    console.error('API Verification Failed:', err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

testGiftingAPI();
