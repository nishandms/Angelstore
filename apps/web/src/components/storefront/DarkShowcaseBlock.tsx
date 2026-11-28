'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '../../lib/cartContext';
import { formatCurrency } from '../../lib/currency';

interface DarkShowcaseBlockProps {
  currency?: string;
  title?: string;
  subtitle?: string;
}

const SIGNATURE_CREATIONS = [
  {
    id: 'sc-1',
    slug: 'nocturne-onyx-gold-architectural-signet-ring',
    title: 'Nocturne Onyx & Gold Signet Ring',
    category: 'FINE JEWELLERY',
    price: 38000,
    compareAtPrice: 45000,
    badge: 'Best Seller',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'sc-2',
    slug: 'seraphina-emerald-diamond-halo-necklace',
    title: 'Seraphina Emerald & Diamond Necklace',
    category: 'FINE JEWELLERY',
    price: 125000,
    compareAtPrice: 145000,
    badge: '18K Solid Gold',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'sc-3',
    slug: 'royal-ceylon-sapphire-platinum-tennis-bracelet',
    title: 'Ceylon Sapphire Tennis Bracelet',
    category: 'FINE JEWELLERY',
    price: 185000,
    compareAtPrice: 215000,
    badge: 'Rare Gemstone',
    image: 'https://images.unsplash.com/photo-1611591475819-79b8b7322e62?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'sc-4',
    slug: 'imperial-wedding-bridal-blessings-hamper-box',
    title: 'Imperial Wedding Blessings Trunk',
    category: 'CURATED HAMPERS',
    price: 18500,
    compareAtPrice: 22000,
    badge: 'Bespoke Keepsake',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80',
  },
];

export const DarkShowcaseBlock: React.FC<DarkShowcaseBlockProps> = ({
  currency = 'INR',
  title = 'Signature Fine Jewels & Keepsakes',
  subtitle = '✦ Connoisseur Selection ✦',
}) => {
  const { addItem } = useCart();

  return (
    <section
      style={{
        padding: 'clamp(48px, 7vw, 84px) 0',
        backgroundColor: 'var(--bg)',
      }}
    >
      <div className="container">
        {/* Header with Right-Aligned Pill Button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'clamp(28px, 4vw, 44px)',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: 'var(--accent-dark)',
                display: 'block',
                marginBottom: '6px',
                fontFamily: 'var(--font-family)',
              }}
            >
              {subtitle}
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(28px, 4.5vw, 44px)',
                fontWeight: 500,
                letterSpacing: '-0.02em',
                color: 'var(--primary)',
              }}
            >
              {title}
            </h2>
          </div>
          <Link
            href="/#products"
            className="btn-pill-dark"
            style={{
              padding: '10px 24px',
              fontSize: '13px',
              fontWeight: 500,
              backgroundColor: 'var(--primary)',
              border: '1px solid var(--accent)',
            }}
          >
            View All Creations
          </Link>
        </div>

        {/* 4 Dark Cards Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
          }}
        >
          {SIGNATURE_CREATIONS.map((item) => (
            <div
              key={item.id}
              className="card-dark"
              style={{
                position: 'relative',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                cursor: 'pointer',
                backgroundColor: '#111413',
                border: '1px solid rgba(197, 160, 89, 0.28)',
                borderRadius: '20px',
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.2)',
              }}
            >
              {/* Badge */}
              <div
                style={{
                  position: 'absolute',
                  top: '16px',
                  left: '16px',
                  backgroundColor: 'var(--accent)',
                  color: '#111413',
                  fontSize: '10.5px',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  letterSpacing: '0.04em',
                }}
              >
                {item.badge}
              </div>

              {/* Product Photo */}
              <div
                style={{
                  width: '100%',
                  aspectRatio: '1/1',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '10px',
                  marginTop: '12px',
                  marginBottom: '16px',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  backgroundColor: '#1A1E1C',
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    transition: 'transform 0.4s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.06)')}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                />
              </div>

              {/* Category */}
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'var(--accent-light)',
                  marginBottom: '4px',
                  fontFamily: 'var(--font-family)',
                }}
              >
                {item.category}
              </span>

              {/* Title */}
              <h4
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '17px',
                  fontWeight: 500,
                  color: '#FFFFFF',
                  marginBottom: '6px',
                  letterSpacing: '0.01em',
                  lineHeight: 1.25,
                }}
              >
                {item.title}
              </h4>

              {/* Price */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  fontFamily: 'var(--font-family)',
                  marginBottom: '14px',
                  marginTop: 'auto',
                }}
              >
                <span>{formatCurrency(item.price, currency)}</span>
                {item.compareAtPrice && (
                  <span
                    style={{
                      fontSize: '12px',
                      color: 'var(--text-muted)',
                      textDecoration: 'line-through',
                      fontWeight: 400,
                    }}
                  >
                    {formatCurrency(item.compareAtPrice, currency)}
                  </span>
                )}
              </div>

              {/* Quick Add Button */}
              <button
                type="button"
                onClick={() => {
                  addItem({
                    id: item.id,
                    storeId: 'angelstore',
                    title: item.title,
                    slug: item.slug,
                    description: 'AngelStore signature heirloom creation',
                    price: item.price,
                    costPrice: item.price * 0.4,
                    compareAtPrice: item.compareAtPrice,
                    inventoryQuantity: 25,
                    category: item.category,
                    status: 'ACTIVE',
                    images: [item.image],
                    trackInventory: true,
                    variants: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  });
                }}
                className="btn-pill-light"
                style={{
                  width: '100%',
                  padding: '9px 14px',
                  fontSize: '12.5px',
                  borderRadius: '9999px',
                  backgroundColor: '#FFFFFF',
                  color: '#111413',
                  border: 'none',
                }}
              >
                Add to Bag
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
