import React from 'react';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Link from 'next/link';
import { fetchStorefrontBundle, fetchCategoryProducts } from '../../../lib/api';
import { StoreHeader } from '../../../components/storefront/StoreHeader';
import { StoreFooter } from '../../../components/storefront/StoreFooter';
import { CartDrawer } from '../../../components/storefront/CartDrawer';
import { CheckoutModal } from '../../../components/storefront/CheckoutModal';
import { CategoryListingClient } from './CategoryListingClient';
import { GoogleIcon } from '../../../components/ui/GoogleIcon';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    subcategory?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    sameDayOnly?: string;
    subdomain?: string;
    host?: string;
  }>;
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const [headersList, resolvedParams, resolvedSearchParams] = await Promise.all([
    headers(),
    params,
    searchParams,
  ]);
  const hostHeader = headersList.get('host') || headersList.get('x-forwarded-host') || '';

  const bundle = await fetchStorefrontBundle(hostHeader, resolvedSearchParams);
  const { store } = bundle;

  let categoryData: any = null;
  try {
    categoryData = await fetchCategoryProducts(resolvedParams.slug, resolvedSearchParams);
  } catch (err) {
    console.warn(`Category fetch warning for ${resolvedParams.slug}, falling back:`, err);
    // Find matching category from bundle categories or fallback
    const matchedCat = bundle.categories?.find((c) => c.slug === resolvedParams.slug);
    const matchedProducts = bundle.products.filter(
      (p) => p.category?.toLowerCase() === resolvedParams.slug.replace('-', ' ') ||
             p.category?.toLowerCase().includes(resolvedParams.slug.toLowerCase())
    );

    if (!matchedCat && matchedProducts.length === 0) {
      notFound();
    }

    categoryData = {
      category: matchedCat || {
        id: resolvedParams.slug,
        name: resolvedParams.slug.charAt(0).toUpperCase() + resolvedParams.slug.slice(1).replace('-', ' '),
        slug: resolvedParams.slug,
        description: `Explore our handcrafted ${resolvedParams.slug.replace('-', ' ')} collection.`,
        bannerUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1600&q=85',
        subcategories: [],
      },
      products: matchedProducts,
    };
  }

  const { category, products = [] } = categoryData;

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
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{category.name}</span>
          </div>
        </div>

        {/* Category Hero Banner */}
        <div
          style={{
            position: 'relative',
            backgroundColor: '#111413',
            color: '#FFFFFF',
            padding: ' clamp(40px, 6vw, 70px) 20px',
            textAlign: 'center',
            backgroundImage: category.bannerUrl || category.imageUrl ? `linear-gradient(rgba(17, 20, 19, 0.78), rgba(17, 20, 19, 0.88)), url(${category.bannerUrl || category.imageUrl})` : undefined,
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
              ✦ Artisanal Curation ✦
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
              {category.name}
            </h1>
            {category.description && (
              <p
                style={{
                  fontSize: 'clamp(14px, 2vw, 16px)',
                  color: 'rgba(255, 255, 255, 0.85)',
                  lineHeight: 1.6,
                  margin: '0 auto',
                  maxWidth: '650px',
                }}
              >
                {category.description}
              </p>
            )}
          </div>
        </div>

        {/* Interactive Listing Component with Subcategories & Filters */}
        <CategoryListingClient
          category={category}
          initialProducts={products}
          currency={store.currency}
          activeSubcategory={resolvedSearchParams.subcategory}
        />
      </main>

      <StoreFooter bundle={bundle} />
      <CartDrawer currency={store.currency} />
      <CheckoutModal bundle={bundle} />
    </div>
  );
}
