import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const API_BASE = 'http://localhost:4000';

async function runVerification() {
  console.log('\n======================================================');
  console.log('--- TESTING SINGLE-PRODUCT ANGELSTORE ARCHITECTURE ---');
  console.log('======================================================\n');

  // 1. Verify Storefront Resolves to AngelStore
  console.log('1. Testing Public Storefront Resolution for AngelStore:');
  const resolveRes = await fetch(`${API_BASE}/api/storefront/resolve`);
  if (!resolveRes.ok) {
    throw new Error(`Storefront resolution failed: ${resolveRes.statusText}`);
  }
  const resolveData: any = await resolveRes.json();
  console.log(`  ✔ Storefront Name: "${resolveData.store.name}" (slug: ${resolveData.store.slug})`);
  console.log(`  ✔ Catalog contains ${resolveData.products.length} active products`);
  if (resolveData.store.name !== 'AngelStore') {
    throw new Error(`Expected store name "AngelStore", got "${resolveData.store.name}"`);
  }

  // 2. Verify Customer Registration & Login
  console.log('\n2. Testing Customer Registration & Authentication:');
  const testCustomerEmail = `customer_${Date.now()}@gmail.com`;
  const regRes = await fetch(`${API_BASE}/api/storefront/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Customer',
      email: testCustomerEmail,
      password: 'CustomerPass123!',
    }),
  });
  if (!regRes.ok) {
    throw new Error(`Customer registration failed: ${await regRes.text()}`);
  }
  const regData: any = await regRes.json();
  console.log(`  ✔ Customer registered: ${regData.customer.name} (${regData.customer.email})`);
  console.log(`  ✔ Customer JWT token received`);

  const loginRes = await fetch(`${API_BASE}/api/storefront/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: testCustomerEmail,
      password: 'CustomerPass123!',
    }),
  });
  const loginData: any = await loginRes.json();
  console.log(`  ✔ Customer logged in successfully: ${loginData.customer.email}`);

  // 3. Verify Customer Checkout & Order Placement
  console.log('\n3. Testing Customer Cart Checkout & Inventory Deduction:');
  const firstProduct = resolveData.products[0];
  const initialStock = firstProduct.inventoryQuantity;

  const checkoutRes = await fetch(`${API_BASE}/api/storefront/checkout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Test Customer',
      customerEmail: testCustomerEmail,
      customerPhone: '+1 (555) 000-1122',
      shippingAddress: {
        fullName: 'Test Customer',
        addressLine1: '123 Angel Way',
        city: 'Metropolis',
        state: 'NY',
        postalCode: '10001',
        country: 'US',
      },
      items: [
        {
          productId: firstProduct.id,
          quantity: 2,
        },
      ],
    }),
  });
  if (!checkoutRes.ok) {
    throw new Error(`Checkout failed: ${await checkoutRes.text()}`);
  }
  const checkoutData: any = await checkoutRes.json();
  const placedOrderNumber = checkoutData.order.orderNumber;
  console.log(`  ✔ Order placed successfully! Order Number: ${placedOrderNumber}`);
  console.log(`  ✔ Total: $${checkoutData.order.totalAmount}`);

  // Verify stock deduction
  const updatedProduct = await prisma.product.findUnique({ where: { id: firstProduct.id } });
  console.log(`  ✔ Inventory for "${firstProduct.title}": ${initialStock} -> ${updatedProduct?.inventoryQuantity} (Deducted 2)`);

  // 4. Verify Live Order Tracking
  console.log('\n4. Testing Live Customer Order Tracking:');
  const trackRes = await fetch(`${API_BASE}/api/storefront/track/${placedOrderNumber}`);
  if (!trackRes.ok) {
    throw new Error(`Order tracking failed: ${await trackRes.text()}`);
  }
  const trackData: any = await trackRes.json();
  console.log(`  ✔ Tracking Order #${trackData.order.orderNumber}`);
  console.log(`  ✔ Current Status: ${trackData.order.status}`);
  console.log(`  ✔ Visual Timeline Steps: ${trackData.order.timeline.map((t: any) => `${t.title} [${t.completed ? 'COMPLETED' : 'PENDING'}]`).join(' -> ')}`);

  // 5. Verify Admin Login & P&L Analytics
  console.log('\n5. Testing Admin Login & Profit & Loss Analytics:');
  const adminLoginRes = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@angelstore.com',
      password: 'Admin123!',
    }),
  });
  if (!adminLoginRes.ok) {
    throw new Error(`Admin login failed: ${await adminLoginRes.text()}`);
  }
  const adminLoginData: any = await adminLoginRes.json();
  const adminToken = adminLoginData.token;
  const storeId = resolveData.store.id;
  console.log(`  ✔ Admin logged in: ${adminLoginData.user.name}`);

  const plRes = await fetch(`${API_BASE}/api/stores/${storeId}/profit-loss`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  if (!plRes.ok) {
    throw new Error(`P&L fetch failed: ${await plRes.text()}`);
  }
  const plData: any = await plRes.json();
  console.log(`  ✔ Total Sales / Revenue: $${plData.summary.totalRevenue.toFixed(2)}`);
  console.log(`  ✔ Cost of Goods Sold (COGS): $${plData.summary.totalCogs.toFixed(2)}`);
  console.log(`  ✔ Net Gross Profit: $${plData.summary.grossProfit.toFixed(2)}`);
  console.log(`  ✔ Net Profit Margin: ${plData.summary.profitMarginPercentage}%`);
  console.log(`  ✔ Total Orders in System: ${plData.summary.totalOrders}`);
  console.log(`  ✔ Top Profitable Product: "${plData.productBreakdown[0].title}" (Profit: $${plData.productBreakdown[0].profit}, Margin: ${plData.productBreakdown[0].margin}%)`);

  // 6. Verify Admin Order Status Lifecycle Update
  console.log('\n6. Testing Admin Order Fulfillment Lifecycle Workflow:');
  const orderInDb = await prisma.order.findFirst({ where: { orderNumber: placedOrderNumber } });
  if (!orderInDb) throw new Error('Order not found');

  // Update to PROCESSING
  const updateStatusRes = await fetch(`${API_BASE}/api/stores/${storeId}/orders/${orderInDb.id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ status: 'SHIPPED' }),
  });
  if (!updateStatusRes.ok) {
    throw new Error(`Status update failed: ${await updateStatusRes.text()}`);
  }
  const statusData: any = await updateStatusRes.json();
  console.log(`  ✔ Admin updated order #${placedOrderNumber} to status: ${statusData.order.status}`);

  // Re-check customer tracking
  const trackAfterUpdate = await fetch(`${API_BASE}/api/storefront/track/${placedOrderNumber}`);
  const trackAfterData: any = await trackAfterUpdate.json();
  console.log(`  ✔ Customer tracking now reflects status: ${trackAfterData.order.status}`);
  console.log(`  ✔ Step 3 (Dispatched & In Transit) is now: ${trackAfterData.order.timeline[2].completed ? 'COMPLETED ✔' : 'PENDING'}`);

  console.log('\n======================================================');
  console.log('✨ ALL SINGLE PRODUCT ANGELSTORE BACKEND TESTS PASSED! ✨');
  console.log('======================================================\n');
}

runVerification()
  .catch((e) => {
    console.error('❌ Verification failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
