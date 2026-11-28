'use client';

import React from 'react';
import Link from 'next/link';

interface OccasionsBannerBlockProps {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  imageUrl?: string;
}

export const OccasionsBannerBlock: React.FC<OccasionsBannerBlockProps> = ({
  title = 'Modern Elegance For Every Occasion',
  subtitle = 'A Perfect Balance Of Thoughtful Gifting, Heirloom Hampers, And Certified Fine Jewelry For Every Cherished Moment.',
  ctaText = 'Explore Our Collections',
  ctaLink = '/#products',
  imageUrl,
}) => {
  const activeImage = imageUrl || 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=800&q=85';
  return (
    <section
      style={{
        padding: 'clamp(32px, 5vw, 64px) 20px',
        backgroundColor: 'var(--bg)',
      }}
    >
      <div
        className="container occasions-banner-grid"
        style={{
          backgroundColor: 'var(--surface)',
          borderRadius: '28px',
          overflow: 'hidden',
          padding: 'clamp(36px, 5vw, 64px)',
          display: 'grid',
          gridTemplateColumns: '1.1fr 0.9fr',
          gap: '40px',
          alignItems: 'center',
          position: 'relative',
          border: '1px solid var(--border)',
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.04)',
        }}
      >
        {/* Left Column Copy */}
        <div style={{ maxWidth: '480px' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--accent-dark)',
              display: 'block',
              marginBottom: '10px',
              fontFamily: 'var(--font-family)',
            }}
          >
            ✦ Celebrations & Milestones ✦
          </span>

          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(32px, 5vw, 48px)',
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: '-0.02em',
              color: 'var(--primary)',
              marginBottom: '16px',
            }}
          >
            {title}
          </h2>

          <p
            style={{
              fontSize: 'clamp(14px, 1.8vw, 15px)',
              color: 'var(--text-muted)',
              lineHeight: 1.6,
              marginBottom: '28px',
              fontFamily: 'var(--font-family)',
            }}
          >
            {subtitle}
          </p>

          <div style={{ marginBottom: '28px' }}>
            <Link
              href={ctaLink || '/#products'}
              className="btn-pill-dark"
              style={{
                padding: '12px 28px',
                fontSize: '13.5px',
                fontWeight: 500,
                backgroundColor: 'var(--primary)',
                border: '1px solid var(--accent)',
              }}
            >
              {ctaText || 'Explore Our Collections'}
            </Link>
          </div>

          {/* Reviews Star Row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '2px', color: 'var(--accent)', fontSize: '15px' }}>
              <span>★</span>
              <span>★</span>
              <span>★</span>
              <span>★</span>
              <span>★</span>
            </div>
            <span
              style={{
                fontSize: '12.5px',
                color: 'var(--text-muted)',
                fontWeight: 500,
                fontFamily: 'var(--font-family)',
              }}
            >
              (2,743 Verified Reviews)
            </span>
          </div>
        </div>

        {/* Right Column Fine Jewelry & Hamper Display */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '380px',
              aspectRatio: '1/1',
              position: 'relative',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow: '0 16px 36px rgba(0, 0, 0, 0.08)',
              border: '1px solid var(--border)',
            }}
          >
            <img
              src={activeImage}
              alt="Angel Store Curated Collection"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: 'scale(1.04)',
                transition: 'transform 0.5s ease',
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
