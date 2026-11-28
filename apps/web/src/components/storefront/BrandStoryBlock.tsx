'use client';

import React from 'react';
import Link from 'next/link';

interface BrandStoryBlockProps {
  title?: string;
  subtitle?: string;
  content?: string;
}

export const BrandStoryBlock: React.FC<BrandStoryBlockProps> = ({
  title = 'The Art of Bespoke Gifting & Haute Joaillerie',
  subtitle = 'Crafted with devotion, cherished across celebrations & generations.',
  content = 'Founded upon the pursuit of timeless elegance, Angel Store unites luxury curated hampers, customizable bespoke gift boxes, and centuries-old fine goldsmithing heritage. Whether tailoring a grand wedding trunk with personalized calligraphy and wax seals, or hand-crafting an 18K solid gold heirloom, every piece is curated to evoke wonder.',
}) => {
  return (
    <section
      id="about"
      style={{
        padding: 'clamp(48px, 7vw, 84px) 0',
        backgroundColor: 'var(--bg)',
        borderTop: '1px solid var(--border)',
      }}
    >
      <div className="container" style={{ maxWidth: '820px', textAlign: 'center' }}>
        <span
          style={{
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--accent-dark)',
            display: 'inline-block',
            marginBottom: '12px',
            fontFamily: 'var(--font-family)',
          }}
        >
          ✦ Atelier, Hampers & Provenance ✦
        </span>
        <h2
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(30px, 4.5vw, 44px)',
            fontWeight: 500,
            color: 'var(--primary)',
            letterSpacing: '-0.02em',
            marginBottom: '12px',
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            style={{
              fontSize: '17px',
              fontWeight: 400,
              color: 'var(--accent-dark)',
              fontFamily: 'var(--font-heading)',
              fontStyle: 'italic',
              marginBottom: '20px',
            }}
          >
            {subtitle}
          </p>
        )}
        <p
          style={{
            fontSize: '15px',
            lineHeight: 1.8,
            color: 'var(--text-muted)',
            marginBottom: '32px',
            fontFamily: 'var(--font-family)',
          }}
        >
          {content}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <Link
            href="/#products"
            className="btn-pill-dark"
            style={{
              backgroundColor: 'var(--primary)',
              border: '1px solid var(--accent)',
            }}
          >
            Explore Collections
          </Link>
          <Link href="/#features" className="btn-pill-outline">
            Our Craftsmanship
          </Link>
        </div>
      </div>
    </section>
  );
};
