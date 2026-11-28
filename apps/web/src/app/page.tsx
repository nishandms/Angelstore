import React from 'react';
import { headers } from 'next/headers';
import { fetchStorefrontBundle } from '../lib/api';
import { StoreHeader } from '../components/storefront/StoreHeader';
import { HeroBlock } from '../components/storefront/HeroBlock';
import { FeaturedProductsBlock } from '../components/storefront/FeaturedProductsBlock';
import { FeatureSpotlightBlock } from '../components/storefront/FeatureSpotlightBlock';
import { DarkShowcaseBlock } from '../components/storefront/DarkShowcaseBlock';
import { CraftsmanshipBentoBlock } from '../components/storefront/CraftsmanshipBentoBlock';
import { OccasionsBannerBlock } from '../components/storefront/OccasionsBannerBlock';
import { BrandStoryBlock } from '../components/storefront/BrandStoryBlock';
import { ShopByCategorySection } from '../components/storefront/ShopByCategorySection';
import { ShopByOccasionSection } from '../components/storefront/ShopByOccasionSection';
import { ShopByRecipientSection } from '../components/storefront/ShopByRecipientSection';
import { GiftingSection } from '../components/storefront/GiftingSection';
import { CustomerReviewsSection } from '../components/storefront/CustomerReviewsSection';
import { NewsletterBlock } from '../components/storefront/NewsletterBlock';
import { StoreFooter } from '../components/storefront/StoreFooter';
import { CartDrawer } from '../components/storefront/CartDrawer';
import { CheckoutModal } from '../components/storefront/CheckoutModal';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface HomePageProps {
  searchParams: Promise<{
    subdomain?: string;
    host?: string;
    domain?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [headersList, resolvedSearchParams] = await Promise.all([
    headers(),
    searchParams,
  ]);
  const hostHeader = headersList.get('host') || headersList.get('x-forwarded-host') || '';

  // Resolve tenant store data
  const bundle = await fetchStorefrontBundle(hostHeader, resolvedSearchParams);
  const { store, theme, products = [], categories = [], occasions = [], recipients = [] } = bundle;

  // Extract theme blocks
  const blocks: any[] = theme.blocks || [];
  const getBlock = (type: string) =>
    blocks.find((b) => (b.type || '').toLowerCase() === type.toLowerCase());

  const heroBlock = getBlock('hero');
  const catBlock = getBlock('categories');
  const featBlock = getBlock('featured_products');
  const spotlightBlock = getBlock('feature_spotlight');
  const darkBlock = getBlock('dark_showcase');
  const bentoBlock = getBlock('craftsmanship_bento');
  const occasionsBlock = getBlock('occasions_banner');
  const storyBlock = getBlock('brand_story');
  const reviewsBlock = getBlock('testimonials') || getBlock('reviews');
  const newsBlock = getBlock('newsletter');

  // Filter collections for curated sections
  const bestsellingProducts = products.filter(
    (p) => p.badge === 'BESTSELLER' || p.price > 1000
  );

  const sameDayProducts = products.filter(
    (p) => p.allowSameDay === true
  );

  const personalizedProducts = products.filter(
    (p) => p.isPersonalizable === true || p.category === 'Personalized Gifts'
  );

  const hamperProducts = products.filter(
    (p) => p.category === 'Gift Hampers' || p.category === 'Curated Hampers'
  );

  // Dynamic theme CSS variables wired directly to mobile admin theme customization
  const dynamicThemeStyles = `
    :root {
      --primary: ${theme.primaryColor || '#111413'};
      --accent: ${theme.accentColor || '#C5A059'};
      --accent-light: ${theme.accentColor ? theme.accentColor + 'CC' : '#DFC08A'};
      --accent-dark: #967634;
      --accent-gold-gradient: linear-gradient(135deg, #DFC08A 0%, ${theme.accentColor || '#C5A059'} 50%, #967634 100%);
      --bg: ${theme.backgroundColor || '#FAF8F5'};
      --bg-subtle: #F4EFE6;
      --surface: #FFFFFF;
      --surface-alt: #F7F5F0;
      --text: ${theme.textColor || '#111413'};
      --text-muted: #5F6662;
      --border: #E8E2D6;
      --border-gold: #DFD3C2;
      --font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-heading: '${theme.fontFamily || 'Cormorant Garamond'}', 'Playfair Display', Georgia, serif;
    }
  `;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg)' }}>
      <style dangerouslySetInnerHTML={{ __html: dynamicThemeStyles }} />

      {/* 1. Header & Navigation */}
      <StoreHeader bundle={bundle} />

      <main style={{ flex: 1 }}>
        {/* 2. Section #1: Hero Banner & Multi-Photo Carousel */}
        {heroBlock?.enabled !== false && (
          <HeroBlock
            title={heroBlock?.title || theme.bannerTitle || 'Timeless Luxury For Life Celebrations'}
            subtitle={
              heroBlock?.subtitle ||
              theme.bannerSubtitle ||
              'Artisanal luxury hamper boxes, bespoke keepsake trunks, and certified 18K solid gold fine jewellery.'
            }
            ctaText={heroBlock?.settings?.ctaText || 'Explore Collections'}
            ctaLink={heroBlock?.settings?.ctaLink || '#products'}
            bannerImageUrl={
              heroBlock?.settings?.bannerImageUrl ||
              theme.bannerImageUrl ||
              heroBlock?.settings?.carouselImages?.[0] ||
              'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1600&q=85'
            }
            carouselImages={heroBlock?.settings?.carouselImages}
          />
        )}

        {/* 3. Shop by Category Quick Grid */}
        {catBlock?.enabled !== false && (
          <ShopByCategorySection
            title={catBlock?.title || 'Shop by Category'}
            subtitle={catBlock?.subtitle || 'Curated Gifting Collections'}
            categories={categories}
          />
        )}

        {/* 4. Section #2: Featured Products Grid with Category Tabs (Includes all newly added products) */}
        {featBlock?.enabled !== false && (
          <FeaturedProductsBlock
            title={featBlock?.title || 'New Arrivals & Curated Collections'}
            subtitle={
              featBlock?.subtitle ||
              'Discover our newest arrivals across fine jewels, curated hampers, and bespoke trunks.'
            }
            products={products}
            currency={store.currency}
          />
        )}

        {/* 5. Section #3: The Pillars of Craftsmanship (Centerpiece Photo + 4 Editable Pillars) */}
        {spotlightBlock?.enabled !== false && (
          <FeatureSpotlightBlock
            title={spotlightBlock?.title || 'The Pillars of Craftsmanship'}
            subtitle={spotlightBlock?.subtitle || '✦ Master Atelier Standards ✦'}
            centerpieceImageUrl={spotlightBlock?.settings?.centerpieceImageUrl}
            pillars={spotlightBlock?.settings?.pillars}
          />
        )}

        {/* 6. Section #4: Signature Creations & Heirloom Keepsakes */}
        {darkBlock?.enabled !== false && (
          <DarkShowcaseBlock
            title={darkBlock?.title || 'Signature Jewels & Keepsakes'}
            subtitle={darkBlock?.subtitle || '✦ The Private Vault ✦'}
            currency={store.currency}
          />
        )}

        {/* 7. Section #5: Craftsmanship Bento Grid (6 Distinctions Cards with Photos & Text) */}
        {bentoBlock?.enabled !== false && (
          <CraftsmanshipBentoBlock
            title={bentoBlock?.title || 'Crafted for Beauty and Distinction'}
            subtitle={bentoBlock?.subtitle || '✦ Certified Luxury Assurance ✦'}
            cards={bentoBlock?.settings?.cards}
          />
        )}

        {/* 8. Section #6: Occasions Banner (Headline, CTA Button & Showcase Photo) */}
        {occasionsBlock?.enabled !== false && (
          <OccasionsBannerBlock
            title={occasionsBlock?.title || 'Modern Elegance For Every Occasion'}
            subtitle={occasionsBlock?.subtitle || 'Customized trunks with brass wax seals and personalized calligraphy.'}
            ctaText={occasionsBlock?.settings?.ctaText || 'Explore Collections'}
            ctaLink={occasionsBlock?.settings?.ctaLink || '#products'}
            imageUrl={occasionsBlock?.settings?.imageUrl}
          />
        )}

        {/* 9. Shop by Occasion & Recipient Navigation */}
        <ShopByOccasionSection occasions={occasions} />
        <ShopByRecipientSection recipients={recipients} />

        {/* 10. Curated Gifting Collections */}
        <GiftingSection
          id="bestsellers"
          badgeText="Most Loved Gifts"
          title="Bestselling Celebrations"
          subtitle="Our most celebrated confections, grand floral bouquets, and signature keepsakes."
          products={bestsellingProducts.length > 0 ? bestsellingProducts : products}
          viewAllLink="/category/cakes"
          currency={store.currency}
        />

        <GiftingSection
          id="same-day"
          badgeText="⚡ Instant Gratification"
          title="Same-Day Express Delivery"
          subtitle="Order now for prompt, temperature-controlled delivery directly to their doorstep today."
          products={sameDayProducts.length > 0 ? sameDayProducts : products.slice(0, 4)}
          viewAllLink="/category/flowers"
          backgroundColor="#FFFFFF"
          currency={store.currency}
        />

        <GiftingSection
          id="personalized"
          badgeText="Bespoke & Meaningful"
          title="Personalized Gifts Collection"
          subtitle="Immortalize cherished memories with laser-engraved frames, custom initials, and photo keepsakes."
          products={personalizedProducts.length > 0 ? personalizedProducts : products}
          viewAllLink="/category/personalized-gifts"
          currency={store.currency}
        />

        {hamperProducts.length > 0 && (
          <GiftingSection
            id="hampers"
            badgeText="Royal Celebration Trunks"
            title="Featured Luxury Hampers"
            subtitle="Grand wooden trunks packed with artisanal Belgian pralines, single-origin beans, and brass accents."
            products={hamperProducts}
            viewAllLink="/category/gift-hampers"
            backgroundColor="#FFFFFF"
            currency={store.currency}
          />
        )}

        {/* 11. Section #7: Brand Atelier Heritage Narrative */}
        {storyBlock?.enabled !== false && (
          <BrandStoryBlock
            title={storyBlock?.title || 'The Art of Bespoke Gifting & Haute Joaillerie'}
            subtitle={storyBlock?.subtitle || 'Crafted with devotion, cherished across celebrations & generations.'}
            content={storyBlock?.settings?.content}
          />
        )}

        {/* 12. Customer Reviews & Trust Badges */}
        {reviewsBlock?.enabled !== false && <CustomerReviewsSection />}

        {/* 13. Section #8: Newsletter Subscription */}
        {newsBlock?.enabled !== false && (
          <NewsletterBlock
            title={newsBlock?.title || 'Join The AngelStore Salon'}
            subtitle={
              newsBlock?.subtitle ||
              'Receive exclusive seasonal gifting invitations, early festival access, and ₹250 off your first celebration order.'
            }
            buttonText={newsBlock?.settings?.buttonText || 'Subscribe'}
          />
        )}
      </main>

      {/* 14. Rich Store Footer */}
      <StoreFooter bundle={bundle} />

      {/* Interactive Drawers & Modals */}
      <CartDrawer currency={store.currency} />
      <CheckoutModal bundle={bundle} />
    </div>
  );
}
