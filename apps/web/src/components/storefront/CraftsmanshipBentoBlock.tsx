'use client';

import React from 'react';
import Link from 'next/link';

export interface BentoCardItem {
  title: string;
  description: string;
  imageUrl?: string;
  ctaText?: string;
}

interface CraftsmanshipBentoBlockProps {
  title?: string;
  subtitle?: string;
  cards?: BentoCardItem[];
}

const DEFAULT_BENTO_CARDS: BentoCardItem[] = [
  {
    title: 'Wax Seals & Calligraphy',
    description: 'Handwritten notes & custom gold crests.',
    imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=300&q=80',
    ctaText: 'More Details',
  },
  {
    title: 'Hallmarked 18K Gold',
    description: 'BIS certified solid gold craftsmanship.',
    imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Rare Gemstones',
    description: 'Certified solitaire diamonds & emeralds.',
    imageUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Keepsake Trunks',
    description: 'Heirloom wooden & velvet trunk boxes.',
    imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Signature Satin Ribbons',
    description: 'Sage green & champagne bow ribbons.',
    imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=300&q=80',
  },
  {
    title: 'Cherished Celebrations',
    description: '10,000+ weddings & festive moments.',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  },
];

export const CraftsmanshipBentoBlock: React.FC<CraftsmanshipBentoBlockProps> = ({
  title = 'Crafted for Beauty and Distinction',
  subtitle = '✦ The Angel Store Standards ✦',
  cards,
}) => {
  const activeCards = (cards && cards.length >= 6) ? cards : DEFAULT_BENTO_CARDS;

  return (
    <section
      style={{
        padding: 'clamp(48px, 7vw, 84px) 0',
        backgroundColor: 'var(--surface)',
      }}
    >
      <div className="container">
        {/* Section Heading */}
        <div style={{ textAlign: 'center', marginBottom: 'clamp(36px, 5vw, 56px)' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: 'var(--accent-dark)',
              display: 'block',
              marginBottom: '8px',
              fontFamily: 'var(--font-family)',
            }}
          >
            {subtitle}
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(32px, 5vw, 48px)',
              fontWeight: 500,
              letterSpacing: '-0.02em',
              color: 'var(--primary)',
            }}
          >
            {title}
          </h2>
        </div>

        {/* 6 Cards Grid (Bento Style from Reference) */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '20px',
          }}
          className="bento-grid-responsive"
        >
          {activeCards.map((card, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: 'var(--surface-alt)',
                borderRadius: '20px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '260px',
                position: 'relative',
                overflow: 'hidden',
                border: '1px solid var(--border)',
              }}
            >
              <div>
                <h3
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '20px',
                    fontWeight: 600,
                    color: 'var(--primary)',
                    marginBottom: '4px',
                  }}
                >
                  {card.title}
                </h3>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                  {card.description}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: card.ctaText ? 'space-between' : 'center',
                  marginTop: '16px',
                }}
              >
                {card.ctaText && (
                  <Link
                    href="/#products"
                    className="btn-pill-dark"
                    style={{
                      padding: '7px 16px',
                      fontSize: '11px',
                      fontWeight: 500,
                      backgroundColor: 'var(--primary)',
                    }}
                  >
                    {card.ctaText}
                  </Link>
                )}
                {card.imageUrl && (
                  <img
                    src={card.imageUrl}
                    alt={card.title}
                    style={{
                      width: '120px',
                      height: '120px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                    }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
