import React from 'react';
import { headers } from 'next/headers';
import Link from 'next/link';
import { fetchStorefrontBundle, searchProducts } from '../../lib/api';
import { StoreHeader } from '../../components/storefront/StoreHeader';
import { StoreFooter } from '../../components/storefront/StoreFooter';
import { CartDrawer } from '../../components/storefront/CartDrawer';
import { CheckoutModal } from '../../components/storefront/CheckoutModal';
import { ProductCard } from '../../components/storefront/ProductCard';
import { GoogleIcon } from '../../components/ui/GoogleIcon';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    sameDayOnly?: string;
    subdomain?: string;
    host?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const [headersList, resolvedSearchParams] = await Promise.all([
    headers(),
    searchParams,
  ]);
  const hostHeader = headersList.get('host') || headersList.get('x-forwarded-host') || '';
  const query = resolvedSearchParams.q || '';

  const bundle = await fetchStorefrontBundle(hostHeader, resolvedSearchParams);
  const { store } = bundle;

  let products: any[] = [];
  if (query.trim()) {
    try {
      const searchRes = await searchProducts(query, {
        category: resolvedSearchParams.category || '',
        minPrice: resolvedSearchParams.minPrice || '',
        maxPrice: resolvedSearchParams.maxPrice || '',
        sort: resolvedSearchParams.sort || '',
        sameDayOnly: resolvedSearchParams.sameDayOnly || '',
      });
      products = searchRes.products || [];
    } catch (err) {
      console.warn('Search API error, falling back to local filtering:', err);
      const qLower = query.toLowerCase();
      products = bundle.products.filter(
        (p) =>
          p.title.toLowerCase().includes(qLower) ||
          (p.description && p.description.toLowerCase().includes(qLower)) ||
          (p.category && p.category.toLowerCase().includes(qLower)) ||
          (p.badge && p.badge.toLowerCase().includes(qLower))
      );
    }
  } else {
    // If no query, show all products
    products = bundle.products;
  }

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
        {/* Header Search Info */}
        <div style={{ backgroundColor: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '24px 0' }}>
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
              <Link href="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                Home
              </Link>
              <span>/</span>
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Search Results</span>
            </div>

            <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: 600, color: 'var(--text)' }}>
              {query ? `Results for “${query}”` : 'All Gifting Catalog'}
            </h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
              Showing {products.length} celebration gifts ready for delivery
            </p>
          </div>
        </div>

        {/* Product Grid */}
        <div className="container" style={{ paddingTop: '32px' }}>
          {products.length > 0 ? (
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} currency={store.currency} />
              ))}
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '80px 20px',
                backgroundColor: 'var(--surface)',
                borderRadius: '20px',
                border: '1px solid var(--border)',
                maxWidth: '600px',
                margin: '0 auto',
              }}
            >
              <GoogleIcon name="search_off" size={48} style={{ color: 'var(--accent)' }} />
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: 600, margin: '16px 0 8px 0' }}>
                No Gifts Found Matching “{query}”
              </h3>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '24px' }}>
                We couldn't find an exact match for your search. Try searching for flowers, cakes, hampers, or customized gifts.
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <Link href="/category/flowers" className="btn-pill-dark" style={{ padding: '8px 18px', fontSize: '13px', textDecoration: 'none' }}>
                  Explore Flowers
                </Link>
                <Link href="/category/cakes" className="btn-pill-dark" style={{ padding: '8px 18px', fontSize: '13px', textDecoration: 'none' }}>
                  Explore Cakes
                </Link>
                <Link href="/category/personalized-gifts" className="btn-pill-dark" style={{ padding: '8px 18px', fontSize: '13px', textDecoration: 'none' }}>
                  Personalized Gifts
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <StoreFooter bundle={bundle} />
      <CartDrawer currency={store.currency} />
      <CheckoutModal bundle={bundle} />
    </div>
  );
}
