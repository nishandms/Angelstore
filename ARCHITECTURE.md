# 🏛️ AngelStore — System Architecture & Functional Specifications

> **Platform:** AngelStore — Occasion-Led Gifting E-Commerce Platform & Mobile Administration Hub  
> **Reference Workflow:** FNP-Style Gifting Commerce (Functional Inspiration)  
> **Repository:** `angelstore-monorepo`  
> **Version:** `2.0.0` (Upgraded to Full Gifting Platform)  
> **Last Updated:** November 2026  

---

## 📑 Table of Contents

1. [Executive Summary & High-Level Architecture](#1-executive-summary--high-level-architecture)
2. [Monorepo Structure & Workspace Topology](#2-monorepo-structure--workspace-topology)
3. [Gifting Catalog & Category Hierarchy](#3-gifting-catalog--category-hierarchy)
4. [Location, PIN Code & Delivery Scheduling Engine](#4-location-pin-code--delivery-scheduling-engine)
5. [Product Options, Customization & Add-Ons Pipeline](#5-product-options-customization--add-ons-pipeline)
6. [Promotions & Coupon Discount Engine](#6-promotions--coupon-discount-engine)
7. [Cart, Transactional Checkout & Inventory Reservation](#7-cart-transactional-checkout--inventory-reservation)
8. [6-Stage Fulfillment Lifecycle & Order Tracking](#8-6-stage-fulfillment-lifecycle--order-tracking)
9. [Web Storefront Architecture (`apps/web`)](#9-web-storefront-architecture-appsweb)
10. [Mobile Store Administrator App (`apps/mobile`)](#10-mobile-store-administrator-app-appsmobile)
11. [Backend REST API Engine (`apps/api`)](#11-backend-rest-api-engine-appsapi)
12. [Data Architecture & Database Schema (Prisma ORM)](#12-data-architecture--database-schema-prisma-orm)
13. [Design System & Palette Preservation](#13-design-system--palette-preservation)
14. [Testing, Quality Assurance & Verification Suite](#14-testing-quality-assurance--verification-suite)

---

## 1. Executive Summary & High-Level Architecture

**AngelStore** has transitioned from a luxury hampers and jewellery boutique into a full **occasion-led, location-aware gifting commerce platform** inspired functionally by India's premier gifting destinations like FNP, while retaining AngelStore's distinctive luxury visual identity.

### Six Core Gifting Categories
1. **Flowers:** Roses, Bouquets, Flower Boxes, Orchids, Mixed Blossoms.
2. **Cakes:** Birthday Cakes, Photo Cakes, Belgian Chocolate Truffle Cakes, Designer Confections, Eggless Cakes.
3. **Personalized Gifts:** Photo Frames, Engraved Mugs, Cushions, Name Gifts, Custom Keepsakes.
4. **Gift Hampers:** Birthday Hampers, Chocolate Hampers, Luxury Gourmet Trunks, Festive Hampers.
5. **Chocolates:** Handcrafted Belgian Pralines, Gourmet Truffles, Luxury Assorted Gift Boxes.
6. **Jewellery:** BIS Hallmarked Earrings, Solitaire Pendants, Diamond Necklaces, Bracelets, Personalized Initial Jewelry.

### Core Architectural Principles
* **Location-First Serviceability Engine:** Delivery availability, same-day delivery eligibility, midnight surprise slots, and delivery fees are calculated dynamically against the recipient's 6-digit postal PIN code and selected date.
* **Flexible Customization & Add-On System:** No rigid hardcoded product schemas. The product model supports arbitrary customization fields (e.g. `cakeMessage`, `photoUrl`, `names`, `dietaryPreference`, `flowerColor`) alongside curated cross-sell add-ons (Greeting Cards, Cadbury Celebrations, Scented Candles, Teddy Bears).
* **Scheduled Precision Delivery:** Customers select exact calendar delivery dates (next 7 days) and time windows (Standard Scheduled, Same-Day Express, Fixed 60-Minute, Midnight Surprise 23:00-23:59).
* **6-Stage Order Fulfillment Lifecycle:** Orders move through an immutable status history: `CONFIRMED` → `ACCEPTED` → `PREPARING` → `READY_FOR_DISPATCH` → `OUT_FOR_DELIVERY` → `DELIVERED`, each recorded in `OrderStatusHistory` with audit notes.
* **Preserved Luxury Identity:** Retains AngelStore's signature Obsidian Noir (`#111413`), Champagne Gold (`#C5A059`, `#DFC08A`), and Silk Ivory (`#FAF8F5`) palette with Cormorant Garamond headings and Plus Jakarta Sans body typography.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                   │
├──────────────────────────────────────┬──────────────────────────────────────┤
│       Web Storefront (Next.js 14)    │      Mobile Admin (Expo SDK 58)      │
│       • Port: 3000                   │      • Port: 8081 / Expo Go (LAN)    │
│       • App Router (Dynamic SSR)     │      • Category & Subcategory Mgr    │
│       • 15 Homepage Sections         │      • Delivery & Slot Engine Mgr    │
│       • Category & Occasion Pages    │      • Occasions & Promotions Mgr    │
│       • PIN Checker & Slot Picker    │      • Order Lifecycle Fulfillment   │
│       • Live 6-Milestone Tracking    │      • Real-Time P&L & Analytics     │
└──────────────────┬───────────────────┴──────────────────┬───────────────────┘
                   │                                      │
                   ▼                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            API GATEWAY & BACKEND                            │
│                 Node.js + Express + TypeScript (Port: 4000)                 │
├─────────────────────────────────────────────────────────────────────────────┤
│  Middleware Pipeline:                                                       │
│  ├── CORS & 50MB JSON Body Parser                                           │
│  ├── Host Header Resolver (Subdomain & Custom Domain Mapping)               │
│  ├── JWT Authentication & Role Verifier (ADMIN vs. CUSTOMER)                │
│  └── Strict Tenant Isolation (storeId Partition Enforcement)                │
│                                                                             │
│  Gifting REST Route Modules:                                                │
│  ├── /api/storefront/resolve & /bootstrap  ├── /api/storefront/product/:slug│
│  ├── /api/storefront/categories/:slug      ├── /api/storefront/delivery/slot│
│  ├── /api/storefront/occasions/:slug       ├── /api/storefront/coupons/val │
│  ├── /api/storefront/recipients/:slug      ├── /api/storefront/checkout    │
│  ├── /api/storefront/serviceability/check  ├── /api/storefront/orders/track │
│  └── /api/stores/:storeId/* (Admin: Categories, Delivery, Occasions, Orders)│
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           PERSISTENCE & STORAGE                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  Prisma ORM:                                                                │
│  • SQLite (Local / Development: dev.db) • PostgreSQL (Production Schema)    │
│  • Core Entities: Category, Product, ProductOption, ProductOptionValue,     │
│    ProductCustomizationField, ProductAddon, ServiceArea, DeliveryMethod,    │
│    DeliverySlot, Order, OrderItem, OrderItemCustomization,                  │
│    OrderStatusHistory, Coupon, Review, Store, User, ThemeConfig             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Monorepo Structure & Workspace Topology

```
AngelStore/
├── packages/
│   └── shared/                      # Shared contracts, DTOs & domain models
│       ├── src/
│       │   ├── catalog.ts           # Categories, Occasions, Recipients, Options, Addons
│       │   ├── delivery.ts          # PIN codes, Delivery methods, Slots, Serviceability
│       │   ├── cart.ts              # Cart item, Customization, Addon DTOs
│       │   ├── promotion.ts         # Coupon DTOs & Validation schemas
│       │   ├── product.ts           # ProductDTO, variants, badges, lead times
│       │   ├── order.ts             # OrderDTO, Gifting lifecycle stages, History
│       │   └── index.ts             # Clean unified exports
├── apps/
│   ├── api/                         # Express.js REST API & Gifting Engine
│   │   ├── prisma/
│   │   │   ├── schema.prisma        # SQLite development database schema
│   │   │   ├── schema.postgresql.prisma # PostgreSQL production schema
│   │   │   └── seed-angelstore.ts   # Rich seed script (6 categories, 26 subcategories, PINs)
│   │   ├── src/
│   │   │   ├── services/
│   │   │   │   └── deliveryService.ts # Serviceability & slot calculation engine
│   │   │   ├── routes/
│   │   │   │   ├── storefront.routes.ts # Public storefront browsing & checkout
│   │   │   │   ├── category.routes.ts   # Admin category & subcategory management
│   │   │   │   ├── delivery.routes.ts   # Admin PIN codes & slot management
│   │   │   │   ├── occasion.routes.ts   # Admin occasion management
│   │   │   │   ├── coupon.routes.ts     # Admin coupon management
│   │   │   │   ├── order.routes.ts      # Admin order status progression
│   │   │   │   └── store.routes.ts      # Store settings & dashboard metrics
│   ├── web/                         # Next.js 14 App Router Storefront
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── page.tsx         # 15-section occasion-led homepage
│   │   │   │   ├── products/        # Complete product catalog with category filter & stock
│   │   │   │   ├── category/[slug]/ # Category landing pages with subcategory filters
│   │   │   │   ├── occasion/[slug]/ # Occasion curation pages
│   │   │   │   ├── recipient/[slug]/# Recipient curation pages
│   │   │   │   ├── product/[slug]/  # PDP with image gallery, PIN checker, slots & add-ons
│   │   │   │   ├── search/          # Product search & filtering
│   │   │   │   └── track/[orderNumber]/ # Standalone customer tracking page
│   │   │   ├── components/storefront/
│   │   │   │   ├── StoreHeader.tsx  # Announcement bar, PIN selector, category navigation
│   │   │   │   ├── CartDrawer.tsx   # Customizations, cake message, add-on display
│   │   │   │   ├── CheckoutModal.tsx# Gifting checkout with sender/recipient/slot/message
│   │   │   │   ├── LocationPickerModal.tsx # PIN code validation modal
│   │   │   │   ├── OrderTrackingModal.tsx # 6-stage milestone tracker
│   │   │   │   └── ...              # 15 reusable homepage section components
│   └── mobile/                      # Expo / React Native Store Administrator
│       ├── src/
│       │   ├── screens/
│       │   │   ├── DashboardScreen.tsx        # Overview, P&L, gifting hub, recent orders
│       │   │   ├── CategoryManagerScreen.tsx  # Manage 6 categories & subcategories
│       │   │   ├── DeliveryManagerScreen.tsx  # Manage serviceable PINs & time slots
│       │   │   ├── OccasionManagerScreen.tsx  # Manage occasions & banner images
│       │   │   ├── CouponManagerScreen.tsx    # Manage discount codes & min values
│       │   │   ├── OrdersScreen.tsx           # 6-stage lifecycle transitions & gift details
│       │   │   └── ProductEditorScreen.tsx    # Gifting lead time, badges & variants
```

---

## 3. Gifting Catalog & Category Hierarchy

The catalog supports hierarchical categories, subcategories, occasions, and recipients:

| Category | Slug | Sample Subcategories |
| :--- | :--- | :--- |
| **Flowers** | `flowers` | Roses, Bouquets, Flower Boxes, Orchids, Mixed Flowers |
| **Cakes** | `cakes` | Birthday Cakes, Photo Cakes, Chocolate Cakes, Designer Cakes, Eggless Cakes |
| **Personalized Gifts** | `personalized-gifts` | Photo Frames, Personalized Mugs, Cushions, Name Gifts, Photo Gifts |
| **Gift Hampers** | `gift-hampers` | Birthday Hampers, Chocolate Hampers, Luxury Hampers, Festive Hampers |
| **Chocolates** | `chocolates` | Chocolate Boxes, Premium Chocolates, Assorted Chocolates |
| **Jewellery** | `jewellery` | Earrings, Necklaces, Bracelets, Personalized Jewellery |

### Occasions & Recipients
* **Occasions:** Birthday (🎂), Anniversary (💍), Romance / Love (💝), Congratulations (🎉), Thank You (💐), Festive (🌟).
* **Recipients:** For Her, For Him, For Couples, For Parents.

---

## 4. Location, PIN Code & Delivery Scheduling Engine

Located in `apps/api/src/services/deliveryService.ts`:

### Key Features
1. **Serviceability Verification (`POST /api/storefront/serviceability/check`):**
   * Validates 6-digit PIN code against the store's `ServiceArea` directory.
   * Resolves City, State, Delivery Tier (`TIER_1`, `TIER_2`), and minimum order amount.
   * Calculates eligible delivery dates for the next 7 calendar days.
2. **Delivery Methods & Cutoff Times:**
   * **Standard Scheduled Delivery (`STANDARD`):** Free standard slots (09:00-13:00, 13:00-17:00, 17:00-21:00). Cutoff 19:00.
   * **Fixed Time Delivery (`FIXED_TIME`):** 60-minute precision windows (e.g. 10:00-11:00, 15:00-16:00). Cutoff 18:00.
   * **Midnight Surprise Delivery (`MIDNIGHT`):** 23:00-23:59 surprise delivery for birthdays and anniversaries. Cutoff 20:00.
   * **60-Minute Rush Delivery (`EXPRESS`):** Instant delivery for urgent celebrations. Cutoff 21:00.
3. **Product Preparation Lead Time:**
   * Products define `preparationLeadTimeHours` (e.g. 2 hours for standard cakes, 24 hours for engraved gifts). If the current time + lead time exceeds slot start, that slot is omitted for today.

---

## 5. Product Options, Customization & Add-Ons Pipeline

Different product categories require different customer inputs:
* **Cakes:** Weight variant (`0.5 kg`, `1.0 kg`, `2.0 kg`), dietary choice (`Eggless`, `Contains Egg`), flavor choice (`Dark Chocolate Truffle`, `Red Velvet`, `Black Forest`), and custom text message written in icing on the cake.
* **Flowers:** Size variant (`Standard 10 Stems`, `Deluxe 20 Stems`, `Grand 35 Stems`), flower color choice, and custom greeting card text.
* **Personalized Gifts:** Custom name input, engraved message text, and optional photo upload URL.
* **Add-Ons (Cross-Sell Engine):** Curated add-on items displayed on the PDP and slide-over cart drawer:
  * Handcrafted Greeting Card (₹99)
  * Cadbury Celebrations Box (₹249)
  * Huggable Plush Teddy Bear (₹399)
  * Lavender Aromatherapy Candle (₹349)
  * Birthday Celebration Party Caps & Topper (₹149)

---

## 6. Promotions & Coupon Discount Engine

Located in `apps/api/src/routes/coupon.routes.ts` and `apps/api/src/routes/storefront.routes.ts`:
* **Validation Endpoint:** `POST /api/storefront/coupons/validate`
* **Supported Discount Types:** `PERCENTAGE` (with optional `maxDiscountAmount` cap) and `FIXED` amount.
* **Enforced Rules:** Active status check, expiration date check, total redemptions limit (`maxUses`), and minimum order value threshold (`minOrderValue`).
* **Seeded Coupons:**
  * `ANGELGIFT10`: 10% off on all gifts (Min order ₹999, Max cap ₹300).
  * `CELEBRATE20`: 20% off on festive hampers & luxury cakes (Min order ₹1999, Max cap ₹500).
  * `FIRSTGIFT`: Flat ₹150 off on first gifting order (Min order ₹799).

---

## 7. Cart, Transactional Checkout & Inventory Reservation

### Gifting Checkout Data Collected
* **Sender Details:** Sender Name, Sender Phone, Sender Email.
* **Recipient Details:** Recipient Name, Recipient Phone, Recipient Postal Address, City, State, PIN Code.
* **Scheduling:** Selected Delivery Date, Time Slot Label, Delivery Method Code.
* **Gift Message:** Personal greeting card message printed and enclosed in the luxury gift box.
* **Customizations:** Item-level cake message, photo URL, chosen options, and add-on accessories.
* **Payment Method:** `ONLINE` (Cards/NetBanking/UPI), `UPI`, `COD` (Cash on Delivery).

### Database Transaction Guarantees
Order placement in `apps/api/src/routes/storefront.routes.ts` runs inside an atomic `prisma.$transaction()`:
1. Validates product availability and pricing server-side (preventing price tampering).
2. Deducts product stock atomically (`inventoryQuantity - quantity`).
3. Logs stock change to `inventory_logs` with reason `ORDER_PLACED`.
4. Creates `Order` with recipient address, delivery date/slot, sender info, and gift message.
5. Creates `OrderItem` records with nested `OrderItemCustomization` records.
6. Initializes `OrderStatusHistory` with first milestone: `CONFIRMED`.
7. Increments coupon usage count if applied.

---

## 8. 6-Stage Fulfillment Lifecycle & Order Tracking

Every order progresses through 6 clear operational milestones:

```
[1] CONFIRMED          Payment authorized / COD confirmed by system
       │
[2] ACCEPTED           Store manager / florist / baker kitchen accepted order
       │
[3] PREPARING          Confections baking & fresh bouquet styling in progress
       │
[4] READY_FOR_DISPATCH Inspected, boxed in obsidian trunk with gold ribbon
       │
[5] OUT_FOR_DELIVERY   Assigned to delivery executive heading to recipient
       │
[6] DELIVERED          Handed to smiling recipient at doorstep
```

* **Public Live Tracking:** Customers track orders at `/track/[orderNumber]` or via the storefront `OrderTrackingModal` without requiring password login.
* **Audit Trail:** Every status update creates a timestamped entry in `OrderStatusHistory` with descriptive notes and actor identifier (`SYSTEM` or `STORE_ADMIN`).

---

## 9. Web Storefront Architecture (`apps/web`)

Built using Next.js 14 App Router, TypeScript, and Tailwind CSS:

### 15 Homepage Sections
1. `AnnouncementBar`: Promotional notice with active promo code `CELEBRATE20`.
2. `StoreHeader`: Brand logo, PIN code location picker with active city badge, search shortcut, Category Navigation Rail with hover subcategory dropdowns, Track Order shortcut, and Cart drawer trigger.
3. `HeroBanner`: Visual carousel with primary CTA "Explore Collections" and "Order Same-Day Delivery".
4. `ShopByCategorySection`: Interactive cards for all 6 core categories.
5. `ShopByOccasionSection`: 6 occasion pills (Birthdays, Anniversaries, Romance, etc.).
6. `ShopByRecipientSection`: Curated gifts For Her, For Him, For Couples, For Parents.
7. `BestsellingProductsSection`: High-demand cakes, bouquets, and hampers with star ratings and badging.
8. `SameDayDeliverySection`: Time-sensitive gift items eligible for immediate courier dispatch.
9. `PersonalizedGiftsSection`: Laser-engraved and custom photo items.
10. `FeaturedHampersSection`: Luxury obsidian trunks and velvet gift boxes.
11. `TrendingProductsSection`: Seasonal viral items.
12. `CustomerReviewsSection`: Verified buyer testimonials with ratings and verified badges.
13. `TrustFeaturesSection`: 100% On-Time Guarantee, Handcrafted Daily, Safe Temperature Delivery.
14. `NewsletterSection`: VIP Club invitation with discount incentive.
15. `StoreFooter`: Complete navigation links across all 6 categories, gifting policies, and support details.

---

## 10. Mobile Store Administrator App (`apps/mobile`)

Built using React Native with Expo SDK 58:

1. **Executive Dashboard (`DashboardScreen.tsx`):**
   * Total gross revenue, pending orders needing fulfillment, today's deliveries, catalog item count, low inventory alerts.
   * Gifting Hub quick shortcuts to Categories, Occasions, Delivery & Slots, Promotions.
2. **Category Management (`CategoryManagerScreen.tsx`):**
   * Create and edit categories and subcategories.
   * Assign parent categories, upload banner images, toggle active state, delete categories.
3. **Occasion Management (`OccasionManagerScreen.tsx`):**
   * Create occasions with custom emojis (🎂, 💍, 💐, 💝, 🎉) and banner images.
   * View product counts linked to each occasion.
4. **Delivery & Slots Engine (`DeliveryManagerScreen.tsx`):**
   * Manage serviceable PIN codes directory with City, State, Delivery Tier, and Min Order values.
   * Manage delivery methods (Standard, Fixed Time, Midnight, Express) with cutoff hours and base prices.
   * Configure time slot capacities and additional fees.
5. **Promotions & Coupons (`CouponManagerScreen.tsx`):**
   * Create promo codes with Percentage or Flat discounts, minimum order value requirements, and discount caps.
   * Monitor real-time redemption counts.
6. **Order Fulfillment Hub (`OrdersScreen.tsx`):**
   * Tabs: All, In Progress, Delivered, Cancelled.
   * Full recipient card: Name, phone, address, scheduled date, time slot, gift message.
   * Item customizations: Cake message, uploaded photo preview, options.
   * One-tap status progression buttons (`Accept`, `Start Preparing`, `Ready for Dispatch`, `Out for Delivery`, `Mark Delivered`).
7. **Product Editor (`ProductEditorScreen.tsx`):**
   * Set category, price, comparison price, cost price, stock inventory.
   * Configure gifting attributes: `preparationLeadTimeHours`, `allowSameDay`, `allowMidnight`, `isPersonalizable`, `isPerishable`, `badge`.
   * Quick variant templates for Cakes (0.5k/1k/2k), Flowers (Stems), Hampers, and Jewels.

---

## 11. Backend REST API Engine (`apps/api`)

* **Framework:** Express.js with TypeScript and Prisma ORM.
* **Authentication:** JWT tokens with bcrypt password hashing.
* **Storefront API Endpoints:**
  * `GET /api/storefront/resolve?storeSlug=:slug` — Full bundle (store, categories, occasions, recipients, products, coupons).
  * `GET /api/storefront/categories/:slug` — Category products with subcategories and price sorting.
  * `GET /api/storefront/occasions/:slug` — Occasion-linked gifts.
  * `GET /api/storefront/recipients/:slug` — Recipient-linked gifts.
  * `GET /api/storefront/product/:slug` — Product detail with variants, options, customization fields, and add-ons.
  * `POST /api/storefront/serviceability/check` — PIN code validation, dates, and delivery flags.
  * `GET /api/storefront/delivery/slots` — Available slots by date and PIN code.
  * `POST /api/storefront/coupons/validate` — Coupon validation and discount computation.
  * `POST /api/storefront/checkout` — Atomic transactional order placement and inventory deduction.
  * `GET /api/storefront/orders/:orderNumber/track` — Public 6-stage milestone tracker.
* **Admin API Endpoints:**
  * `GET|POST /api/stores/:storeId/categories` & `PUT|DELETE /:id`
  * `GET|POST /api/stores/:storeId/occasions` & `PUT|DELETE /:id`
  * `GET|POST /api/stores/:storeId/delivery/service-areas` & `PUT|DELETE /:id`
  * `GET /api/stores/:storeId/delivery/methods` & `PUT /:id`
  * `GET|POST /api/stores/:storeId/coupons` & `PUT|DELETE /:id`
  * `GET /api/stores/:storeId/dashboard/summary` — Executive metrics & sales by category.
  * `PATCH /api/stores/:storeId/orders/:orderId/status` — Order status progression with audit notes.

---

## 12. Data Architecture & Database Schema (Prisma ORM)

```prisma
model Category {
  id          String     @id @default(uuid())
  storeId     String
  parentId    String?
  name        String
  slug        String
  description String?
  imageUrl    String?
  bannerUrl   String?
  sortOrder   Int        @default(0)
  isActive    Boolean    @default(true)
  parent      Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryHierarchy")
  products    ProductCategory[]
}

model ServiceArea {
  id             String   @id @default(uuid())
  storeId        String
  pincode        String
  city           String
  state          String?
  deliveryTier   String   @default("TIER_1")
  minOrderAmount Float    @default(0)
  isServiceable  Boolean  @default(true)
}

model DeliveryMethod {
  id          String         @id @default(uuid())
  storeId     String
  code        String
  name        String
  description String?
  basePrice   Float          @default(0)
  cutoffHour  Int?
  leadHours   Int            @default(2)
  isActive    Boolean        @default(true)
  slots       DeliverySlot[]
}

model DeliverySlot {
  id             String         @id @default(uuid())
  methodId       String
  label          String
  startTime      String
  endTime        String
  additionalFee  Float          @default(0)
  maxCapacity    Int            @default(50)
  isActive       Boolean        @default(true)
  method         DeliveryMethod @relation(fields: [methodId], references: [id])
}

model Order {
  id                 String               @id @default(uuid())
  storeId            String
  orderNumber        String               @unique
  trackingToken      String               @unique @default(uuid())
  customerName       String
  customerEmail      String
  customerPhone      String?
  recipientName      String?
  recipientPhone     String?
  deliveryPincode    String?
  deliveryCity       String?
  deliveryState      String?
  deliveryAddress    String?
  deliveryDate       String?
  deliverySlotLabel  String?
  deliveryMethodCode String?
  deliveryFee        Float                @default(0)
  discountAmount     Float                @default(0)
  couponCode         String?
  giftMessage        String?
  senderName         String?
  senderPhone        String?
  senderEmail        String?
  totalAmount        Float
  status             String               @default("CONFIRMED")
  paymentStatus      String               @default("PENDING")
  fulfillmentStatus  String               @default("UNFULFILLED")
  items              OrderItem[]
  statusHistory      OrderStatusHistory[]
}
```

---

## 13. Design System & Palette Preservation

The application strictly preserves the AngelStore luxury aesthetic:
* **Obsidian Noir (`#111413`):** Primary backgrounds, bold typographic contrast, header bar, and drawer surfaces.
* **Champagne Gold (`#C5A059`, `#DFC08A`):** Primary luxury accent, badges, buttons, border highlights, and decorative icons.
* **Silk Ivory (`#FAF8F5`, `#F5EFEB`):** Soft surface backgrounds, card backdrops, and modal containers.
* **Forest Emerald (`#1C2E24`, `#2D3832`):** Subtle luxury containers and botanical accents.
* **Typography:**
  * Headings: `Cormorant Garamond`, `Playfair Display`, serif.
  * Body & Interactive: `Plus Jakarta Sans`, system sans-serif.

---

## 14. Testing, Quality Assurance & Verification Suite

The repository has passed 100% of all test phases:

### Verification Command Suite
| Command | Target | Status |
| :--- | :--- | :--- |
| `npm run build:shared` | Shared TypeScript contracts (`@angelstore/shared`) | **PASS (Code 0)** |
| `npm run build --workspace=@angelstore/api` | Backend API compiler (`@angelstore/api`) | **PASS (Code 0)** |
| `npm run typecheck --workspace=@angelstore/mobile` | Mobile App TypeScript checker (`@angelstore/mobile`) | **PASS (Code 0)** |
| `npm run build --workspace=@angelstore/web` | Next.js production build (`@angelstore/web`) | **PASS (Code 0)** |
| `npm run test:phase1` | Formal Multi-Tenant Data Isolation Test | **PASS (Code 0)** |
| `npm run test:phase2` | Formal Multi-Tenant API Route Test | **PASS (Code 0)** |
| `npm run verify:screens` | Mobile App Screens & Manifest Verification | **PASS (Code 0)** |
| `npm run verify:storefront` | Next.js Storefront SSR & Checkout Verification | **PASS (Code 0)** |
| `npx tsx apps/api/tests/verify-gifting-api.ts` | 9-Stage Gifting API Integration Suite | **PASS (Code 0)** |
| `npm run test:angelstore` | Full End-to-End Gifting Architecture Test Suite | **PASS (Code 0)** |
