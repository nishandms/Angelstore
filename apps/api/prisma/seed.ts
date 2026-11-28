import { PrismaClient } from '@prisma/client';
import { DEFAULT_THEMES } from '@angelstore/shared';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding AngelStore multi-tenant data...');

  const passwordHash = await bcrypt.hash('Password123!', 10);

  // User 1: Alice (Aurora Apparel)
  const userA = await prisma.user.upsert({
    where: { email: 'alice@aurora.com' },
    update: {},
    create: {
      email: 'alice@aurora.com',
      passwordHash,
      name: 'Alice Aurora',
    },
  });

  // Store 1: Aurora Apparel
  const storeA = await prisma.store.upsert({
    where: { slug: 'aurora-apparel' },
    update: {},
    create: {
      ownerId: userA.id,
      name: 'Aurora Apparel',
      slug: 'aurora-apparel',
      description: 'Thoughtfully designed minimalist essentials for mindful everyday living.',
      currency: 'USD',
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
          bannerImageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80',
          blocks: JSON.stringify(DEFAULT_THEMES.minimal.blocks),
        },
      },
      domains: {
        create: {
          domain: 'shop.auroraapparel.com',
          status: 'ACTIVE',
          sslStatus: 'ACTIVE',
          verificationToken: 'v-tok-aurora-seed-001',
          dnsRecordType: 'CNAME',
          dnsTarget: 'cname.angelstore.com',
          verifiedAt: new Date(),
        },
      },
      products: {
        create: [
          {
            title: 'Minimalist Heavyweight Tee',
            slug: 'minimalist-heavyweight-tee',
            description: 'Constructed from 280 GSM organic combed cotton with a relaxed boxy cut.',
            price: 45.0,
            compareAtPrice: 58.0,
            costPrice: 15.0,
            images: JSON.stringify(['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80']),
            status: 'ACTIVE',
            category: 'Apparel',
            inventoryQuantity: 24,
            trackInventory: true,
            variants: {
              create: [
                {
                  storeId: 'auto', // Will be set in transaction or relations
                  title: 'Small / Chalk',
                  price: 45.0,
                  inventoryQuantity: 8,
                  options: JSON.stringify({ Size: 'S', Color: 'Chalk' }),
                },
                {
                  storeId: 'auto',
                  title: 'Medium / Chalk',
                  price: 45.0,
                  inventoryQuantity: 8,
                  options: JSON.stringify({ Size: 'M', Color: 'Chalk' }),
                },
                {
                  storeId: 'auto',
                  title: 'Large / Chalk',
                  price: 45.0,
                  inventoryQuantity: 8,
                  options: JSON.stringify({ Size: 'L', Color: 'Chalk' }),
                },
              ],
            },
          },
          {
            title: 'Structured Canvas Tote',
            slug: 'structured-canvas-tote',
            description: 'Reinforced dual straps with internal zippered pocket and water-resistant coating.',
            price: 38.0,
            costPrice: 12.0,
            images: JSON.stringify(['https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80']),
            status: 'ACTIVE',
            category: 'Accessories',
            inventoryQuantity: 40,
            trackInventory: true,
          },
          {
            title: 'Artisanal Linen Overshirt',
            slug: 'artisanal-linen-overshirt',
            description: 'Breathable french linen garment dyed for a relaxed textured finish.',
            price: 88.0,
            compareAtPrice: 110.0,
            costPrice: 32.0,
            images: JSON.stringify(['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80']),
            status: 'ACTIVE',
            category: 'Apparel',
            inventoryQuantity: 15,
            trackInventory: true,
          },
        ],
      },
    },
  });

  // User 2: Bob (Neon Streetwear)
  const userB = await prisma.user.upsert({
    where: { email: 'bob@neon.com' },
    update: {},
    create: {
      email: 'bob@neon.com',
      passwordHash,
      name: 'Bob Neon',
    },
  });

  // Store 2: Neon Streetwear (Bold Cyberpunk Theme)
  const storeB = await prisma.store.upsert({
    where: { slug: 'neon-streetwear' },
    update: {},
    create: {
      ownerId: userB.id,
      name: 'Neon Streetwear',
      slug: 'neon-streetwear',
      description: 'Bold cyberpunk streetwear, techwear outerwear, and futuristic accessories.',
      currency: 'USD',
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
          bannerImageUrl: 'https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=1200&q=80',
          blocks: JSON.stringify(DEFAULT_THEMES.bold.blocks),
        },
      },
      products: {
        create: [
          {
            title: 'Cyberpunk Reflective Windbreaker',
            slug: 'cyberpunk-reflective-windbreaker',
            description: 'Weatherproof ripstop nylon with 3M reflective trims and modular magnetic pockets.',
            price: 135.0,
            compareAtPrice: 160.0,
            costPrice: 45.0,
            images: JSON.stringify(['https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80']),
            status: 'ACTIVE',
            category: 'Outerwear',
            inventoryQuantity: 18,
            trackInventory: true,
          },
          {
            title: 'Acid Wash Heavy Graphic Tee',
            slug: 'acid-wash-heavy-graphic-tee',
            description: 'Vintage mineral wash finish with high-density puff print detailing.',
            price: 55.0,
            costPrice: 18.0,
            images: JSON.stringify(['https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=800&q=80']),
            status: 'ACTIVE',
            category: 'Apparel',
            inventoryQuantity: 30,
            trackInventory: true,
          },
        ],
      },
    },
  });

  // Fix storeId on variants for storeA if any
  const prods = await prisma.product.findMany({ where: { storeId: storeA.id } });
  for (const p of prods) {
    await prisma.productVariant.updateMany({
      where: { productId: p.id },
      data: { storeId: storeA.id },
    });
  }

  console.log('✔ Seeding completed successfully!');
  console.log('Stores ready:');
  console.log('  1. Aurora Apparel -> http://localhost:3000/?subdomain=aurora-apparel');
  console.log('  2. Neon Streetwear -> http://localhost:3000/?subdomain=neon-streetwear');
  console.log('  3. Custom Domain -> http://localhost:3000/?domain=shop.auroraapparel.com');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
