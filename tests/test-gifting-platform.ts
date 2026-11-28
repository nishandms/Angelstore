import fetch from 'node-fetch';

const API_BASE = 'http://localhost:4000/api';

async function testGiftingPlatform() {
  console.log('===========================================================');
  console.log('🎁 TESTING ANGELSTORE FNP-STYLE GIFTING PLATFORM END-TO-END');
  console.log('===========================================================\n');

  // 1. Test Storefront Bootstrap & Category Hierarchy
  console.log('1. Verifying Category Hierarchy & Gifting Categories...');
  const catRes = await fetch(`${API_BASE}/storefront/categories?storeSlug=angelstore`);
  if (!catRes.ok) throw new Error(`Categories fetch failed: ${catRes.status}`);
  const catData: any = await catRes.json();
  console.log(`✓ Fetched ${catData.categories.length} root gifting categories:`, catData.categories.map((c: any) => c.name).join(', '));

  // 2. Test Category Landing Page with Subcategories & Products
  console.log('\n2. Testing Category Landing Page (/categories/flowers)...');
  const flowerRes = await fetch(`${API_BASE}/storefront/categories/flowers?storeSlug=angelstore`);
  if (!flowerRes.ok) throw new Error(`Flower category fetch failed: ${flowerRes.status}`);
  const flowerData: any = await flowerRes.json();
  console.log(`✓ Flower Category: "${flowerData.category.name}" with ${flowerData.category.subcategories?.length || 0} subcategories`);
  console.log(`✓ Found ${flowerData.products.length} products in Flowers.`);

  // 3. Test Occasion-Based Discovery
  console.log('\n3. Testing Occasion Discovery (/occasions/birthday)...');
  const occRes = await fetch(`${API_BASE}/storefront/occasions/birthday?storeSlug=angelstore`);
  if (!occRes.ok) throw new Error(`Occasion fetch failed: ${occRes.status}`);
  const occData: any = await occRes.json();
  console.log(`✓ Occasion "${occData.occasion.name}" with ${occData.products.length} tagged gifts.`);

  // 4. Test Recipient-Based Discovery
  console.log('\n4. Testing Recipient Discovery (/recipients/for-her)...');
  const recRes = await fetch(`${API_BASE}/storefront/recipients/for-her?storeSlug=angelstore`);
  if (!recRes.ok) throw new Error(`Recipient fetch failed: ${recRes.status}`);
  const recData: any = await recRes.json();
  console.log(`✓ Recipient "${recData.recipient.name}" with ${recData.products.length} curated gifts.`);

  // 5. Test Live Search
  console.log('\n5. Testing Live Search Engine (/search?q=chocolate)...');
  const searchRes = await fetch(`${API_BASE}/storefront/search?q=chocolate&storeSlug=angelstore`);
  if (!searchRes.ok) throw new Error(`Search failed: ${searchRes.status}`);
  const searchData: any = await searchRes.json();
  console.log(`✓ Search returned ${searchData.total} products for query "${searchData.query}".`);

  // 6. Test PIN Code Serviceability Engine
  console.log('\n6. Testing Location & Serviceability Engine (PIN 560038)...');
  const pinRes = await fetch(`${API_BASE}/storefront/serviceability/check?storeSlug=angelstore`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pincode: '560038' }),
  });
  if (!pinRes.ok) throw new Error(`PIN check failed: ${pinRes.status}`);
  const pinData: any = await pinRes.json();
  console.log(`✓ Serviceability: PIN 560038 is ${pinData.isServiceable ? 'SERVICEABLE' : 'UNSERVICEABLE'} in ${pinData.city}, ${pinData.state}`);
  console.log(`✓ Available Dates count: ${pinData.availableDates?.length || 0}`);

  // 7. Test Available Delivery Slots
  const targetDate = pinData.availableDates[0]?.date || new Date().toISOString().split('T')[0];
  console.log(`\n7. Fetching Available Delivery Slots for Date: ${targetDate}...`);
  const slotsRes = await fetch(`${API_BASE}/storefront/delivery/slots?storeSlug=angelstore&pincode=560038&date=${targetDate}`);
  if (!slotsRes.ok) throw new Error(`Slots fetch failed: ${slotsRes.status}`);
  const slotsData: any = await slotsRes.json();
  console.log(`✓ Available delivery methods for ${targetDate}:`, slotsData.methods.map((m: any) => `${m.name} (${m.slots.length} slots)`).join(', '));

  // 8. Test Promotional Coupon Validation
  console.log('\n8. Testing Coupon Engine (Code: ANGELGIFT10)...');
  const couponRes = await fetch(`${API_BASE}/storefront/coupons/validate?storeSlug=angelstore`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'ANGELGIFT10', cartTotal: 2500 }),
  });
  if (!couponRes.ok) throw new Error(`Coupon check failed: ${couponRes.status}`);
  const couponData: any = await couponRes.json();
  console.log(`✓ Coupon result: valid=${couponData.isValid}, discount=₹${couponData.discountAmount} (${couponData.message})`);

  // 9. Test Full Gifting Checkout with Recipient Details, Customization, and Gift Message
  console.log('\n9. Placing Gifting Order with Recipient & Customization...');
  const firstProd = flowerData.products[0];
  const checkoutRes = await fetch(`${API_BASE}/storefront/checkout?storeSlug=angelstore`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Aarav Sharma',
      customerEmail: 'aarav.sharma@example.com',
      customerPhone: '+91 98765 43210',
      recipientName: 'Ananya Verma',
      recipientPhone: '+91 91234 56789',
      deliveryPincode: '560038',
      deliveryCity: 'Bengaluru',
      deliveryState: 'Karnataka',
      deliveryAddress: 'Flat 402, Prestige Palms, 100 Feet Rd, Indiranagar',
      deliveryDate: targetDate,
      deliverySlotLabel: 'Standard Delivery (09:00 AM - 01:00 PM)',
      deliveryMethodCode: 'STANDARD',
      deliveryFee: 0,
      giftMessage: 'Dearest Ananya, Wishing you the happiest birthday! May your year blossom with joy.',
      senderName: 'Aarav',
      senderPhone: '+91 98765 43210',
      couponCode: 'ANGELGIFT10',
      paymentMethod: 'ONLINE',
      items: [
        {
          productId: firstProd.id,
          quantity: 1,
          cakeMessage: 'Happy Birthday Ananya! 🎂',
          customizations: [
            { fieldLabel: 'Greeting Card', fieldType: 'TEXT', value: 'Happy Birthday Ananya!' }
          ]
        }
      ]
    }),
  });

  if (!checkoutRes.ok) {
    const errText = await checkoutRes.text();
    throw new Error(`Checkout failed: ${errText}`);
  }
  const orderResData: any = await checkoutRes.json();
  const createdOrder = orderResData.order;
  console.log(`✓ Gift Order successfully placed! Order #: ${createdOrder.orderNumber}, Total: ₹${createdOrder.totalAmount}, Status: ${createdOrder.status}`);

  // 10. Test Live 6-Stage Tracking
  console.log(`\n10. Testing Live Customer Tracking (/orders/${createdOrder.orderNumber}/track)...`);
  const trackRes = await fetch(`${API_BASE}/storefront/orders/${createdOrder.orderNumber}/track?storeSlug=angelstore`);
  if (!trackRes.ok) throw new Error(`Tracking failed: ${trackRes.status}`);
  const trackData: any = await trackRes.json();
  console.log(`✓ Tracked Order #${trackData.order.orderNumber}:`);
  console.log(`  - Recipient: ${trackData.order.recipientName} at ${trackData.order.deliveryCity} (${trackData.order.deliveryPincode})`);
  console.log(`  - Delivery Scheduled: ${trackData.order.deliveryDate} [${trackData.order.deliverySlotLabel}]`);
  console.log(`  - Gift Message: "${trackData.order.giftMessage}"`);
  console.log(`  - Current Lifecycle Status: ${trackData.order.status}`);
  console.log(`  - Timeline Steps: ${trackData.order.timeline.map((s: any) => `${s.title} (${s.completed ? '✓ Done' : 'Pending'})`).join(' → ')}`);

  console.log('\n===========================================================');
  console.log('🎉 ALL 10 GIFTING PLATFORM VERIFICATION TESTS PASSED!');
  console.log('===========================================================');
}

testGiftingPlatform().catch((err) => {
  console.error('\n❌ Test Failure:', err);
  process.exit(1);
});
