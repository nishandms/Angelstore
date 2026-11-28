'use client';

import React, { useState, useMemo } from 'react';
import { ProductDTO } from '@angelstore/shared';
import { ProductCard } from './ProductCard';
import { GoogleIcon } from '../ui/GoogleIcon';

interface FeaturedProductsBlockProps {
  title?: string;
  subtitle?: string;
  products: ProductDTO[];
  currency?: string;
}

export const FeaturedProductsBlock: React.FC<FeaturedProductsBlockProps> = ({
  title = 'New Arrivals & Curated Collections',
  subtitle = 'Discover artisanal luxury gift hampers, bespoke customizable trunks, and certified fine jewelry handcrafted for celebrations.',
  products,
  currency = 'INR',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Compute available categories with their item counts
  const categoryTabs = useMemo(() => {
    const counts: Record<string, number> = {
      All: products.length,
      'Curated Hampers': 0,
      'Custom Hamper Boxes': 0,
      'Fine Jewellery': 0,
    };

    products.forEach((p) => {
      const cat = p.category || '';
      if (cat.includes('Custom')) {
        counts['Custom Hamper Boxes']++;
      } else if (cat.includes('Hamper')) {
        counts['Curated Hampers']++;
      } else {
        counts['Fine Jewellery']++;
      }
    });

    return [
      { key: 'All', label: 'All Collections', count: counts['All'], icon: 'apps' },
      { key: 'Curated Hampers', label: 'Curated Hampers', count: counts['Curated Hampers'], icon: 'card_giftcard' },
      { key: 'Custom Hamper Boxes', label: 'Custom Hamper Boxes', count: counts['Custom Hamper Boxes'], icon: 'inventory_2' },
      { key: 'Fine Jewellery', label: 'Fine Jewellery', count: counts['Fine Jewellery'], icon: 'diamond' },
    ];
  }, [products]);

  // Filtered products list
  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return products;

    return products.filter((p) => {
      const cat = p.category || '';
      if (selectedCategory === 'Custom Hamper Boxes') {
        return cat.includes('Custom');
      }
      if (selectedCategory === 'Curated Hampers') {
        return cat.includes('Hamper') && !cat.includes('Custom');
      }
      if (selectedCategory === 'Fine Jewellery') {
        return !cat.includes('Hamper') && !cat.includes('Custom');
      }
      return p.category === selectedCategory;
    });
  }, [products, selectedCategory]);

  return (
    <section
      id="products"
      style={{
        padding: 'clamp(48px, 7vw, 84px) 0',
        backgroundColor: 'var(--bg)',
        boxSizing: 'border-box',
        width: '100%',
      }}
    >
      <div className="container" style={{ boxSizing: 'border-box' }}>
        {/* Header */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: 'clamp(32px, 5vw, 44px)',
            maxWidth: '720px',
            margin: '0 auto clamp(32px, 5vw, 44px) auto',
            boxSizing: 'border-box',
          }}
        >
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: 'var(--accent-dark)',
              display: 'inline-block',
              marginBottom: '10px',
              fontFamily: 'var(--font-family)',
            }}
          >
            ✦ Artisanal Luxury Catalog ✦
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(32px, 5vw, 48px)',
              fontWeight: 500,
              color: 'var(--text)',
              letterSpacing: '-0.02em',
              marginBottom: subtitle ? '10px' : '0',
            }}
          >
            {title}
          </h2>
          {subtitle && (
            <p
              style={{
                fontSize: '15px',
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                fontFamily: 'var(--font-family)',
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* Collection Filter Tabs */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '8px',
            marginBottom: 'clamp(32px, 5vw, 48px)',
            overflowX: 'auto',
            paddingBottom: '8px',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none',
          }}
        >
          {categoryTabs.map((tab) => {
            const isActive = selectedCategory === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setSelectedCategory(tab.key)}
                type="button"
                className={isActive ? 'btn-pill-dark' : 'btn-pill-outline'}
                style={{
                  padding: '9px 20px',
                  fontSize: '13px',
                  borderRadius: '9999px',
                  cursor: 'pointer',
                  flexShrink: 0,
                  whiteSpace: 'nowrap',
                  backgroundColor: isActive ? 'var(--primary)' : 'var(--surface)',
                  color: isActive ? '#FFFFFF' : 'var(--text)',
                  border: isActive ? '1px solid var(--accent)' : '1px solid var(--border)',
                }}
              >
                <GoogleIcon
                  name={tab.icon}
                  size={15}
                  style={{ color: isActive ? 'var(--accent-light)' : 'var(--accent-dark)' }}
                />
                <span>{tab.label}</span>
                <span
                  style={{
                    fontSize: '11px',
                    opacity: isActive ? 0.8 : 0.6,
                    marginLeft: '4px',
                  }}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        <div
          className="grid-products"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '24px',
          }}
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
