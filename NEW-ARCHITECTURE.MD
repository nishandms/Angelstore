# AngelStore — Revised Gifting E-Commerce Architecture

**Document type:** Architecture and functional specification  
**Version:** 2.0.0  
**Date:** November 2026  
**Reference model:** FNP-style gifting commerce workflow (functional inspiration, not a copy of FNP branding or assets)

---

## 1. Executive summary

AngelStore should evolve from a luxury hampers/jewellery catalogue into an occasion-led gifting commerce platform. The client sells:

1. Flowers
2. Cakes
3. Personalized gifts
4. Gift hampers and combos
5. Chocolates
6. Jewellery

The key architectural shift is from a simple product-and-cart workflow to a **location-aware, date-aware gifting and fulfillment workflow**. A customer must be able to discover a gift by category, occasion or recipient; verify delivery to the recipient's PIN code; customize eligible products; choose a delivery date and time slot; add a gift message; pay; and track fulfillment.

### 1.1 Retain the existing technology foundation

| Layer | Existing choice | Recommendation |
|---|---|---|
| Web storefront | Next.js 14 App Router | Retain; expand storefront routes and commerce UX |
| Admin app | React Native / Expo | Retain; add fulfillment, delivery and catalog operations |
| API | Node.js + Express + TypeScript | Retain; modularize into domain services |
| ORM | Prisma | Retain |
| Development DB | SQLite | Retain only for local development/testing |
| Production DB | PostgreSQL | Use as production source of truth |
| Admin state | Zustand | Retain |
| Shared package | `@angelstore/shared` | Expand DTOs, enums, validation schemas and API contracts |
| Media | Local uploads | Move production media to object storage/CDN; keep local storage for development only |

The existing monorepo, authentication, tenant isolation, theme editor and admin app are reusable. This is an evolution of the existing architecture, not a complete rewrite.

### 1.2 Core architectural principles

- **Gifting-first discovery:** Category, occasion, recipient, relationship, budget and delivery speed are first-class discovery dimensions.
- **Location-first availability:** Product and delivery availability must be checked against the recipient's PIN code and requested date.
- **Product-specific customization:** Variants and custom fields differ by category; do not force every product into one generic variant model.
- **Delivery-aware checkout:** Delivery date, slot, delivery method and recipient details are validated before payment/order confirmation.
- **Operational fulfillment:** Orders move through preparation, packing, dispatch and delivery, with an audit trail.
- **Existing visual identity:** Preserve Obsidian Noir `#111413`, Champagne Gold `#C5A059`, Light Champagne `#DFC08A`, Silk Ivory `#FAF8F5`, Cormorant Garamond/Playfair Display headings and Plus Jakarta Sans body text. Use the existing palette consistently; introduce category photography and restrained category accents only where useful.
- **Single-store first, tenant-ready underneath:** Keep `storeId` isolation if the current code already depends on it, but do not build multi-merchant marketplace features unless the client confirms that independent sellers will use the platform.

---

## 2. Revised high-level architecture

```mermaid
flowchart TB
  subgraph CLIENT[Client layer]
    WEB[Next.js Storefront\nHome • Search • Category • Product • Cart • Checkout • Tracking]
    ADMIN[Expo Admin App\nDashboard • Catalog • Orders • Fulfillment • Delivery • Promotions]
  end
  subgraph API[Node.js + Express API]
    EDGE[Middleware\nAuth • RBAC • Tenant • Validation • Rate limits]
    DISC[Discovery service\nSearch • Categories • Occasions • Recommendations]
    CATALOG[Catalog service\nProducts • Variants • Personalization • Pricing]
    AVAIL[Serviceability & Slot service\nPIN code • Date • Capacity • Cut-offs]
    CART[Cart & Checkout service]
    ORDER[Order service\nPayment • Status • Cancellation • Refund]
    FUL[Fulfillment service\nPreparation • Packing • Dispatch • Delivery]
    CMS[Content & Promotion service\nBanners • Coupons • Theme • SEO]
    NOTIFY[Notification service\nEmail • SMS • WhatsApp/Push]
    ANALYTICS[Analytics service]
  end
  subgraph DATA[Persistence and infrastructure]
    PG[(PostgreSQL)]
    REDIS[(Redis cache / slot locks - optional)]
    OBJ[(Object storage + CDN)]
    PAY[Payment gateway]
    SHIP[Delivery partner / local delivery integration]
    MSG[Email / SMS / WhatsApp provider]
  end
  WEB --> EDGE
  ADMIN --> EDGE
  EDGE --> DISC
  EDGE --> CATALOG
  EDGE --> AVAIL
  EDGE --> CART
  EDGE --> ORDER
  EDGE --> FUL
  EDGE --> CMS
  EDGE --> ANALYTICS
  ORDER --> PAY
  FUL --> SHIP
  NOTIFY --> MSG
  DISC --> PG
  CATALOG --> PG
  AVAIL --> PG
  AVAIL -. optional locks .-> REDIS
  CART --> PG
  ORDER --> PG
  FUL --> PG
  CMS --> PG
  ANALYTICS --> PG
  CATALOG --> OBJ
```

### 2.1 Main responsibilities

- **Storefront:** Customer discovery, product configuration, cart, checkout, account, order history and tracking.
- **Admin app:** Product/catalog management, availability configuration, order processing, delivery operations, promotions and reporting.
- **API:** Enforces business rules. The browser must never be trusted to calculate final price, stock, delivery eligibility or payment status.
- **PostgreSQL:** Authoritative transactional data store.
- **Redis (optional):** Cache high-read data and temporarily reserve scarce delivery-slot capacity during checkout. Do not use it as the permanent order record.
- **Object storage/CDN:** Product photos, banners and customer-uploaded personalization images.
- **External integrations:** Payment gateway, SMS/email/WhatsApp and delivery partners. Keep providers behind adapter interfaces so they can be changed.

---

## 3. Storefront information architecture

### 3.1 Header and global navigation

Desktop header:

- Brand logo
- Delivery location selector (PIN code / city)
- Prominent search: “Search flowers, cakes, gifts…”
- Account, wishlist and cart
- Main navigation: Flowers, Cakes, Personalized, Hampers, Chocolates, Jewellery, Occasions, Same Day

Mobile header:

- Compact logo and location selector
- Search field
- Category shortcuts or horizontal category rail
- Bottom navigation can include Home, Categories, Search, Wishlist and Account

The customer should be able to change the delivery PIN code from any major storefront page. Changing the PIN code must revalidate product availability and delivery options in the cart.

### 3.2 Homepage sections

Replace the eight atelier-specific homepage blocks with configurable gifting-commerce sections. The section list should be manageable from the existing mobile page builder.

1. **Delivery location and search:** PIN code entry and gift search.
2. **Hero campaign carousel:** Seasonal campaigns, promotions and occasion-led banners.
3. **Shop by category:** Flowers, Cakes, Personalized, Hampers, Chocolates and Jewellery.
4. **Shop by occasion:** Birthday, Anniversary, Wedding, Congratulations, Thank You, Baby Shower, Festivals and other configured occasions.
5. **Same-day / express delivery:** Only show products eligible for the selected location and current cut-off time.
6. **Bestsellers and trending gifts:** Product cards driven by sales, merchandising or admin selection.
7. **Gift combos:** Curated flower+cake, flower+chocolate, cake+chocolate and other combinations.
8. **Shop by recipient:** For Her, For Him, Parents, Kids, Friends, Wife, Husband, etc.
9. **Personalized gifts spotlight:** Products that support photo/name/text customization.
10. **Flowers and cakes collections:** Category-specific editorial collections.
11. **Premium / jewellery showcase:** Use the existing luxury styling for jewellery and premium gifts.
12. **Customer reviews and trust content:** Verified reviews, delivery promise explanation and support links.
13. **Newsletter / app promotion:** Optional, configurable section.

Each block should have `type`, `title`, `subtitle`, `isEnabled`, `sortOrder`, `desktopImage`, `mobileImage`, `content`, `targetType` and `targetId`. Avoid hardcoding category names into the page renderer.

### 3.3 Listing and search pages

Routes:

- `/category/[slug]`
- `/occasion/[slug]`
- `/recipient/[slug]`
- `/delivery/[type]`
- `/search?q=...`
- `/collections/[slug]`

Listing capabilities:

- Filters: price range, category/subcategory, occasion, recipient, product type, rating, delivery date/speed, dietary options (cakes), flower type/colour, personalization availability.
- Sorting: recommended, popularity, price low-high, price high-low, newest, rating.
- Product cards: image gallery indicator, name, current price, compare-at price, discount, rating/review count when available, personalization label, delivery promise for selected PIN code.
- Pagination or incremental loading with SEO-friendly canonical URLs.
- Empty state with suggestions when no items match.

Availability-aware listing is important: a product that cannot be delivered to the selected PIN code/date should either be hidden or clearly marked unavailable, according to the business decision.

### 3.4 Product detail page (PDP)

Route: `/product/[slug]`

Common content:

- Product image gallery and zoom
- Name, SKU, price, discount and stock/availability state
- Product description, highlights and care/storage instructions
- PIN code checker
- Delivery date and eligible time-slot selector
- Personal message card option
- Quantity selector
- Add to cart / Buy now
- Wishlist
- Delivery, cancellation and return policy summary
- Related products and complementary add-ons

Category-specific configuration examples:

| Category | Configurable attributes |
|---|---|
| Flowers | Bouquet size, stem count, flower type, colour, wrapping, vase add-on, substitution note |
| Cakes | Weight, flavour, shape, egg/eggless, message on cake, photo upload, candle/add-on, preparation lead time |
| Personalized | Upload photo, custom name/text, font/design choice, preview, production lead time, customer approval if required |
| Hampers | Size/tier, hamper contents or preset, packaging, add-on items, gift note |
| Chocolates | Box size, assortment, flavour/type, add-on packaging |
| Jewellery | Material, design, size, colour/plating, certification/metal details where applicable |

Do not implement all customization fields as fixed columns on `Product`. Use configurable product options and typed option values, with validation rules per product/variant.

---

## 4. Core customer workflows

### 4.1 Browse and serviceability workflow

1. Customer visits the homepage.
2. Enters recipient PIN code or selects a saved delivery address.
3. API validates the PIN code against active service areas.
4. Storefront saves the selected delivery context for the session/customer.
5. Category/search/product responses are filtered or annotated using that delivery context.
6. Customer changes PIN code at any point; cart is revalidated.

### 4.2 Product customization workflow

1. Customer opens a product.
2. Storefront fetches product options and customization schema.
3. Customer selects valid options and enters personalization data.
4. Uploaded images are stored in object storage and associated with a draft cart item.
5. API validates option combinations, price adjustments, upload constraints and production lead time.
6. A configured cart line is created with a snapshot of selected options and customization data.

### 4.3 Delivery slot and checkout workflow

1. Customer enters/chooses recipient address and PIN code.
2. API returns serviceability and eligible delivery methods for each cart item.
3. API calculates the earliest possible date based on product lead time, location, cutoff time and working calendar.
4. Customer chooses date and available slot (e.g. standard, fixed-time, midnight or express only if configured and eligible).
5. API validates all cart lines can be delivered under the selected order-level delivery plan. If items have incompatible delivery constraints, require separate shipments/orders or clearly explain the limitation.
6. Customer enters sender and recipient details, phone, address and gift message.
7. Server recalculates product prices, discounts, delivery fees, taxes and total.
8. API temporarily reserves inventory and slot capacity with an expiry.
9. Payment gateway creates payment session/order.
10. Payment confirmation is verified server-to-server/webhook before order becomes paid/confirmed.
11. Reservation becomes committed; confirmation and notifications are sent.

### 4.4 Fulfillment and tracking workflow

Suggested order lifecycle:

`PENDING_PAYMENT → CONFIRMED → ACCEPTED → PREPARING → READY_TO_DISPATCH → DISPATCHED → OUT_FOR_DELIVERY → DELIVERED`

Exceptional states:

`PAYMENT_FAILED`, `ON_HOLD`, `CANCELLED`, `DELIVERY_FAILED`, `RETURN_REQUESTED`, `RETURNED`, `REFUND_PENDING`, `REFUNDED`.

Track payment, preparation and delivery as separate state dimensions rather than overloading one `status` field. Every transition should create an immutable status-history record with actor, timestamp, note and optional proof/photo.

Customer tracking should show a timeline, expected delivery window, delivery status, support entry point and proof of delivery if captured.

---

## 5. Revised database architecture (Prisma / PostgreSQL)

The current `Product.category` string and generic `ProductVariant` are insufficient for this business. Introduce normalized categories, product options, serviceability, delivery slots and fulfillment records.

### 5.1 Core entity relationship diagram

```mermaid
erDiagram
  Store ||--o{ Category : has
  Store ||--o{ Product : lists
  Category ||--o{ ProductCategory : maps
  Product ||--o{ ProductCategory : classified_as
  Product ||--o{ ProductVariant : has
  Product ||--o{ ProductOption : configures
  ProductOption ||--o{ ProductOptionValue : offers
  Product ||--o{ ProductImage : displays
  Product ||--o{ InventoryItem : stocks
  Product ||--o{ ProductOccasion : tagged_for
  Occasion ||--o{ ProductOccasion : includes
  Recipient ||--o{ ProductRecipient : matches
  Product ||--o{ ProductRecipient : matches
  Customer ||--o{ Address : saves
  Customer ||--o{ Order : places
  Order ||--|{ OrderItem : contains
  Order ||--o{ Shipment : ships
  Order ||--o{ OrderStatusHistory : records
  OrderItem ||--o{ OrderItemCustomization : configures
  ServiceArea ||--o{ DeliverySlot : offers
  DeliverySlot ||--o{ SlotReservation : reserves
  Order ||--o{ SlotReservation : holds
  Order ||--o{ Payment : pays
  Order ||--o{ Refund : may_have
```

### 5.2 Recommended tables

**Identity and store**

- `users`: admin/staff identity, email/phone, password hash, status.
- `customers`: customer profile; can be linked to a user account but guest checkout is supported.
- `stores`: retain if existing tenant model is used.
- `addresses`: customer saved addresses and address snapshots on orders.
- `roles`, `permissions`, `user_store_roles`: support owner, catalog manager, order manager, fulfillment staff and support roles.

**Catalog and discovery**

- `categories`: hierarchical category tree; `parentId`, slug, image, display order, enabled.
- `products`: title, slug, description, brand (optional), status, base price, tax category, fulfillment type, lead time, SEO fields.
- `product_categories`: many-to-many product/category mapping.
- `product_variants`: SKU, option combination, price override, compare-at price, active state, barcode.
- `product_options`: e.g. weight, flavour, size, colour, bouquet size.
- `product_option_values`: selectable values and price/lead-time deltas.
- `product_images`: URL, alt text, sort order, image type.
- `product_customization_fields`: schema for text/photo/name/message fields, required flag, limits, accepted file types and price delta.
- `product_tags`: searchable merchandising tags.
- `occasions`, `recipients`, `product_occasions`, `product_recipients`: curated discovery relationships.
- `collections`, `collection_products`: bestseller, seasonal and campaign collections.
- `product_addons`, `product_addon_groups`: candles, greeting cards, vases, extra chocolates, wrapping, etc.
- `reviews`: rating, text, verified purchase flag, moderation status.

**Inventory and preparation**

- `inventory_items`: variant/product, location, on-hand, reserved, available quantity.
- `inventory_movements`: immutable stock movement ledger with reason and actor.
- `preparation_rules`: lead time, preparation capacity and cutoff rules by product/category/location.
- `substitution_rules`: optional rules for perishable items, customer consent requirements and allowed alternatives.

**Location and delivery**

- `service_areas`: PIN code, city, state, country, active flag, supported delivery methods.
- `delivery_methods`: standard, same-day, express, fixed-time, midnight; enable/disable per service area.
- `delivery_slots`: service area, date, start/end time, capacity, remaining/reserved count, fee, cutoff.
- `delivery_calendars`: holidays, blackout dates, special operating hours.
- `slot_reservations`: temporary or committed slot reservation linked to checkout/order.
- `delivery_partners`: partner configuration and credentials reference (never store secrets in plain text).
- `shipments`: order, tracking ID, partner, dispatch state, expected time, proof of delivery.
- `shipment_events`: partner and internal tracking events.

**Cart, order and payment**

- `carts`, `cart_items`: guest/customer cart, configured variant, quantity, selected add-ons, customization snapshot.
- `orders`: order number, customer, sender, recipient, totals, currency, delivery address snapshot, gift message, selected slot and high-level state.
- `order_items`: product/variant snapshots, SKU/name/price/tax/quantity at purchase time.
- `order_item_customizations`: immutable personalization selections and uploaded asset references.
- `order_status_history`: all lifecycle transitions.
- `payments`: gateway, gateway order/payment IDs, amount, status, verified timestamp.
- `refunds`: refund amount, reason, gateway reference and state.
- `coupons`, `coupon_redemptions`: discount rules and usage constraints.
- `wishlists`, `wishlist_items`.

**Content and communication**

- `theme_configs`, `homepage_sections`, `banners`, `navigation_items`.
- `notifications`, `notification_templates`, `notification_logs`.
- `support_tickets` (optional for first release).
- `audit_logs` for admin actions.

### 5.3 Data modeling rules

- Use PostgreSQL `Decimal`/`NUMERIC` for money, not floating-point `Float`.
- Store timestamps in UTC; render delivery slot times in the store/service area's local timezone.
- Store order address, product name, SKU, option labels, prices, taxes and customization as purchase-time snapshots. Later catalog edits must not rewrite old orders.
- Use explicit enums or validated state machines for order/payment/fulfillment statuses.
- Add indexes for `storeId`, product slug, SKU, category slug, PIN code, delivery date/slot, order number, customer phone/email and common listing filters.
- Add unique constraints for `(storeId, slug)`, `(storeId, sku)` and `(serviceAreaId, date, slotStart)` as appropriate.
- Use transactions for order creation, inventory reservation, slot reservation and payment confirmation.

---

## 6. Backend API architecture

Keep Express but organize routes by domain. Controllers should remain thin; business rules belong in services. Validate every request with shared schemas (e.g. Zod) and enforce RBAC/tenant scope.

### 6.1 Public storefront APIs

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/storefront/bootstrap` | Store settings, navigation, theme and homepage sections |
| GET | `/api/storefront/categories` | Category tree and category metadata |
| GET | `/api/storefront/categories/:slug/products` | Category listing with filters/sort/pagination |
| GET | `/api/storefront/occasions` | Occasion discovery |
| GET | `/api/storefront/occasions/:slug/products` | Occasion product listing |
| GET | `/api/storefront/recipients` | Recipient discovery |
| GET | `/api/storefront/search` | Search, suggestions and filters |
| GET | `/api/storefront/products/:slug` | Product details, variants, customization schema |
| POST | `/api/storefront/serviceability/check` | PIN code and product/date delivery eligibility |
| GET | `/api/storefront/delivery/slots` | Available methods and slots for PIN code/date/cart |
| POST | `/api/storefront/cart/validate` | Revalidate price, inventory, customization and delivery eligibility |
| POST | `/api/storefront/checkout/quote` | Server-calculated checkout totals |
| POST | `/api/storefront/checkout/create` | Create pending order/payment session and reserve stock/slot |
| POST | `/api/storefront/payments/webhook` | Verify gateway event and update payment/order |
| GET | `/api/storefront/orders/:orderNumber/track` | Public-safe tracking with verification token/OTP strategy |
| POST | `/api/storefront/customization/upload` | Secure upload for customer personalization |

### 6.2 Customer APIs

- `POST /api/customer/register`
- `POST /api/customer/login`
- `GET /api/customer/me`
- `GET /api/customer/orders`
- `GET /api/customer/orders/:id`
- CRUD `/api/customer/addresses`
- CRUD `/api/customer/wishlist`
- `POST /api/customer/reviews`

Guest checkout must not require account creation. A guest order should be retrievable using a secure, unguessable tracking token and verified contact details; do not expose order information using order number alone.

### 6.3 Admin APIs

| Domain | Example endpoints |
|---|---|
| Dashboard | `GET /api/admin/dashboard/summary` |
| Catalog | CRUD `/api/admin/products`, `/api/admin/categories`, `/api/admin/collections` |
| Variants/options | CRUD `/api/admin/products/:id/variants`, `/options`, `/customization-fields` |
| Inventory | `GET /api/admin/inventory`, `POST /api/admin/inventory/adjust` |
| Serviceability | CRUD `/api/admin/service-areas`, `/delivery-methods`, `/delivery-slots` |
| Orders | `GET /api/admin/orders`, `GET /api/admin/orders/:id` |
| Fulfillment | `POST /api/admin/orders/:id/accept`, `/prepare`, `/ready`, `/dispatch`, `/deliver` |
| Exceptions | `POST /api/admin/orders/:id/hold`, `/cancel`, `/refund-request` |
| Promotions | CRUD `/api/admin/coupons`, `/campaigns`, `/banners` |
| Content | CRUD `/api/admin/homepage-sections`, `/theme` |
| Reports | `GET /api/admin/reports/sales`, `/products`, `/delivery`, `/inventory` |
| Staff | CRUD `/api/admin/staff`, `/roles` |

All admin routes require authentication, permission checks and store scope. Never accept `storeId` from the request body as proof of access; derive/verify it from the authenticated principal and route context.

### 6.4 Background jobs and event handling

Use a queue (e.g. BullMQ + Redis, or a managed queue) for work that should not block HTTP requests:

- Payment reconciliation and webhook retry handling
- Order confirmation and notification dispatch
- Delivery partner status polling/webhooks
- Slot and stock reservation expiry
- Personalization asset processing
- Scheduled campaign activation/deactivation
- Review request notifications
- Daily sales/inventory aggregates

Use an outbox pattern for critical events so a committed order cannot lose its notification/fulfillment event if a worker is temporarily unavailable.

---

## 7. Delivery and serviceability engine

This is a critical capability and should be implemented as a dedicated domain, not a small field on the order.

### 7.1 Serviceability inputs

- Recipient PIN code
- Product/variant and quantity
- Requested delivery date
- Product preparation lead time
- Delivery method
- Current local time and order cutoff
- Service area operating calendar
- Slot capacity and existing reservations
- Product-specific restrictions (perishable, made-to-order, courier-only, local-only)

### 7.2 Delivery method configuration

Support configurable delivery types rather than hardcoding promises:

- Standard scheduled delivery
- Same-day delivery
- Express delivery (e.g. 60/90/120 minutes only if the client can operationally support it)
- Fixed-time delivery
- Midnight delivery

Each method needs eligibility rules, time window, fee, cutoff time, capacity, service areas and applicable product categories. Do not promise an FNP-specific delivery time or nationwide coverage unless the client's actual operations support it.

### 7.3 Slot capacity and race conditions

- Slot availability must be calculated on the server.
- Reserve capacity atomically during checkout using a database transaction and row-level locking or an equivalent safe mechanism.
- Give pending reservations an expiry; release them if payment fails or expires.
- Confirm slot reservation only after verified payment (or the agreed COD confirmation rule).
- Prevent overbooking under concurrent checkouts.

### 7.4 Mixed cart rules

A cart can contain flowers, a cake and a personalized frame with different preparation/delivery constraints. Define a business rule:

1. **Single shipment rule:** only allow combinations that can share one date/slot.
2. **Split shipment rule:** allow separate delivery dates/slots and show separate shipping charges.

For the first release, single shipment per order is simpler. If the business expects mixed-category orders with separate fulfillment, model `Shipment` independently from `Order` from day one.

---

## 8. Cart, checkout, payment and gifting data

### 8.1 Cart line item

Each cart item should retain:

- Product and variant ID
- Quantity
- Selected option values
- Add-ons
- Personalization text/name/photo asset IDs
- Price snapshot for display only (server recalculates before checkout)
- Required preparation lead time
- Delivery constraints

### 8.2 Checkout information

**Sender/customer:** name, email, phone.  
**Recipient:** name, phone, address, PIN code, delivery instructions.  
**Gift details:** gift message, sender display preference (optional), hide-price-on-invoice/packing slip if supported.  
**Delivery:** date, method, slot, special instructions.  
**Payment:** payment method, coupon/gift voucher, billing details where required.

### 8.3 Payment requirements

- Integrate a payment gateway through a provider adapter.
- Verify webhook signatures and amount/order references on the server.
- Never mark an order paid based only on a frontend success redirect.
- Support payment pending, authorized, captured, failed, refunded and partially refunded states as required by the selected gateway.
- Make checkout idempotent to avoid duplicate orders on repeated taps/retries.
- COD, if offered, needs its own confirmation and cancellation rules.

---

## 9. Admin mobile application — revised modules

Retain Expo and Zustand. Reorganize the admin app around daily store operations rather than only executive P&L and website editing.

### 9.1 Dashboard

- Today's orders and revenue
- Orders awaiting acceptance/preparation/dispatch
- Delivery slots nearing capacity
- Same-day orders and cutoff warnings
- Low-stock products and ingredients/materials (if tracked)
- Failed deliveries, payment exceptions and cancellations
- Quick actions: Add product, Create order, View urgent orders

### 9.2 Catalog management

- Categories and subcategories
- Product editor with category-specific templates
- Variant and option management
- Customization fields and upload preview
- Add-ons and combo configuration
- Product images, SEO metadata and merchandising tags
- Publish/unpublish, schedule product visibility

### 9.3 Inventory and preparation

- Stock by product/variant/location
- Reserved vs available stock
- Manual stock adjustment with audit reason
- Preparation lead time and daily production capacity
- Low-stock alerts
- Perishable-product handling and optional substitution settings

### 9.4 Order management

Order tabs/filters:

- New
- Accepted
- Preparing
- Ready to dispatch
- Dispatched
- Out for delivery
- Delivered
- On hold / failed / cancelled

Order detail should show product customization, uploaded photos, gift message, recipient phone/address, selected date/slot, payment state, internal notes and action history.

### 9.5 Delivery management

- PIN code/service-area setup
- Delivery methods and fees
- Date and slot setup
- Slot capacity and blackout dates
- Delivery partner assignment
- Dispatch and delivery status updates
- Proof of delivery upload
- Failed delivery and rescheduling flow

### 9.6 Promotions and content

- Homepage section ordering and visibility
- Campaign banners for occasions/festivals
- Coupons and discount rules
- Bestseller/featured collections
- Occasion and recipient landing page merchandising
- Existing theme editor with the current palette preserved

### 9.7 Reports

- Gross sales, discounts, tax, delivery charges, refunds and net collected
- Product/category sales
- Order volume by PIN code and delivery method
- On-time delivery percentage
- Cancellation and failed delivery rate
- Inventory movement and stock valuation
- COGS and gross profit where reliable cost data exists

Keep gross profit reporting, but distinguish gross profit from net profit. Include gateway fees, delivery costs, packaging, labour and operating expenses before presenting net profit.

---

## 10. Shared package and monorepo changes

Suggested revised structure:

```text
AngelStore/
├── packages/
│   └── shared/
│       └── src/
│           ├── auth/
│           ├── store.ts
│           ├── customer.ts
│           ├── catalog/
│           │   ├── category.ts
│           │   ├── product.ts
│           │   ├── variant.ts
│           │   └── customization.ts
│           ├── discovery/
│           │   ├── occasion.ts
│           │   ├── recipient.ts
│           │   └── collection.ts
│           ├── cart.ts
│           ├── checkout.ts
│           ├── delivery/
│           │   ├── serviceability.ts
│           │   ├── delivery-method.ts
│           │   └── slot.ts
│           ├── order.ts
│           ├── payment.ts
│           ├── fulfillment.ts
│           ├── promotion.ts
│           ├── theme.ts
│           └── validation/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   └── src/
│   │       ├── middleware/
│   │       ├── modules/
│   │       │   ├── auth/
│   │       │   ├── catalog/
│   │       │   ├── discovery/
│   │       │   ├── serviceability/
│   │       │   ├── cart/
│   │       │   ├── checkout/
│   │       │   ├── orders/
│   │       │   ├── payments/
│   │       │   ├── fulfillment/
│   │       │   ├── promotions/
│   │       │   ├── content/
│   │       │   ├── notifications/
│   │       │   └── analytics/
│   │       ├── jobs/
│   │       └── integrations/
│   ├── web/
│   │   └── src/
│   │       ├── app/
│   │       │   ├── category/[slug]/
│   │       │   ├── occasion/[slug]/
│   │       │   ├── recipient/[slug]/
│   │       │   ├── product/[slug]/
│   │       │   ├── search/
│   │       │   ├── cart/
│   │       │   ├── checkout/
│   │       │   ├── account/
│   │       │   └── track/[orderNumber]/
│   │       ├── components/
│   │       ├── features/
│   │       └── lib/
│   └── mobile/
│       └── src/
│           ├── screens/
│           │   ├── dashboard/
│           │   ├── catalog/
│           │   ├── inventory/
│           │   ├── orders/
│           │   ├── fulfillment/
│           │   ├── delivery/
│           │   ├── promotions/
│           │   ├── reports/
│           │   └── settings/
│           ├── components/
│           ├── api/
│           ├── store/
│           └── theme/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── ARCHITECTURE.md
```

This is a logical module structure; it does not require splitting the API into microservices. A modular monolith is the recommended starting point for the current scale and team.

---

## 11. Visual design system — preserve existing AngelStore identity

Do not copy FNP's logo, exact layout, typography or branded visual assets. Adopt the proven gifting-commerce information architecture while retaining AngelStore's own visual identity.

### 11.1 Existing palette

| Token | Value | Usage |
|---|---|---|
| `--primary` | `#111413` | Header, primary text, dark surfaces |
| `--accent` | `#C5A059` | Primary CTA, highlights, selected states |
| `--accent-light` | `#DFC08A` | Secondary highlights and subtle accents |
| `--bg` | `#FAF8F5` | Main page background |
| `--text` | `#111413` | Body and heading text |

### 11.2 Design guidance

- Keep the existing premium typography and warm ivory backgrounds.
- Use a more commerce-dense layout than the old atelier landing page: category shortcuts, product grids, filters and delivery context must be easy to reach.
- Use large, high-quality product photography; consistent card aspect ratios; clear prices and delivery promises.
- Use Champagne Gold for primary actions and key highlights, not every border or icon.
- Use restrained category-specific imagery and labels rather than introducing unrelated bright colours.
- Ensure mobile-first responsive behavior and accessible contrast/focus states.

---

## 12. Security, privacy and reliability

- Use secure password hashing (Argon2id or appropriately configured bcrypt), short-lived access tokens and refresh-token rotation/revocation strategy.
- Apply RBAC permissions for catalog, order, fulfillment, finance and content operations.
- Rate-limit login, OTP, PIN-code lookup, coupon validation and public tracking endpoints.
- Validate file type, size and image dimensions; scan uploads where feasible; use signed upload URLs and private storage for customer personalization assets.
- Do not expose recipient phone/address or uploaded personal photos through public product/order URLs.
- Protect payment webhooks with signature verification and idempotency.
- Maintain audit logs for price changes, refunds, stock adjustments, order-state changes and admin access.
- Use database transactions for checkout, payment confirmation, inventory and slot reservation.
- Back up PostgreSQL and test restoration.
- Use structured logs, error monitoring, health checks and alerting for payment/delivery failures.
- Avoid sending 50 MB Base64 images through JSON requests in production; use multipart or direct-to-object-storage uploads.

---

## 13. SEO, performance and customer experience

- Use SSR/Server Components for indexable category, occasion, recipient and product pages.
- Generate metadata, canonical URLs, XML sitemap, robots rules and product structured data.
- Use optimized responsive images through an image CDN.
- Cache category/navigation/content data with explicit invalidation on admin publish; do not force every page to be uncached if not required.
- Keep cart, checkout, account and tracking pages private/non-indexable as appropriate.
- Add search autocomplete and typo-tolerant search when catalog size justifies it.
- Track conversion funnel events: search, category view, product view, PIN check, customization completion, add to cart, checkout start, payment success and order delivery.
- Make error states actionable: unavailable PIN, no slot, expired slot, price changed, out of stock, payment pending and failed delivery.

---

## 14. Testing and acceptance criteria

### 14.1 Critical test scenarios

1. Customer can browse all six categories and category subcategories.
2. Customer can discover products by occasion and recipient.
3. PIN code validation correctly returns serviceability.
4. Product availability changes based on PIN code and requested date.
5. Cake options (weight/flavour/eggless/message) are validated and priced correctly.
6. Personalized product photo/text uploads are securely associated with the correct cart line.
7. Mixed cart rules are enforced when products have different preparation lead times.
8. Delivery slots cannot be overbooked under concurrent checkout.
9. Expired/failed payment releases stock and slot reservations.
10. Verified payment webhook creates exactly one confirmed order.
11. Admin can accept, prepare, pack, dispatch and mark an order delivered.
12. Customer tracking displays the correct status history without leaking personal information.
13. Coupon limits, expiry, minimum order and product/category restrictions are enforced server-side.
14. Cancellation/refund rules work for each order state.
15. Admin role permissions prevent unauthorized price, refund and delivery changes.
16. Homepage content changes publish correctly while retaining the existing theme palette.

### 14.2 E2E journey

```mermaid
sequenceDiagram
  actor Customer
  participant Web as Next.js
  participant API as Express API
  participant DB as PostgreSQL
  participant Pay as Payment Gateway
  actor Admin as Admin App

  Customer->>Web: Select recipient PIN code
  Web->>API: Check serviceability
  API->>DB: Read service area and delivery rules
  API-->>Web: Eligible products, dates and methods
  Customer->>Web: Select and customize product
  Web->>API: Validate product configuration
  Customer->>Web: Select date and delivery slot
  Web->>API: Checkout quote and reserve slot/stock
  API->>DB: Transaction: create pending order and reservations
  API->>Pay: Create payment session
  Pay-->>API: Signed payment webhook
  API->>DB: Verify payment and confirm order
  API-->>Web: Order confirmation
  Admin->>API: Fetch new orders
  API-->>Admin: Order and customization details
  Admin->>API: Accept, prepare and dispatch
  API->>DB: Append fulfillment events
  API-->>Web: Tracking timeline updated
  Customer->>Web: Track order
```

---

## 15. Recommended implementation phases

### Phase 1 — Commerce foundation

- Normalize categories/products/variants/options.
- Build category, occasion and recipient navigation.
- Build listing/search and category-aware product detail pages.
- Preserve current theme and responsive storefront shell.
- Implement cart with configured product options.

**Exit criteria:** Customer can discover and configure products from all six categories and add them to cart.

### Phase 2 — Location and delivery

- PIN code/service-area management.
- Product/date serviceability rules.
- Delivery methods, calendars, slot capacity and fees.
- Checkout with sender/recipient details and gift message.

**Exit criteria:** Customer can only select valid delivery choices for their cart and recipient location.

### Phase 3 — Payment and fulfillment

- Payment gateway integration and webhook verification.
- Order lifecycle and admin order queue.
- Preparation, packing, dispatch and delivery updates.
- Customer tracking and notifications.

**Exit criteria:** A paid order can be processed end-to-end and tracked securely.

### Phase 4 — Merchandising and growth

- Homepage section builder updates.
- Coupons, campaigns, collections, wishlist and reviews.
- Search improvements, recommendations and analytics.
- Delivery partner integration and operational reports.

**Exit criteria:** Admin can manage merchandising and measure the complete purchase/delivery funnel.

---

## 16. Decisions required from the client before final implementation

These are business rules, not assumptions the engineering team should silently hardcode:

1. **Delivery geography:** Which PIN codes/cities are served initially? Is delivery local, statewide, nationwide or international?
2. **Fulfillment model:** Own delivery fleet, local partner, courier, store pickup or a combination?
3. **Delivery promises:** Which products support same-day, express, fixed-time and midnight delivery? What are actual cutoffs and fees?
4. **Inventory model:** Ready stock, made-to-order, fresh preparation, supplier fulfillment or mixed?
5. **Mixed cart:** Can flowers and cakes in one order be delivered in separate shipments/slots, or must they share one delivery plan?
6. **Personalization:** Which products accept photo/name/text customization? What are file limits, production lead times and proof-approval requirements?
7. **Cakes:** Available weights, flavours, egg/eggless choices, message limits, photo cakes and preparation rules.
8. **Payments:** Gateway, UPI/cards/net banking/wallets, COD, gift vouchers and refund policy.
9. **Jewellery:** Product material, size options, certificates, warranty and return/exchange rules.
10. **Admin users:** Is there one owner or separate catalog, order, fulfillment and support staff?
11. **Customer accounts:** Is guest checkout mandatory? Are OTP login and saved recipient/address books required?
12. **Single store or marketplace:** Confirm whether all products are sold/fulfilled by the client or external sellers will manage their own catalogs and orders.

---

## 17. Final architecture recommendation

Keep the existing monorepo and stack. Replace the luxury-only catalog assumptions with a configurable gifting catalog, and introduce dedicated serviceability, delivery-slot, customization, checkout, payment and fulfillment domains.

The most important implementation priority is **not** adding more homepage sections. It is building the correct end-to-end business transaction:

**Product discovery → PIN code validation → product customization → delivery slot selection → gift checkout → verified payment → fulfillment → delivery tracking.**

Build this as a modular monolith first. It will be easier to develop, test and operate than premature microservices, while leaving clear boundaries for future scaling.

## Reference research

The functional recommendations were informed by the publicly visible FNP storefront and its published shopping/delivery information, including category/occasion discovery, PIN-code-based availability, personalization, gift messages and delivery options. FNP's exact service availability varies by product and location; AngelStore must configure promises according to its own operational capability.

- FNP homepage: https://www.fnp.com/
- FNP gifts landing page: https://www.fnp.com/gifts-lp
- FNP same-day delivery landing page: https://www.fnp.com/same-day-delivery-gifts-lp
