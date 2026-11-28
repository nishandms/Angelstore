import React from 'react';
import { headers } from 'next/headers';
import Link from 'next/link';
import { fetchStorefrontBundle } from '../../lib/api';
import { StoreHeader } from '../../components/storefront/StoreHeader';
import { StoreFooter } from '../../components/storefront/StoreFooter';
import { FeaturedProductsBlock } from '../../components/storefront/FeaturedProductsBlock';
import { CartDrawer } from '../../components/storefront/CartDrawer';
import { CheckoutModal } from '../../components/storefront/CheckoutModal';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    subdomain?: string;
    host?: string;
    domain?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const [headersList, resolvedSearchParams] = await Promise.all([
    headers(),
    searchParams,
  ]);
  const hostHeader = headersList.get('host') || headersList.get('x-forwarded-host') || '';

  const bundle = await fetchStorefrontBundle(hostHeader, resolvedSearchParams);
  const { store, theme, products = [] } = bundle;

  const dynamicThemeStyles = `
    :root {
      --primary: ${theme.primaryColor || '#111413'};
      --accent: ${theme.accentColor || '#C5A059'};
      --accent-light: ${theme.accentColor ? theme.accentColor + 'CC' : '#DFC08A'};
      --accent-dark: #967634;
      --accent-gold-gradient: linear-gradient(135deg, #DFC08A 0%, ${theme.accentColor || '#C5A059'} 50%, #967634 100%);
      --bg: ${theme.backgroundColor || '#FAF8F5'};
      --surface: #FFFFFF;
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

      <StoreHeader bundle={bundle} />

      <main style={{ flex: 1, paddingBottom: '60px' }}>
        {/* Breadcrumb Navigation */}
        <div style={{ backgroundColor: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '12px 0' }}>
          <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
            <Link href="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
              Home
            </Link>
            <span>/</span>
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>All Products</span>
          </div>
        </div>

        {/* All Products Grid with Category Tabs */}
        <FeaturedProductsBlock
          title="All Handcrafted Collections"
          subtitle="Browse our full catalog of fresh artisan flowers, gourmet Belgian cakes, personalized keepsakes, and royal trunks."
          products={products}
          currency={store.currency}
        />
      </main>

      <StoreFooter bundle={bundle} />
      <CartDrawer currency={store.currency} />
      <CheckoutModal bundle={bundle} />
    </div>
  );
}
