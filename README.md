# 👼 AngelStore — Dedicated E-Commerce Platform & Mobile Admin

**AngelStore** is a full-stack, single-brand e-commerce system featuring a customer-facing responsive web storefront and a dedicated Android administrative mobile application for managing inventory, handling order fulfillment, and tracking sales, expenses, and profit & loss (P&L).

---

## 🏛 Architecture Overview

```
AngelStore/
├── packages/
│   └── shared/                 # Shared TypeScript models, Order Statuses, Product & P&L schemas
│       ├── order.ts            # OrderStatus ('PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED')
│       ├── product.ts          # Product schema with price and costPrice (COGS)
│       ├── theme.ts            # Modern brand theme customization schemas
│       └── store.ts            # Store and user role contracts ('ADMIN' | 'CUSTOMER')
│
└── apps/
    ├── api/                    # Node.js + Express + Prisma Backend Engine (Port 4000)
    │   ├── prisma/             # Relational SQLite/PostgreSQL schema with role-based access
    │   ├── src/middleware/     # JWT Auth, Admin isolation, and automatic AngelStore host resolution
    │   ├── src/routes/         # Storefront Auth, Order Tracking, Products, Orders, and P&L Analytics
    │   └── tests/              # E2E integration verification suites
    │
    ├── web/                    # Next.js 14 Responsive Client Storefront (Port 3000)
    │   ├── src/components/     # StoreHeader, CartDrawer, CheckoutModal, CustomerAuthModal, OrderTrackingModal
    │   └── src/lib/            # CartContext, Customer Auth state, and AngelStore API consumer
    │
    └── mobile/                 # React Native (Expo) Android Store Admin App (Port 8081)
        ├── src/screens/        # DashboardScreen, ProductEditorScreen, OrdersScreen, ProfitLossScreen, StoreSettingsScreen
        ├── src/store/          # Zustand admin store manager (auto-authenticated as AngelStore Admin)
        └── src/components/     # Edge-to-edge safe area styling, profit ratio bars, fulfillment actions
```

---

## 🛍️ 1. Client Web Storefront (`apps/web`)

The customer-facing website provides a full-featured online shopping experience:

* **Customer Accounts:**
  * Quick user registration (`POST /api/storefront/auth/register`) and sign-in (`POST /api/storefront/auth/login`).
  * Account modal with active session and order history dashboard.
* **Shopping Cart & Checkout:**
  * Add products to cart, increment/decrement items, persist cart state.
  * Frictionless checkout with customer contact info, delivery address, and payment method (Cash on Delivery or Card).
* **Google Material Icons & Symbols Integration:**
  * Clean vector Google Icons across navigation, buttons, status indicators, and modal headers.
* **Live Order Tracking (`GET /api/storefront/track/:orderNumber`):**
  * Dedicated "Track Order" button in header and direct post-checkout tracker.
  * Real-time 4-stage visual progress stepper powered by Google Icons:
    1. `receipt_long` **Order Confirmed** — Payment confirmed and registered.
    2. `inventory_2` **Processing & Packed** — Order inspected and boxed at warehouse.
    3. `local_shipping` **Dispatched & In Transit** — Handed over to courier with live updates.
    4. `task_alt` **Delivered** — Safely delivered to customer address.

---

## 📱 2. Android Store Admin App (`apps/mobile`)

The mobile application is designed specifically for the store owner/admin to manage the website:

* **Executive Dashboard (Overview 📊):**
  * Net Gross Profit card and active orders overview.
  * Real-time store status, quick links, and catalog stock health.
* **Inventory & Product Management (Products 📦):**
  * Add new products with title, retail price, wholesale cost price (`costPrice`), category, description, and image URL.
  * Edit stock quantities with instant inventory adjustment.
  * Margin percentage calculation on every product card.
* **Order Management & Fulfillment (Orders 🛍️):**
  * Real-time list of all incoming customer orders.
  * Detailed customer info (phone, shipping address, order items).
  * One-tap lifecycle action buttons:
    * `Mark Processing`
    * `Mark Shipped 🚚` (automatically advances customer tracking)
    * `Mark Delivered ✅`
    * `Cancel Order ❌`
* **Executive Profit & Loss Statement (P & L 📈):**
  * **Net Gross Profit:** Calculated dynamically as `Total Revenue - Total COGS`.
  * **Net Margin %:** Executive profit margin percentage.
  * **Revenue vs. COGS Ratio Bar:** Visual dual-tone proportion breakdown.
  * **Orders by Status Distribution:** Delivered, Shipped, Processing, Pending.
  * **Product Profitability Leaderboard:** Ranked by net profit, displaying units sold, retail price, unit cost, and individual product margin.
* **Store Settings (Settings ⚙️):**
  * Store details, currency, administrator profile, and "Open Web Store 🌐" shortcut.
* **Edge-to-Edge Safe Area Inset Support:**
  * Implemented with `react-native-safe-area-context` to prevent overlapping with device status bars, camera notches, or system navigation bars.

---

## 🔑 Default Credentials & Demo Accounts

### Admin Account (Android App)
* **Email:** `admin@angelstore.com`
* **Password:** `Admin123!`
* **Role:** `ADMIN`

### Customer Account (Web Storefront)
* **Email:** `sarah@gmail.com`
* **Password:** `Customer123!`
* **Role:** `CUSTOMER`

---

## 🚀 Running the Stack Locally

### 1. Start the API Server
```bash
npm run dev:api
# Running on http://localhost:4000
```

### 2. Start the Client Web Storefront
```bash
npm run dev:web
# Running on http://localhost:3000
```

### 3. Start the Android Admin Mobile App
```bash
npm run dev:mobile
# Metro bundler running on http://localhost:8081
```

### 4. Run the Automated E2E Verification Suite
```bash
npm run test:angelstore
```
This tests customer registration, checkout, live tracking, admin login, order status transitions, and executive P&L computation.
