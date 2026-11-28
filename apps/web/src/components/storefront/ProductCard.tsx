'use client';

import React from 'react';
import Link from 'next/link';
import { ProductDTO } from '@angelstore/shared';
import { useCart } from '../../lib/cartContext';
import { GoogleIcon } from '../ui/GoogleIcon';
import { formatCurrency } from '../../lib/currency';

interface ProductCardProps {
  product: ProductDTO;
  currency?: string;
  themeVariant?: 'light' | 'dark';
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currency = 'INR',
  themeVariant = 'light',
}) => {
  const { addItem } = useCart();
  const rawImage = product.images?.[0];
  const coverImage =
    rawImage && !rawImage.startsWith('file:///')
      ? rawImage
      : 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80';

  const isOutOfStock = product.inventoryQuantity <= 0;
  const isDark = themeVariant === 'dark';

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  const badgeText = product.badge || (discountPercent ? `${discountPercent}% OFF` : null);
  const isPersonalizable = product.isPersonalizable || (product.customizationFields && product.customizationFields.length > 0);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        backgroundColor: isDark ? '#111413' : '#FFFFFF',
        borderRadius: '16px',
        padding: '12px',
        border: isDark ? '1px solid rgba(197, 160, 89, 0.25)' : '1px solid var(--border)',
        transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.03)',
      }}
      className="card-hover-shadow"
    >
      {/* Top Badges Row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          position: 'absolute',
          top: '18px',
          left: '18px',
          right: '18px',
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        {badgeText && (
          <span
            style={{
              backgroundColor: isDark ? 'rgba(197, 160, 89, 0.9)' : '#111413',
              color: isDark ? '#111413' : '#DFC08A',
              fontSize: '10px',
              fontWeight: 700,
              padding: '3px 9px',
              borderRadius: '20px',
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            }}
          >
            {badgeText}
          </span>
        )}

        {product.allowSameDay && (
          <span
            style={{
              backgroundColor: '#FAF5ED',
              color: 'var(--accent-dark)',
              fontSize: '10px',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '20px',
              border: '1px solid var(--border-gold)',
              marginLeft: 'auto',
            }}
          >
            ⚡ Same Day
          </span>
        )}
      </div>

      {/* Product Image */}
      <Link
        href={`/product/${product.slug}`}
        style={{
          display: 'block',
          position: 'relative',
          width: '100%',
          aspectRatio: '1/1',
          borderRadius: '12px',
          overflow: 'hidden',
          backgroundColor: '#FAF8F5',
        }}
      >
        <img
          src={coverImage}
          alt={product.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease',
          }}
          className="product-img-scale"
        />
      </Link>

      {/* Product Content Details */}
      <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Category & Rating */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--accent-dark)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            {product.category || 'Gifts'}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11px', color: '#B45309', fontWeight: 600 }}>
            <span>★</span>
            <span>{product.averageRating || 4.9}</span>
          </div>
        </div>

        {/* Title */}
        <Link
          href={`/product/${product.slug}`}
          style={{
            textDecoration: 'none',
            color: 'inherit',
          }}
        >
          <h3
            style={{
              margin: '0 0 8px 0',
              fontFamily: 'var(--font-heading)',
              fontSize: '17px',
              fontWeight: 600,
              color: isDark ? '#FFFFFF' : 'var(--text)',
              lineHeight: 1.25,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: '42px',
            }}
          >
            {product.title}
          </h3>
        </Link>

        {/* Pricing */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '12px' }}>
          <span
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '18px',
              fontWeight: 700,
              color: isDark ? 'var(--accent-light)' : 'var(--primary)',
            }}
          >
            {formatCurrency(product.price, currency)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span
              style={{
                fontSize: '13px',
                color: 'var(--text-muted)',
                textDecoration: 'line-through',
              }}
            >
              {formatCurrency(product.compareAtPrice, currency)}
            </span>
          )}
          {discountPercent && (
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#15803D' }}>
              ({discountPercent}% off)
            </span>
          )}
        </div>

        {/* Bottom Action Button */}
        <div style={{ marginTop: 'auto' }}>
          {isPersonalizable || (product.options && product.options.length > 0) ? (
            <Link
              href={`/product/${product.slug}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                backgroundColor: '#FAF5ED',
                color: 'var(--primary)',
                border: '1px solid var(--border-gold)',
                fontSize: '13px',
                fontWeight: 600,
                textDecoration: 'none',
                transition: 'all 0.2s',
              }}
            >
              <GoogleIcon name="tune" size={16} />
              <span className="btn-text-full">{isPersonalizable ? 'Personalize & Order' : 'Select Options'}</span>
              <span className="btn-text-short">{isPersonalizable ? 'Personalize' : 'Options'}</span>
            </Link>
          ) : (
            <button
              onClick={() => addItem(product)}
              disabled={isOutOfStock}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                width: '100%',
                padding: '9px 12px',
                borderRadius: '8px',
                backgroundColor: 'var(--primary)',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '13px',
                fontWeight: 600,
                cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                opacity: isOutOfStock ? 0.6 : 1,
                transition: 'all 0.2s',
              }}
            >
              <GoogleIcon name="add_shopping_cart" size={16} />
              <span className="btn-text-full">{isOutOfStock ? 'Out of Stock' : 'Add to Cart'}</span>
              <span className="btn-text-short">{isOutOfStock ? 'Sold Out' : 'Add'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
