import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- SEEDING ANGELSTORE FNP-STYLE GIFTING PLATFORM ---');

  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const customerPasswordHash = await bcrypt.hash('Customer123!', 10);

  // 1. Admin User
  const admin = await prisma.user.upsert({
    where: { email: 'admin@angelstore.com' },
    update: { role: 'ADMIN' },
    create: {
      email: 'admin@angelstore.com',
      passwordHash: adminPasswordHash,
      name: 'AngelStore Admin',
      role: 'ADMIN',
    },
  });

  // 2. Demo Customers
  const customer1 = await prisma.user.upsert({
    where: { email: 'sarah@gmail.com' },
    update: {},
    create: {
      email: 'sarah@gmail.com',
      passwordHash: customerPasswordHash,
      name: 'Sarah Jenkins',
      role: 'CUSTOMER',
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: 'david@gmail.com' },
    update: {},
    create: {
      email: 'david@gmail.com',
      passwordHash: customerPasswordHash,
      name: 'David Miller',
      role: 'CUSTOMER',
    },
  });

  // 3. Store Entity
  const store = await prisma.store.upsert({
    where: { slug: 'angelstore' },
    update: {
      name: 'AngelStore',
      ownerId: admin.id,
      description: 'India’s Premier Occasion Gifting & Luxury Confections Destination.',
      currency: 'INR',
    },
    create: {
      id: 'angelstore-official',
      ownerId: admin.id,
      name: 'AngelStore',
      slug: 'angelstore',
      description: 'India’s Premier Occasion Gifting & Luxury Confections Destination.',
      currency: 'INR',
    },
  });

  // 4. Theme Configuration
  await prisma.themeConfig.upsert({
    where: { storeId: store.id },
    update: {
      themeId: 'minimal',
      primaryColor: '#111413',
      accentColor: '#C5A059',
      backgroundColor: '#FAF8F5',
      textColor: '#111413',
      fontFamily: 'Playfair Display',
      bannerTitle: 'ANGEL STORE',
      bannerSubtitle: 'Artisanal Flowers, Handcrafted Cakes & Bespoke Luxury Gifts',
      bannerImageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1600&q=85',
    },
    create: {
      storeId: store.id,
      themeId: 'minimal',
      primaryColor: '#111413',
      accentColor: '#C5A059',
      backgroundColor: '#FAF8F5',
      textColor: '#111413',
      fontFamily: 'Playfair Display',
      bannerTitle: 'ANGEL STORE',
      bannerSubtitle: 'Artisanal Flowers, Handcrafted Cakes & Bespoke Luxury Gifts',
      bannerImageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1600&q=85',
      blocks: JSON.stringify([
        { id: 'b-hero', type: 'HERO', enabled: true },
        { id: 'b-categories', type: 'CATEGORIES', enabled: true },
        { id: 'b-occasions', type: 'OCCASIONS', enabled: true },
        { id: 'b-bestsellers', type: 'BESTSELLERS', enabled: true },
        { id: 'b-sameday', type: 'SAMEDAY', enabled: true },
        { id: 'b-personalized', type: 'PERSONALIZED', enabled: true },
        { id: 'b-reviews', type: 'REVIEWS', enabled: true },
        { id: 'b-newsletter', type: 'NEWSLETTER', enabled: true },
      ]),
    },
  });

  // 5. Seed Delivery Methods & Delivery Slots
  console.log('Seeding Delivery Methods & Slots...');
  const deliveryMethodsData = [
    {
      code: 'STANDARD',
      name: 'Standard Scheduled Delivery',
      description: 'Complimentary delivery within selected 4-hour time windows.',
      basePrice: 0,
      sortOrder: 1,
      slots: [
        { startTime: '09:00', endTime: '13:00', slotLabel: '09:00 AM - 01:00 PM (Morning)', priceDelta: 0, capacity: 50 },
        { startTime: '13:00', endTime: '17:00', slotLabel: '01:00 PM - 05:00 PM (Afternoon)', priceDelta: 0, capacity: 50 },
        { startTime: '17:00', endTime: '21:00', slotLabel: '05:00 PM - 09:00 PM (Evening)', priceDelta: 0, capacity: 50 },
      ],
    },
    {
      code: 'SAME_DAY',
      name: 'Same Day Express Delivery',
      description: 'Fast fulfillment delivered directly today.',
      basePrice: 99,
      sortOrder: 2,
      slots: [
        { startTime: '13:00', endTime: '17:00', slotLabel: 'Today Afternoon: 01:00 PM - 05:00 PM', priceDelta: 0, capacity: 30 },
        { startTime: '17:00', endTime: '21:00', slotLabel: 'Today Evening: 05:00 PM - 09:00 PM', priceDelta: 0, capacity: 30 },
      ],
    },
    {
      code: 'FIXED_TIME',
      name: 'Fixed Time Delivery',
      description: 'Delivered within a precise 60-minute window for special moments.',
      basePrice: 150,
      sortOrder: 3,
      slots: [
        { startTime: '10:00', endTime: '11:00', slotLabel: '10:00 AM - 11:00 AM', priceDelta: 0, capacity: 15 },
        { startTime: '14:00', endTime: '15:00', slotLabel: '02:00 PM - 03:00 PM', priceDelta: 0, capacity: 15 },
        { startTime: '18:00', endTime: '19:00', slotLabel: '06:00 PM - 07:00 PM', priceDelta: 0, capacity: 15 },
        { startTime: '20:00', endTime: '21:00', slotLabel: '08:00 PM - 09:00 PM', priceDelta: 0, capacity: 15 },
      ],
    },
    {
      code: 'MIDNIGHT',
      name: 'Midnight Surprise Delivery',
      description: 'Delivered right between 11:00 PM - 11:59 PM to surprise your loved ones.',
      basePrice: 249,
      sortOrder: 4,
      slots: [
        { startTime: '23:00', endTime: '23:59', slotLabel: '11:00 PM - 11:59 PM (Midnight Surprise)', priceDelta: 0, capacity: 25 },
      ],
    },
    {
      code: 'EXPRESS',
      name: '60-Minute Rush Delivery',
      description: 'Ultra-fast delivery for urgent gifting moments.',
      basePrice: 199,
      sortOrder: 5,
      slots: [
        { startTime: '10:00', endTime: '12:00', slotLabel: 'Express Slot A (Immediate Dispatch)', priceDelta: 0, capacity: 20 },
        { startTime: '15:00', endTime: '17:00', slotLabel: 'Express Slot B (Evening Rush)', priceDelta: 0, capacity: 20 },
      ],
    },
  ];

  for (const methodData of deliveryMethodsData) {
    const method = await prisma.deliveryMethod.upsert({
      where: {
        storeId_code: {
          storeId: store.id,
          code: methodData.code,
        },
      },
      update: {
        name: methodData.name,
        description: methodData.description,
        basePrice: methodData.basePrice,
        sortOrder: methodData.sortOrder,
      },
      create: {
        storeId: store.id,
        code: methodData.code,
        name: methodData.name,
        description: methodData.description,
        basePrice: methodData.basePrice,
        sortOrder: methodData.sortOrder,
      },
    });

    for (const slotData of methodData.slots) {
      const existingSlot = await prisma.deliverySlot.findFirst({
        where: {
          deliveryMethodId: method.id,
          slotLabel: slotData.slotLabel,
        },
      });

      if (!existingSlot) {
        await prisma.deliverySlot.create({
          data: {
            deliveryMethodId: method.id,
            startTime: slotData.startTime,
            endTime: slotData.endTime,
            slotLabel: slotData.slotLabel,
            priceDelta: slotData.priceDelta,
            capacity: slotData.capacity,
          },
        });
      }
    }
  }

  // 6. Seed Service Areas (PIN Codes)
  console.log('Seeding Serviceable PIN Codes...');
  const serviceAreasData = [
    { pincode: '110001', city: 'New Delhi (Connaught Place)', state: 'Delhi', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '110020', city: 'South Delhi (Okhla / Greater Kailash)', state: 'Delhi', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '110092', city: 'East Delhi (Laxmi Nagar / Anand Vihar)', state: 'Delhi', sameDayCutoffHour: 18, midnightCutoffHour: 20 },
    { pincode: '122001', city: 'Gurugram (DLF CyberCity)', state: 'Haryana', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '201301', city: 'Noida (Sector 18 / Expressway)', state: 'Uttar Pradesh', sameDayCutoffHour: 18, midnightCutoffHour: 20 },
    { pincode: '400001', city: 'South Mumbai (Fort / Marine Lines)', state: 'Maharashtra', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '400050', city: 'Bandra West (Mumbai)', state: 'Maharashtra', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '400076', city: 'Powai (Mumbai)', state: 'Maharashtra', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '560001', city: 'Bengaluru (MG Road / Central)', state: 'Karnataka', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '560034', city: 'Bengaluru (Koramangala)', state: 'Karnataka', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '560038', city: 'Bengaluru (Indiranagar)', state: 'Karnataka', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '560066', city: 'Bengaluru (Whitefield)', state: 'Karnataka', sameDayCutoffHour: 18, midnightCutoffHour: 20 },
    { pincode: '500001', city: 'Hyderabad (Abids / Central)', state: 'Telangana', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '500081', city: 'Hyderabad (HITEC City / Madhapur)', state: 'Telangana', sameDayCutoffHour: 19, midnightCutoffHour: 21 },
    { pincode: '411001', city: 'Pune (Camp / Station)', state: 'Maharashtra', sameDayCutoffHour: 18, midnightCutoffHour: 20 },
    { pincode: '411014', city: 'Pune (Viman Nagar / Kalyani Nagar)', state: 'Maharashtra', sameDayCutoffHour: 18, midnightCutoffHour: 20 },
    { pincode: '700001', city: 'Kolkata (BBD Bagh / Central)', state: 'West Bengal', sameDayCutoffHour: 18, midnightCutoffHour: 20 },
    { pincode: '600001', city: 'Chennai (George Town)', state: 'Tamil Nadu', sameDayCutoffHour: 18, midnightCutoffHour: 20 },
  ];

  for (const sa of serviceAreasData) {
    await prisma.serviceArea.upsert({
      where: {
        storeId_pincode: {
          storeId: store.id,
          pincode: sa.pincode,
        },
      },
      update: {
        city: sa.city,
        state: sa.state,
        sameDayCutoffHour: sa.sameDayCutoffHour,
        midnightCutoffHour: sa.midnightCutoffHour,
      },
      create: {
        storeId: store.id,
        pincode: sa.pincode,
        city: sa.city,
        state: sa.state,
        country: 'India',
        isActive: true,
        sameDayCutoffHour: sa.sameDayCutoffHour,
        midnightCutoffHour: sa.midnightCutoffHour,
        expressAvailable: true,
      },
    });
  }

  // 7. Seed Occasions
  console.log('Seeding Occasions...');
  const occasionsData = [
    {
      name: 'Birthday',
      slug: 'birthday',
      description: 'Make their special birthday unforgettable with artisanal flowers, handcrafted cakes and curated surprises.',
      imageUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=600&q=80',
      sortOrder: 1,
    },
    {
      name: 'Anniversary',
      slug: 'anniversary',
      description: 'Celebrate lasting love with passionate red roses, designer truffle cakes and bespoke fine jewelry.',
      imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=600&q=80',
      sortOrder: 2,
    },
    {
      name: 'Love & Romance',
      slug: 'love-and-romance',
      description: 'Heartwarming tokens of affection, velvet rose bouquets and sweet personalized confections.',
      imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
      sortOrder: 3,
    },
    {
      name: 'Wedding',
      slug: 'wedding',
      description: 'Royal sovereign hampers, hallmarked precious keepsakes and elegant congratulations suites.',
      imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
      sortOrder: 4,
    },
    {
      name: 'Congratulations',
      slug: 'congratulations',
      description: 'Salute milestone achievements, promotions and new beginnings in grandeur.',
      imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
      sortOrder: 5,
    },
    {
      name: 'Festive & Celebration',
      slug: 'festive',
      description: 'Auspicious festival hampers, brass filigree diyas, gourmet sweets and festive celebration confections.',
      imageUrl: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=600&q=80',
      sortOrder: 6,
    },
  ];

  const occasionMap: Record<string, any> = {};
  for (const occ of occasionsData) {
    const o = await prisma.occasion.upsert({
      where: {
        storeId_slug: {
          storeId: store.id,
          slug: occ.slug,
        },
      },
      update: {
        name: occ.name,
        description: occ.description,
        imageUrl: occ.imageUrl,
        sortOrder: occ.sortOrder,
      },
      create: {
        storeId: store.id,
        name: occ.name,
        slug: occ.slug,
        description: occ.description,
        imageUrl: occ.imageUrl,
        sortOrder: occ.sortOrder,
      },
    });
    occasionMap[occ.slug] = o;
  }

  // 8. Seed Recipients
  console.log('Seeding Recipients...');
  const recipientsData = [
    {
      name: 'For Her',
      slug: 'for-her',
      description: 'Exquisite blooms, luxury jewellery and personalized keepsakes chosen for her delight.',
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      sortOrder: 1,
    },
    {
      name: 'For Him',
      slug: 'for-him',
      description: 'Refined gentleman hampers, artisanal chocolates and custom barware accessories.',
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
      sortOrder: 2,
    },
    {
      name: 'For Parents',
      slug: 'for-parents',
      description: 'Wholesome gourmet hampers, auspicious decor and thoughtful anniversary blessings.',
      imageUrl: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=600&q=80',
      sortOrder: 3,
    },
    {
      name: 'For Friends',
      slug: 'for-friends',
      description: 'Fun photo mugs, delicious snack hampers and vibrant mixed flower arrangements.',
      imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
      sortOrder: 4,
    },
  ];

  const recipientMap: Record<string, any> = {};
  for (const rec of recipientsData) {
    const r = await prisma.recipient.upsert({
      where: {
        storeId_slug: {
          storeId: store.id,
          slug: rec.slug,
        },
      },
      update: {
        name: rec.name,
        description: rec.description,
        imageUrl: rec.imageUrl,
        sortOrder: rec.sortOrder,
      },
      create: {
        storeId: store.id,
        name: rec.name,
        slug: rec.slug,
        description: rec.description,
        imageUrl: rec.imageUrl,
        sortOrder: rec.sortOrder,
      },
    });
    recipientMap[rec.slug] = r;
  }

  // 9. Seed 6 Primary Categories and Subcategories
  console.log('Seeding Categories & Subcategories...');
  const categoriesStructure = [
    {
      name: 'Flowers',
      slug: 'flowers',
      description: 'Fresh farm-sourced Ecuadorian and Kashmiri blossoms, handcrafted into bespoke luxury bouquets.',
      imageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=800&q=80',
      subcategories: [
        { name: 'Roses', slug: 'roses', description: 'Long-stem Ecuadorian and Dutch roses.' },
        { name: 'Bouquets', slug: 'bouquets', description: 'Hand-tied artisan bouquets wrapped in luxury paper.' },
        { name: 'Flower Boxes', slug: 'flower-boxes', description: 'Arrangements in signature round and velvet hatboxes.' },
        { name: 'Orchids', slug: 'orchids', description: 'Exotic purple, white and blue Dendrobium orchids.' },
        { name: 'Mixed Flowers', slug: 'mixed-flowers', description: 'Harmonious blends of lilies, carnations and blooms.' },
      ],
    },
    {
      name: 'Cakes',
      slug: 'cakes',
      description: 'Freshly baked artisanal gourmet confections, handcrafted daily using 100% Belgian chocolate and French butter.',
      imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80',
      subcategories: [
        { name: 'Birthday Cakes', slug: 'birthday-cakes', description: 'Decadent celebratory centerpiece cakes.' },
        { name: 'Photo Cakes', slug: 'photo-cakes', description: 'Edible high-resolution custom photo printed cakes.' },
        { name: 'Chocolate Cakes', slug: 'chocolate-cakes', description: 'Triple chocolate, Belgian truffle and fudge cakes.' },
        { name: 'Designer Cakes', slug: 'designer-cakes', description: 'Sculpted fondant, tier cakes and metallic gold leaf finishes.' },
        { name: 'Eggless Cakes', slug: 'eggless-cakes', description: '100% pure vegetarian gourmet cakes without compromise.' },
      ],
    },
    {
      name: 'Personalized Gifts',
      slug: 'personalized-gifts',
      description: 'Bespoke customized keepsakes engraved or printed with names, memorable photos and personal tributes.',
      imageUrl: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=800&q=80',
      subcategories: [
        { name: 'Photo Frames', slug: 'photo-frames', description: 'Custom engraved wooden, metallic and acrylic photo frames.' },
        { name: 'Personalized Mugs', slug: 'personalized-mugs', description: 'Ceramic matte and magic thermal reveal mugs.' },
        { name: 'Cushions', slug: 'cushions', description: 'Plush velvet and satin personalized photo pillows.' },
        { name: 'Name Gifts', slug: 'name-gifts', description: 'Engraved metal pens, wallets, brass keychains.' },
        { name: 'Photo Gifts', slug: 'photo-gifts', description: 'Custom acrylic lamps, LED crystals and canvas prints.' },
      ],
    },
    {
      name: 'Gift Hampers',
      slug: 'gift-hampers',
      description: 'Curated royal trunks, artisanal gourmet selections and luxury keepsake gift boxes.',
      imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80',
      subcategories: [
        { name: 'Birthday Hampers', slug: 'birthday-hampers', description: 'Joyous gift sets packed with sweets, candles and treats.' },
        { name: 'Chocolate Hampers', slug: 'chocolate-hampers', description: 'Pralines, truffles, artisanal cookies and hot chocolate.' },
        { name: 'Luxury Hampers', slug: 'luxury-hampers', description: 'Emerald trunks, single-origin coffee and brass accents.' },
        { name: 'Festive Hampers', slug: 'festive-hampers', description: 'Royal brass diyas, dry fruits, saffron and festive treats.' },
      ],
    },
    {
      name: 'Chocolates',
      slug: 'chocolates',
      description: 'Master confectioner pralines, single-origin dark truffles and imported celebration boxes.',
      imageUrl: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&w=800&q=80',
      subcategories: [
        { name: 'Chocolate Boxes', slug: 'chocolate-boxes', description: 'Satin-ribboned luxury boxes of handcrafted bonbons.' },
        { name: 'Premium Chocolates', slug: 'premium-chocolates', description: '85% Single-origin Ecuador dark bars and hazelnut bark.' },
        { name: 'Assorted Chocolates', slug: 'assorted-chocolates', description: 'Assortment of caramel, pistachios and fruit truffles.' },
      ],
    },
    {
      name: 'Jewellery',
      slug: 'jewellery',
      description: 'Hallmarked 925 sterling silver, 18K gold vermeil and sparkling moissanite heirloom jewellery.',
      imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80',
      subcategories: [
        { name: 'Earrings', slug: 'earrings', description: 'Diamond solitaire studs, chandelier drops and hoops.' },
        { name: 'Necklaces', slug: 'necklaces', description: 'Delicate solitaire pendants, pearl chokers and chains.' },
        { name: 'Bracelets', slug: 'bracelets', description: 'Tennis bracelets, adjustable cuffs and gold bangles.' },
        { name: 'Personalized Jewellery', slug: 'personalized-jewellery', description: 'Custom engraved nameplates, birthstone charms.' },
      ],
    },
  ];

  const categoryMap: Record<string, any> = {};
  const subcategoryMap: Record<string, any> = {};

  let catSort = 1;
  for (const catData of categoriesStructure) {
    const parentCat = await prisma.category.upsert({
      where: {
        storeId_slug: {
          storeId: store.id,
          slug: catData.slug,
        },
      },
      update: {
        name: catData.name,
        description: catData.description,
        imageUrl: catData.imageUrl,
        sortOrder: catSort++,
      },
      create: {
        storeId: store.id,
        name: catData.name,
        slug: catData.slug,
        description: catData.description,
        imageUrl: catData.imageUrl,
        sortOrder: catSort++,
      },
    });
    categoryMap[catData.slug] = parentCat;

    let subSort = 1;
    for (const sub of catData.subcategories) {
      const subCat = await prisma.category.upsert({
        where: {
          storeId_slug: {
            storeId: store.id,
            slug: sub.slug,
          },
        },
        update: {
          name: sub.name,
          description: sub.description,
          parentId: parentCat.id,
          sortOrder: subSort++,
        },
        create: {
          storeId: store.id,
          name: sub.name,
          slug: sub.slug,
          description: sub.description,
          parentId: parentCat.id,
          sortOrder: subSort++,
        },
      });
      subcategoryMap[sub.slug] = subCat;
    }
  }

  // 10. Seed Add-on Products
  console.log('Seeding Add-ons...');
  const addonsData = [
    {
      name: 'Cute 6-Inch Celebration Plush Teddy Bear',
      description: 'Soft cuddly teddy bear with a gold satin bow.',
      price: 399.0,
      imageUrl: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=400&q=80',
      category: 'Teddy',
    },
    {
      name: 'Luxury Sparkling Birthday Candle Set',
      description: 'Premium golden spiral candle set with sparkler.',
      price: 149.0,
      imageUrl: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=400&q=80',
      category: 'Candle',
    },
    {
      name: 'Minimalist Fluted Glass Flower Vase',
      description: 'Elegant amber-tinted fluted glass vase for floral arrangements.',
      price: 599.0,
      imageUrl: 'https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&w=400&q=80',
      category: 'Vase',
    },
    {
      name: 'Belgian Heart Pralines Petite Box (6 Pcs)',
      description: 'Assorted creamy hazelnut and dark chocolate hearts.',
      price: 499.0,
      imageUrl: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&w=400&q=80',
      category: 'Chocolates',
    },
    {
      name: 'Letterpress Gold Foil Message Greeting Card',
      description: 'Thick 350 GSM cotton paper card with your handwritten message.',
      price: 129.0,
      imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80',
      category: 'Card',
    },
  ];

  for (const addon of addonsData) {
    const existing = await prisma.productAddon.findFirst({
      where: { storeId: store.id, name: addon.name },
    });
    if (!existing) {
      await prisma.productAddon.create({
        data: {
          storeId: store.id,
          name: addon.name,
          description: addon.description,
          price: addon.price,
          imageUrl: addon.imageUrl,
          category: addon.category,
        },
      });
    }
  }

  // 11. Seed Coupons
  console.log('Seeding Promotional Coupons...');
  const couponsData = [
    { code: 'ANGELGIFT10', discountType: 'PERCENTAGE', discountValue: 10, minOrderValue: 999, maxDiscount: 300 },
    { code: 'CELEBRATE20', discountType: 'PERCENTAGE', discountValue: 20, minOrderValue: 1999, maxDiscount: 600 },
    { code: 'FIRSTGIFT', discountType: 'FIXED', discountValue: 150, minOrderValue: 799, maxDiscount: null },
  ];

  for (const c of couponsData) {
    await prisma.coupon.upsert({
      where: { storeId_code: { storeId: store.id, code: c.code } },
      update: {
        discountType: c.discountType,
        discountValue: c.discountValue,
        minOrderValue: c.minOrderValue,
        maxDiscount: c.maxDiscount,
      },
      create: {
        storeId: store.id,
        code: c.code,
        discountType: c.discountType,
        discountValue: c.discountValue,
        minOrderValue: c.minOrderValue,
        maxDiscount: c.maxDiscount,
        isActive: true,
      },
    });
  }

  // 12. Seed Products across all 6 Categories with Options, Customization Fields, Occasions and Recipients
  console.log('Seeding Full Catalog of Products...');
  const productsToSeed = [
    // === 1. FLOWERS ===
    {
      title: 'Opulent Scarlet 24-Rose Velvet Bouquet',
      slug: 'opulent-scarlet-24-rose-velvet-bouquet',
      categorySlug: 'flowers',
      subcategorySlug: 'roses',
      description: 'Two dozen velvety long-stem Scarlet Dutch Roses wrapped in signature matte obsidian paper with gold-stamped grosgrain silk ribbon.',
      price: 1899.0,
      compareAtPrice: 2299.0,
      badge: 'BESTSELLER',
      images: [
        'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 1,
      isPersonalizable: true,
      isPerishable: true,
      allowSameDay: true,
      allowMidnight: true,
      occasions: ['birthday', 'anniversary', 'love-and-romance'],
      recipients: ['for-her', 'for-parents'],
      options: [
        {
          name: 'Bouquet Size',
          values: [
            { value: 'Standard (12 Stems)', priceDelta: -500, isDefault: false },
            { value: 'Deluxe (24 Stems)', priceDelta: 0, isDefault: true },
            { value: 'Grand Sovereign (50 Stems)', priceDelta: 1600, isDefault: false },
          ],
        },
        {
          name: 'Flower Colour',
          values: [
            { value: 'Velvet Scarlet Red', priceDelta: 0, isDefault: true },
            { value: 'Ivory Cream White', priceDelta: 0, isDefault: false },
            { value: 'Blush Powder Pink', priceDelta: 0, isDefault: false },
          ],
        },
      ],
      customizationFields: [
        {
          fieldType: 'TEXT',
          label: 'Card Message',
          placeholder: 'Write your heartfelt message for the recipient (up to 120 chars)...',
          required: false,
          maxLength: 120,
        },
      ],
    },
    {
      title: 'Imperial White Lily & Dendrobium Orchid Box',
      slug: 'imperial-white-lily-dendrobium-orchid-box',
      categorySlug: 'flowers',
      subcategorySlug: 'flower-boxes',
      description: 'Fresh Asiatic white lilies, purple Dendrobium orchids and baby’s breath arranged in a luxury round hatbox with gold embossing.',
      price: 2499.0,
      compareAtPrice: 2899.0,
      badge: 'SAME DAY DELIVERY',
      images: [
        'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 2,
      isPersonalizable: false,
      isPerishable: true,
      allowSameDay: true,
      allowMidnight: true,
      occasions: ['congratulations', 'wedding', 'anniversary'],
      recipients: ['for-her', 'for-parents', 'for-friends'],
      options: [
        {
          name: 'Box Color',
          values: [
            { value: 'Obsidian Noir Box', priceDelta: 0, isDefault: true },
            { value: 'Ivory White Box', priceDelta: 0, isDefault: false },
          ],
        },
      ],
    },

    // === 2. CAKES ===
    {
      title: 'Belgian Dark Chocolate Truffle Cake',
      slug: 'belgian-dark-chocolate-truffle-cake',
      categorySlug: 'cakes',
      subcategorySlug: 'chocolate-cakes',
      description: 'Silky smooth ganache crafted from 70% Callebaut Belgian dark chocolate layered between light cocoa sponge and finished with chocolate curls.',
      price: 899.0,
      compareAtPrice: 1199.0,
      badge: 'BESTSELLER',
      images: [
        'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 2,
      isPersonalizable: true,
      isPerishable: true,
      allowSameDay: true,
      allowMidnight: true,
      occasions: ['birthday', 'anniversary', 'congratulations'],
      recipients: ['for-her', 'for-him', 'for-friends', 'for-kids'],
      options: [
        {
          name: 'Weight',
          values: [
            { value: '0.5 Kg (Serves 4-6)', priceDelta: 0, isDefault: true },
            { value: '1.0 Kg (Serves 8-10)', priceDelta: 600, isDefault: false },
            { value: '2.0 Kg (Serves 16-20)', priceDelta: 1600, isDefault: false },
          ],
        },
        {
          name: 'Dietary Preference',
          values: [
            { value: 'Eggless (Vegetarian)', priceDelta: 50, isDefault: true },
            { value: 'With Egg', priceDelta: 0, isDefault: false },
          ],
        },
      ],
      customizationFields: [
        {
          fieldType: 'TEXT',
          label: 'Message on Cake',
          placeholder: 'e.g. Happy 30th Birthday Priya! (Max 25 chars)',
          required: false,
          maxLength: 25,
        },
      ],
    },
    {
      title: 'Bespoke Custom Photo Cake (Fresh Vanilla Berry)',
      slug: 'bespoke-custom-photo-cake-vanilla-berry',
      categorySlug: 'cakes',
      subcategorySlug: 'photo-cakes',
      description: 'Your cherished photo printed on edible sugar sheet atop a fresh Madagascar vanilla sponge layered with strawberry compote and whipped cream.',
      price: 1199.0,
      compareAtPrice: 1499.0,
      badge: 'PERSONALIZABLE',
      images: [
        'https://images.unsplash.com/photo-1588195538326-c5b1e9f80a1b?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 4,
      isPersonalizable: true,
      isPerishable: true,
      allowSameDay: true,
      allowMidnight: true,
      occasions: ['birthday', 'anniversary', 'wedding'],
      recipients: ['for-her', 'for-him', 'for-parents', 'for-friends'],
      options: [
        {
          name: 'Weight',
          values: [
            { value: '1.0 Kg', priceDelta: 0, isDefault: true },
            { value: '2.0 Kg', priceDelta: 900, isDefault: false },
          ],
        },
        {
          name: 'Dietary Preference',
          values: [
            { value: 'Eggless (Vegetarian)', priceDelta: 50, isDefault: true },
            { value: 'With Egg', priceDelta: 0, isDefault: false },
          ],
        },
      ],
      customizationFields: [
        {
          fieldType: 'IMAGE_UPLOAD',
          label: 'Upload Photo for Cake',
          placeholder: 'Attach high-resolution JPG or PNG',
          required: true,
        },
        {
          fieldType: 'TEXT',
          label: 'Message on Cake',
          placeholder: 'e.g. Together Forever (Max 25 chars)',
          required: false,
          maxLength: 25,
        },
      ],
    },

    // === 3. PERSONALIZED GIFTS ===
    {
      title: 'Luxe Walnut Wood Custom Engraved Photo Frame',
      slug: 'luxe-walnut-wood-custom-engraved-photo-frame',
      categorySlug: 'personalized-gifts',
      subcategorySlug: 'photo-frames',
      description: 'Solid dark walnut wood desktop frame with laser-engraved names and commemorative date, paired with museum-grade archival matte photo print.',
      price: 1499.0,
      compareAtPrice: 1899.0,
      badge: 'PERSONALIZABLE',
      images: [
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 6,
      isPersonalizable: true,
      isPerishable: false,
      allowSameDay: true,
      allowMidnight: false,
      occasions: ['anniversary', 'wedding', 'birthday'],
      recipients: ['for-her', 'for-him', 'for-parents'],
      options: [
        {
          name: 'Frame Finish',
          values: [
            { value: 'Walnut Dark Wood', priceDelta: 0, isDefault: true },
            { value: 'Scandinavian Light Oak', priceDelta: 0, isDefault: false },
          ],
        },
      ],
      customizationFields: [
        {
          fieldType: 'IMAGE_UPLOAD',
          label: 'Upload Your Photo',
          placeholder: 'Select high-quality couple or family photo',
          required: true,
        },
        {
          fieldType: 'TEXT',
          label: 'Names to Engrave',
          placeholder: 'e.g. Sarah & David',
          required: true,
          maxLength: 40,
        },
        {
          fieldType: 'TEXT',
          label: 'Commemorative Date / Subtitle',
          placeholder: 'e.g. 18th November 2024',
          required: false,
          maxLength: 30,
        },
      ],
    },
    {
      title: 'Monogrammed Matte Black Ceramic Thermal Mug',
      slug: 'monogrammed-matte-black-ceramic-thermal-mug',
      categorySlug: 'personalized-gifts',
      subcategorySlug: 'personalized-mugs',
      description: 'Handcrafted ceramic mug with gold foil initial monogram and personalized name etching. Dishwasher safe with premium luxury gift packaging.',
      price: 699.0,
      compareAtPrice: 899.0,
      badge: 'TRENDING',
      images: [
        'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 4,
      isPersonalizable: true,
      isPerishable: false,
      allowSameDay: true,
      allowMidnight: false,
      occasions: ['birthday', 'congratulations'],
      recipients: ['for-him', 'for-friends'],
      customizationFields: [
        {
          fieldType: 'TEXT',
          label: 'Initial Letter (A-Z)',
          placeholder: 'e.g. R',
          required: true,
          maxLength: 1,
        },
        {
          fieldType: 'TEXT',
          label: 'Full Name to Print',
          placeholder: 'e.g. Rahul Sharma',
          required: true,
          maxLength: 25,
        },
      ],
    },

    // === 4. GIFT HAMPERS ===
    {
      title: 'The Royal Sovereign Celebration Hamper Box',
      slug: 'the-royal-sovereign-celebration-hamper-box',
      categorySlug: 'gift-hampers',
      subcategorySlug: 'luxury-hampers',
      description: 'A masterfully curated celebration trunk featuring artisanal Belgian pralines, gold-leaf tea light holder, hand-poured sandalwood candle, and imported Arabica coffee.',
      price: 4999.0,
      compareAtPrice: 5999.0,
      badge: 'BESTSELLER',
      images: [
        'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 3,
      isPersonalizable: true,
      isPerishable: false,
      allowSameDay: true,
      allowMidnight: true,
      occasions: ['birthday', 'wedding', 'festive', 'congratulations'],
      recipients: ['for-parents', 'for-her', 'for-him'],
      options: [
        {
          name: 'Hamper Size',
          values: [
            { value: 'Grand Sovereign Trunk', priceDelta: 0, isDefault: true },
            { value: 'Imperial Royal Chest (With Silver Diya)', priceDelta: 2500, isDefault: false },
          ],
        },
      ],
      customizationFields: [
        {
          fieldType: 'TEXT',
          label: 'Greeting Note for Box',
          placeholder: 'Heartfelt note printed on parchment paper...',
          required: false,
          maxLength: 150,
        },
      ],
    },
    {
      title: 'Sweet Celebrations Chocolate & Nut Confection Hamper',
      slug: 'sweet-celebrations-chocolate-nut-confection-hamper',
      categorySlug: 'gift-hampers',
      subcategorySlug: 'chocolate-hampers',
      description: 'California roasted almonds, jumbo cashews, assorted Belgian chocolate rochers, and salted caramel cookies in an ivory gold-trimmed keepsake tin.',
      price: 2499.0,
      compareAtPrice: 2999.0,
      badge: 'SAME DAY DELIVERY',
      images: [
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 2,
      isPersonalizable: false,
      isPerishable: false,
      allowSameDay: true,
      allowMidnight: true,
      occasions: ['birthday', 'festive', 'anniversary'],
      recipients: ['for-friends', 'for-parents', 'for-him'],
    },

    // === 5. CHOCOLATES ===
    {
      title: 'Artisanal Belgian Truffles & Pralines Collection (16 Pcs)',
      slug: 'artisanal-belgian-truffles-pralines-collection-16-pcs',
      categorySlug: 'chocolates',
      subcategorySlug: 'chocolate-boxes',
      description: 'Handcrafted by our master chocolatier using Callebaut chocolate. Includes hazelnut praline, raspberry ganache, sea salt caramel, and cappuccino truffles.',
      price: 1299.0,
      compareAtPrice: 1599.0,
      badge: 'BESTSELLER',
      images: [
        'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 1,
      isPersonalizable: false,
      isPerishable: false,
      allowSameDay: true,
      allowMidnight: true,
      occasions: ['love-and-romance', 'birthday', 'anniversary'],
      recipients: ['for-her', 'for-him', 'for-friends'],
      options: [
        {
          name: 'Box Size',
          values: [
            { value: '16 Pieces Assortment', priceDelta: 0, isDefault: true },
            { value: '24 Pieces Grand Box', priceDelta: 600, isDefault: false },
          ],
        },
      ],
    },

    // === 6. JEWELLERY ===
    {
      title: 'The Solitaire Moissanite Pendant in 18K Yellow Gold Vermeil',
      slug: 'solitaire-moissanite-pendant-18k-gold-vermeil',
      categorySlug: 'jewellery',
      subcategorySlug: 'necklaces',
      description: 'A breathtaking 1.5 carat equivalent brilliant round-cut moissanite stone set in four prongs on an Italian diamond-cut link chain. Hallmarked with certificate.',
      price: 4899.0,
      compareAtPrice: 6200.0,
      badge: 'BESTSELLER',
      images: [
        'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 2,
      isPersonalizable: true,
      isPerishable: false,
      allowSameDay: true,
      allowMidnight: false,
      occasions: ['anniversary', 'wedding', 'birthday', 'love-and-romance'],
      recipients: ['for-her'],
      options: [
        {
          name: 'Metal Finish',
          values: [
            { value: '18K Yellow Gold Vermeil', priceDelta: 0, isDefault: true },
            { value: 'Rose Gold Vermeil', priceDelta: 0, isDefault: false },
            { value: 'Rhodium Platinum Silver', priceDelta: 0, isDefault: false },
          ],
        },
      ],
      customizationFields: [
        {
          fieldType: 'TEXT',
          label: 'Custom Box Engraving (Initials)',
          placeholder: 'e.g. S & D',
          required: false,
          maxLength: 10,
        },
      ],
    },
    {
      title: 'Bespoke Engraved Initial Bar Bracelet (925 Silver)',
      slug: 'bespoke-engraved-initial-bar-bracelet-925-silver',
      categorySlug: 'jewellery',
      subcategorySlug: 'personalized-jewellery',
      description: 'A sleek minimalist bar bracelet crafted in hallmarked 925 sterling silver, laser-engraved with your custom name, coordinates or anniversary date.',
      price: 2199.0,
      compareAtPrice: 2799.0,
      badge: 'PERSONALIZABLE',
      images: [
        'https://images.unsplash.com/photo-1611591475871-332306385f09?auto=format&fit=crop&w=900&q=80',
      ],
      preparationLeadTimeHours: 4,
      isPersonalizable: true,
      isPerishable: false,
      allowSameDay: true,
      allowMidnight: false,
      occasions: ['birthday', 'anniversary', 'love-and-romance'],
      recipients: ['for-her', 'for-friends'],
      customizationFields: [
        {
          fieldType: 'TEXT',
          label: 'Text to Engrave on Bar',
          placeholder: 'e.g. Forever Yours or 14.02.2024',
          required: true,
          maxLength: 20,
        },
      ],
    },
  ];

  for (const item of productsToSeed) {
    const parentCategory = categoryMap[item.categorySlug];
    const subcategory = subcategoryMap[item.subcategorySlug];

    const product = await prisma.product.upsert({
      where: {
        storeId_slug: {
          storeId: store.id,
          slug: item.slug,
        },
      },
      update: {
        title: item.title,
        description: item.description,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        images: JSON.stringify(item.images),
        status: 'ACTIVE',
        category: parentCategory ? parentCategory.name : item.categorySlug,
        categoryId: parentCategory ? parentCategory.id : null,
        subcategoryId: subcategory ? subcategory.id : null,
        inventoryQuantity: 50,
        trackInventory: true,
        preparationLeadTimeHours: item.preparationLeadTimeHours,
        isPersonalizable: item.isPersonalizable,
        isPerishable: item.isPerishable,
        allowSameDay: item.allowSameDay,
        allowMidnight: item.allowMidnight,
        badge: item.badge,
      },
      create: {
        storeId: store.id,
        title: item.title,
        slug: item.slug,
        description: item.description,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        images: JSON.stringify(item.images),
        status: 'ACTIVE',
        category: parentCategory ? parentCategory.name : item.categorySlug,
        categoryId: parentCategory ? parentCategory.id : null,
        subcategoryId: subcategory ? subcategory.id : null,
        inventoryQuantity: 50,
        trackInventory: true,
        preparationLeadTimeHours: item.preparationLeadTimeHours,
        isPersonalizable: item.isPersonalizable,
        isPerishable: item.isPerishable,
        allowSameDay: item.allowSameDay,
        allowMidnight: item.allowMidnight,
        badge: item.badge,
      },
    });

    // Map to Category
    if (parentCategory) {
      await prisma.productCategory.upsert({
        where: {
          productId_categoryId: {
            productId: product.id,
            categoryId: parentCategory.id,
          },
        },
        update: {},
        create: {
          productId: product.id,
          categoryId: parentCategory.id,
        },
      });
    }

    if (subcategory) {
      await prisma.productCategory.upsert({
        where: {
          productId_categoryId: {
            productId: product.id,
            categoryId: subcategory.id,
          },
        },
        update: {},
        create: {
          productId: product.id,
          categoryId: subcategory.id,
        },
      });
    }

    // Map Occasions
    if (item.occasions) {
      for (const occSlug of item.occasions) {
        const occ = occasionMap[occSlug];
        if (occ) {
          await prisma.productOccasion.upsert({
            where: {
              productId_occasionId: {
                productId: product.id,
                occasionId: occ.id,
              },
            },
            update: {},
            create: {
              productId: product.id,
              occasionId: occ.id,
            },
          });
        }
      }
    }

    // Map Recipients
    if (item.recipients) {
      for (const recSlug of item.recipients) {
        const rec = recipientMap[recSlug];
        if (rec) {
          await prisma.productRecipient.upsert({
            where: {
              productId_recipientId: {
                productId: product.id,
                recipientId: rec.id,
              },
            },
            update: {},
            create: {
              productId: product.id,
              recipientId: rec.id,
            },
          });
        }
      }
    }

    // Options
    if (item.options) {
      let optOrder = 1;
      for (const opt of item.options) {
        let optionRecord = await prisma.productOption.findFirst({
          where: { productId: product.id, name: opt.name },
        });

        if (!optionRecord) {
          optionRecord = await prisma.productOption.create({
            data: {
              productId: product.id,
              name: opt.name,
              sortOrder: optOrder++,
            },
          });
        }

        for (const val of opt.values) {
          const valExists = await prisma.productOptionValue.findFirst({
            where: { optionId: optionRecord.id, value: val.value },
          });

          if (!valExists) {
            await prisma.productOptionValue.create({
              data: {
                optionId: optionRecord.id,
                value: val.value,
                priceDelta: val.priceDelta,
                isDefault: val.isDefault,
              },
            });
          }
        }
      }
    }

    // Customization fields
    if (item.customizationFields) {
      for (const field of item.customizationFields) {
        const fieldExists = await prisma.productCustomizationField.findFirst({
          where: { productId: product.id, label: field.label },
        });

        if (!fieldExists) {
          await prisma.productCustomizationField.create({
            data: {
              productId: product.id,
              fieldType: field.fieldType,
              label: field.label,
              placeholder: field.placeholder,
              required: field.required,
              maxLength: field.maxLength,
            },
          });
        }
      }
    }

    // Add sample reviews
    const existingReviews = await prisma.review.count({ where: { productId: product.id } });
    if (existingReviews === 0) {
      await prisma.review.createMany({
        data: [
          {
            storeId: store.id,
            productId: product.id,
            customerName: 'Ananya Verma',
            rating: 5,
            comment: 'Absolutely breathtaking! The presentation, the fragrance, and the midnight delivery was right on the dot.',
            verifiedPurchase: true,
          },
          {
            storeId: store.id,
            productId: product.id,
            customerName: 'Rohan Deshmukh',
            rating: 5,
            comment: 'Exceeded all expectations. High luxury feel and pristine freshness. Will order again!',
            verifiedPurchase: true,
          },
        ],
      });
    }
  }

  // 13. Seed Sample Orders with full gifting details & lifecycle history
  console.log('Seeding Sample Orders with Lifecycle History...');
  const sampleOrderExists = await prisma.order.findFirst({
    where: { storeId: store.id, orderNumber: 'ORD-GIFT-1001' },
  });

  if (!sampleOrderExists) {
    const cakeProduct = await prisma.product.findFirst({
      where: { slug: 'belgian-dark-chocolate-truffle-cake' },
    });
    const flowerProduct = await prisma.product.findFirst({
      where: { slug: 'opulent-scarlet-24-rose-velvet-bouquet' },
    });

    if (cakeProduct && flowerProduct) {
      const order = await prisma.order.create({
        data: {
          storeId: store.id,
          orderNumber: 'ORD-GIFT-1001',
          customerName: 'Sarah Jenkins',
          customerEmail: 'sarah@gmail.com',
          customerPhone: '+91 98765 43210',
          recipientName: 'David Miller',
          recipientPhone: '+91 91234 56789',
          deliveryPincode: '560038',
          deliveryCity: 'Bengaluru (Indiranagar)',
          deliveryState: 'Karnataka',
          deliveryAddress: 'Villa 14, Palm Grove, 12th Main Road, Indiranagar',
          deliveryDate: new Date().toISOString().split('T')[0],
          deliverySlotLabel: '11:00 PM - 11:59 PM (Midnight Surprise)',
          deliveryMethodCode: 'MIDNIGHT',
          giftMessage: 'Happy Anniversary my love! Here is to a lifetime of adventures together.',
          senderName: 'Sarah Jenkins',
          senderPhone: '+91 98765 43210',
          senderEmail: 'sarah@gmail.com',
          shippingAddress: JSON.stringify({
            fullName: 'David Miller',
            street: 'Villa 14, Palm Grove, 12th Main Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            postalCode: '560038',
            country: 'India',
          }),
          totalAmount: 3047.0,
          subtotalAmount: 2798.0,
          deliveryFee: 249.0,
          taxAmount: 0,
          status: 'PREPARING',
          paymentStatus: 'PAID',
          fulfillmentStatus: 'PREPARING',
          items: {
            create: [
              {
                storeId: store.id,
                productId: cakeProduct.id,
                productTitle: cakeProduct.title,
                price: 899.0,
                quantity: 1,
                totalPrice: 899.0,
                cakeMessage: 'Happy 5th Anniversary David!',
                selectedOptions: JSON.stringify({ Weight: '0.5 Kg', 'Dietary Preference': 'Eggless' }),
              },
              {
                storeId: store.id,
                productId: flowerProduct.id,
                productTitle: flowerProduct.title,
                price: 1899.0,
                quantity: 1,
                totalPrice: 1899.0,
                selectedOptions: JSON.stringify({ 'Bouquet Size': 'Deluxe (24 Stems)' }),
              },
            ],
          },
          statusHistory: {
            create: [
              { status: 'CONFIRMED', notes: 'Payment verified via Razorpay/Card gateway', actor: 'SYSTEM' },
              { status: 'ACCEPTED', notes: 'Order accepted by head chef and floristry master', actor: 'ADMIN' },
              { status: 'PREPARING', notes: 'Cake in oven; fresh roses hand-selected and styled', actor: 'ADMIN' },
            ],
          },
        },
      });
    }
  }

  console.log('--- SEEDING COMPLETED SUCCESSFULLY ---');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
