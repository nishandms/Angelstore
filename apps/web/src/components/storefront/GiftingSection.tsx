'use client';

import React from 'react';
import Link from 'next/link';
import { ProductDTO } from '@angelstore/shared';
import { ProductCard } from './ProductCard';

interface GiftingSectionProps {
  id?: string;
  badgeText?: string;
  title: string;
  subtitle?: string;
  products: ProductDTO[];
  viewAllLink?: string;
  backgroundColor?: string;
  currency?: string;
}

export const GiftingSection: React.FC<GiftingSectionProps> = ({
  id,
  badgeText = 'Handcrafted Luxury',
  title,
  subtitle,
  products = [],
  viewAllLink,
  backgroundColor = 'var(--bg)',
  currency = 'INR',
}) => {
  if (!products || products.length === 0) return null;

  return (
    <section id={id} style={{ padding: '48px 0', backgroundColor, borderTop: '1px solid var(--border)' }}>
      <div className="container">
        {/* Section Header */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            marginBottom: '32px',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '11px',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                color: 'var(--accent)',
                fontWeight: 700,
                display: 'block',
                marginBottom: '4px',
              }}
            >
              {badgeText}
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(22px, 3.5vw, 32px)',
                fontWeight: 600,
                color: 'var(--primary)',
                margin: 0,
                lineHeight: 1.2,
              }}
            >
              {title}
            </h2>
            {subtitle && (
              <p
                style={{
                  margin: '6px 0 0 0',
                  fontSize: '14px',
                  color: 'var(--text-muted)',
                }}
              >
                {subtitle}
              </p>
            )}
          </div>

          {viewAllLink && (
            <Link
              href={viewAllLink}
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--accent-dark)',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                backgroundColor: '#FFFFFF',
                borderRadius: '20px',
                border: '1px solid var(--border-gold)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <span>View All</span>
              <span>→</span>
            </Link>
          )}
        </div>

        {/* Product Grid (Responsive: 4 cols Desktop -> 3 cols Tablet -> 2 cols Mobile) */}
        <div className="product-grid">
          {products.slice(0, 8).map((product) => (
            <ProductCard key={product.id} product={product} currency={currency} />
          ))}
        </div>
      </div>
    </section>
  );
};
