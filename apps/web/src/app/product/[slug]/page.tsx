import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import { fetchStorefrontBundle, fetchProductDetail } from '../../../lib/api';
import { StoreHeader } from '../../../components/storefront/StoreHeader';
import { StoreFooter } from '../../../components/storefront/StoreFooter';
import { CartDrawer } from '../../../components/storefront/CartDrawer';
import { CheckoutModal } from '../../../components/storefront/CheckoutModal';
import { ProductDetailClient } from './ProductDetailClient';
import { GoogleIcon } from '../../../components/ui/GoogleIcon';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    subdomain?: string;
    host?: string;
    domain?: string;
  }>;
}

export default async function ProductPage({ params, searchParams }: ProductPageProps) {
  const [headersList, resolvedParams, resolvedSearchParams] = await Promise.all([
    headers(),
    params,
    searchParams,
  ]);
  const hostHeader = headersList.get('host') || headersList.get('x-forwarded-host') || '';

  const bundle = await fetchStorefrontBundle(hostHeader, resolvedSearchParams);
  const { store } = bundle;

  let productDetailData: any = null;
  try {
    productDetailData = await fetchProductDetail(resolvedParams.slug);
  } catch (err) {
    console.warn(`Could not fetch dynamic product ${resolvedParams.slug}, falling back to bundle:`, err);
    const matched = bundle.products.find((p) => p.slug === resolvedParams.slug);
    if (!matched) {
      notFound();
    }
    productDetailData = {
      product: matched,
      addons: [],
      relatedProducts: bundle.products.filter((p) => p.id !== matched.id).slice(0, 4),
    };
  }

  const { product, addons = [], relatedProducts = [] } = productDetailData;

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

      <main style={{ flex: 1, padding: 'clamp(16px, 3vw, 32px) 0 clamp(40px, 6vw, 80px) 0' }}>
        <div className="container">
          {/* Breadcrumbs */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '6px 8px',
              marginBottom: '20px',
              fontSize: '13px',
              color: 'var(--text-muted)',
              lineHeight: 1.4,
            }}
          >
            <Link href="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
              Home
            </Link>
            <span>/</span>
            {product.category && (
              <>
                <Link
                  href={`/category/${product.category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                  style={{ color: 'var(--text-muted)', textDecoration: 'none' }}
                >
                  {product.category}
                </Link>
                <span>/</span>
              </>
            )}
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{product.title}</span>
          </div>

          {/* Client Interactive Customization & Delivery Stage */}
          <ProductDetailClient
            product={product}
            addons={addons}
            relatedProducts={relatedProducts}
            currency={store.currency}
          />
        </div>
      </main>

      <StoreFooter bundle={bundle} />
      <CartDrawer currency={store.currency} />
      <CheckoutModal bundle={bundle} />
    </div>
  );
}
