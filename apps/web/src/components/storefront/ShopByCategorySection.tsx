'use client';

import React from 'react';
import Link from 'next/link';

interface CategoryItem {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
}

interface ShopByCategorySectionProps {
  title?: string;
  subtitle?: string;
  categories?: CategoryItem[];
}

export const ShopByCategorySection: React.FC<ShopByCategorySectionProps> = ({
  title = 'Shop by Category',
  subtitle = 'Curated Gifting Collections',
  categories = [],
}) => {
  const defaultCategories: CategoryItem[] = [
    {
      name: 'Flowers',
      slug: 'flowers',
      description: 'Velvet roses, exotic orchids & hand-tied bouquets',
      imageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Cakes',
      slug: 'cakes',
      description: 'Artisanal Belgian chocolate, truffle & designer photo cakes',
      imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Personalized Gifts',
      slug: 'personalized-gifts',
      description: 'Engraved wooden frames, photo mugs & personalized keepsakes',
      imageUrl: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Gift Hampers',
      slug: 'gift-hampers',
      description: 'Curated royal trunks, gourmet confections & luxury boxes',
      imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Chocolates',
      slug: 'chocolates',
      description: 'Single-origin dark truffles, pralines & celebration boxes',
      imageUrl: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Jewellery',
      slug: 'jewellery',
      description: '18K gold vermeil, moissanite pendants & fine heirlooms',
      imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80',
    },
  ];

  const items = categories.length > 0 ? categories : defaultCategories;

  return (
    <section id="categories" style={{ padding: 'clamp(40px, 6vw, 64px) 0', backgroundColor: 'var(--bg)' }}>
      <div className="container">
        {/* Section Header */}
        <div style={{ textAlign: 'center', marginBottom: 'clamp(28px, 4vw, 40px)' }}>
          <span
            style={{
              fontSize: '11px',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              color: 'var(--accent)',
              fontWeight: 700,
              display: 'inline-block',
            }}
          >
            {subtitle}
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(26px, 4vw, 36px)',
              fontWeight: 600,
              color: 'var(--primary)',
              margin: '8px 0 0 0',
              letterSpacing: '-0.01em',
            }}
          >
            {title}
          </h2>
          <div
            style={{
              width: '48px',
              height: '2px',
              backgroundColor: 'var(--accent)',
              margin: '12px auto 0 auto',
            }}
          />
        </div>

        {/* Categories 6-Column Responsive Grid */}
        <div className="category-grid">
          {items.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              style={{
                textDecoration: 'none',
                color: 'inherit',
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                boxShadow: '0 4px 16px rgba(17, 20, 19, 0.04)',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
              className="category-card-hover"
            >
              {/* 1. Category Photo Showcase (Clean, Unobstructed Image) */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '4 / 3',
                  backgroundColor: '#F4EFE6',
                  overflow: 'hidden',
                }}
              >
                <img
                  src={
                    cat.imageUrl ||
                    'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80'
                  }
                  alt={cat.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="category-card-img"
                />

                {/* Subtle champagne gold divider hairline */}
                <div
                  style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '1.5px',
                    background: 'var(--accent-gold-gradient)',
                  }}
                />
              </div>

              {/* 2. Typographic Card Body (Dedicated Pure White Surface: Maximum WCAG AAA Contrast) */}
              <div
                style={{
                  padding: '14px 14px 12px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  flex: 1,
                  justifyContent: 'space-between',
                  backgroundColor: '#FFFFFF',
                }}
              >
                <div>
                  <h3
                    style={{
                      margin: '0 0 4px 0',
                      fontFamily: 'var(--font-heading)',
                      fontSize: 'clamp(17px, 1.4vw, 19px)',
                      fontWeight: 600,
                      letterSpacing: '0.2px',
                      color: 'var(--primary, #111413)',
                      lineHeight: 1.25,
                    }}
                  >
                    {cat.name}
                  </h3>
                  {cat.description && (
                    <p
                      style={{
                        margin: 0,
                        fontSize: '11.5px',
                        color: 'var(--text-muted, #5F6662)',
                        lineHeight: 1.35,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {cat.description}
                    </p>
                  )}
                </div>

                {/* Card Action Link */}
                <div
                  style={{
                    paddingTop: '10px',
                    marginTop: '10px',
                    borderTop: '1px solid #F4EFE6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase',
                      color: 'var(--accent-dark, #967634)',
                    }}
                  >
                    Explore
                  </span>
                  <span
                    className="category-card-arrow"
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(197, 160, 89, 0.12)',
                      color: 'var(--accent-dark, #967634)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: 700,
                      transition: 'all 0.25s ease',
                    }}
                  >
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
