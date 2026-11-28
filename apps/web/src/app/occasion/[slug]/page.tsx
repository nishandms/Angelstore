import React from 'react';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import { fetchStorefrontBundle, fetchOccasionProducts } from '../../../lib/api';
import { StoreHeader } from '../../../components/storefront/StoreHeader';
import { StoreFooter } from '../../../components/storefront/StoreFooter';
import { CartDrawer } from '../../../components/storefront/CartDrawer';
import { CheckoutModal } from '../../../components/storefront/CheckoutModal';
import { ProductCard } from '../../../components/storefront/ProductCard';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface OccasionPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    subdomain?: string;
    host?: string;
  }>;
}

export default async function OccasionPage({ params, searchParams }: OccasionPageProps) {
  const [headersList, resolvedParams, resolvedSearchParams] = await Promise.all([
    headers(),
    params,
    searchParams,
  ]);
  const hostHeader = headersList.get('host') || headersList.get('x-forwarded-host') || '';

  const bundle = await fetchStorefrontBundle(hostHeader, resolvedSearchParams);
  const { store } = bundle;

  let occasionData: any = null;
  try {
    occasionData = await fetchOccasionProducts(resolvedParams.slug);
  } catch (err) {
    console.warn(`Occasion fetch warning for ${resolvedParams.slug}, fallback to bundle:`, err);
    const matchedOcc = bundle.occasions?.find((o) => o.slug === resolvedParams.slug);
    if (!matchedOcc) notFound();

    occasionData = {
      occasion: matchedOcc,
      products: bundle.products.slice(0, 8),
    };
  }

  const { occasion, products = [] } = occasionData;

  const dynamicThemeStyles = `
    :root {
      --primary: #111413;
      --accent: #C5A059;
      --accent-light: #DFC08A;
      --accent-dark: #967634;
      --accent-gold-gradient: linear-gradient(135deg, #DFC08A 0%, #C5A059 50%, #967634 100%);
      --bg: #FAF8F5;
      --surface: #FFFFFF;
      --text: #111413;
      --text-muted: #5F6662;
      --border: #E8E2D6;
      --border-gold: #DFD3C2;
      --font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-heading: 'Cormorant Garamond', 'Playfair Display', Georgia, serif;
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
            <span style={{ color: 'var(--text-muted)' }}>Occasions</span>
            <span>/</span>
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{occasion.name}</span>
          </div>
        </div>

        {/* Occasion Hero Banner */}
        <div
          style={{
            position: 'relative',
            backgroundColor: '#111413',
            color: '#FFFFFF',
            padding: 'clamp(40px, 6vw, 70px) 20px',
            textAlign: 'center',
            backgroundImage: occasion.bannerUrl || occasion.imageUrl ? `linear-gradient(rgba(17, 20, 19, 0.78), rgba(17, 20, 19, 0.88)), url(${occasion.bannerUrl || occasion.imageUrl})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            borderBottom: '1px solid rgba(197, 160, 89, 0.3)',
          }}
        >
          <div className="container" style={{ maxWidth: '800px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '2px',
                textTransform: 'uppercase',
                color: '#DFC08A',
                display: 'block',
                marginBottom: '10px',
              }}
            >
              ✦ Celebrate the Moment ✦
            </span>
            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(32px, 5vw, 52px)',
                fontWeight: 600,
                lineHeight: 1.15,
                marginBottom: '14px',
                color: '#FFFFFF',
              }}
            >
              {occasion.name} Gifts
            </h1>
            <p
              style={{
                fontSize: 'clamp(14px, 2vw, 16px)',
                color: 'rgba(255, 255, 255, 0.85)',
                lineHeight: 1.6,
                margin: '0 auto',
                maxWidth: '650px',
              }}
            >
              {occasion.description || `Handpicked flowers, cakes and bespoke gifts designed especially for ${occasion.name}.`}
            </p>
          </div>
        </div>

        {/* Product Grid */}
        <div className="container" style={{ paddingTop: '36px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: 600 }}>
              Curated for {occasion.name}
            </h2>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {products.length} gifts available
            </span>
          </div>

          <div className="product-grid">
            {products.map((product: any) => (
              <ProductCard key={product.id} product={product} currency={store.currency} />
            ))}
          </div>
        </div>
      </main>

      <StoreFooter bundle={bundle} />
      <CartDrawer currency={store.currency} />
      <CheckoutModal bundle={bundle} />
    </div>
  );
}
