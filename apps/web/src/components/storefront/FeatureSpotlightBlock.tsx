'use client';

import React from 'react';
import Link from 'next/link';

export interface PillarItem {
  number?: number;
  title: string;
  description: string;
}

interface FeatureSpotlightBlockProps {
  title?: string;
  subtitle?: string;
  centerpieceImageUrl?: string;
  pillars?: PillarItem[];
}

const DEFAULT_PILLARS: PillarItem[] = [
  {
    number: 1,
    title: 'Artisanal Hamper Curation',
    description: 'Hand-assembled with gourmet delicacies, handcrafted brass keepsake wares, and regal satin linings.',
  },
  {
    number: 2,
    title: 'Master Goldsmithing',
    description: 'Certified 18K solid gold, BIS hallmarked creations, and hand-selected rare gemstones.',
  },
  {
    number: 3,
    title: 'Custom Keepsake Trunks',
    description: 'Personalized name engravings, custom colorway ribbons, and bespoke wax-sealed celebration cards.',
  },
  {
    number: 4,
    title: 'Insured White-Glove Dispatch',
    description: 'Discreet tamper-proof packaging, temperature-controlled delivery, and 100% transit insurance.',
  },
];

export const FeatureSpotlightBlock: React.FC<FeatureSpotlightBlockProps> = ({
  title = 'The Art of Bespoke Gifting & Master Goldsmithing.',
  subtitle = '✦ Atelier Distinctions ✦',
  centerpieceImageUrl,
  pillars,
}) => {
  const activePillars = (pillars && pillars.length >= 4) ? pillars : DEFAULT_PILLARS;
  const activeImg = centerpieceImageUrl || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=85';

  return (
    <section
      id="features"
      style={{
        padding: 'clamp(48px, 7vw, 84px) 0',
        backgroundColor: 'var(--surface)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div className="container">
        {/* Section Header with Right-Aligned Pill Button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'clamp(36px, 5vw, 56px)',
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
                marginBottom: '8px',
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
                maxWidth: '680px',
                lineHeight: 1.18,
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
            Explore Catalog
          </Link>
        </div>

        {/* 4 Pillars around Centerpiece Product */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.2fr 1fr',
            gap: 'clamp(24px, 4vw, 40px)',
            alignItems: 'center',
          }}
          className="feature-spotlight-grid"
        >
          {/* Left Column Pillars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Pillar 1 */}
            <div
              style={{
                backgroundColor: 'var(--surface-alt)',
                borderRadius: '18px',
                padding: '24px',
                border: '1px solid var(--border)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--accent-dark)',
                  marginBottom: '10px',
                  fontFamily: 'var(--font-family)',
                }}
              >
                {activePillars[0]?.number || 1}.
              </span>
              <h3
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '20px',
                  fontWeight: 600,
                  color: 'var(--primary)',
                  marginBottom: '8px',
                  letterSpacing: '-0.01em',
                }}
              >
                {activePillars[0]?.title || DEFAULT_PILLARS[0].title}
              </h3>
              <p
                style={{
                  fontSize: '13.5px',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                  margin: 0,
                  fontFamily: 'var(--font-family)',
                }}
              >
                {activePillars[0]?.description || DEFAULT_PILLARS[0].description}
              </p>
            </div>

            {/* Pillar 2 */}
            <div
              style={{
                backgroundColor: 'var(--surface-alt)',
                borderRadius: '18px',
                padding: '24px',
                border: '1px solid var(--border)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--accent-dark)',
                  marginBottom: '10px',
                  fontFamily: 'var(--font-family)',
                }}
              >
                {activePillars[1]?.number || 2}.
              </span>
              <h3
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '20px',
                  fontWeight: 600,
                  color: 'var(--primary)',
                  marginBottom: '8px',
                  letterSpacing: '-0.01em',
                }}
              >
                {activePillars[1]?.title || DEFAULT_PILLARS[1].title}
              </h3>
              <p
                style={{
                  fontSize: '13.5px',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                  margin: 0,
                  fontFamily: 'var(--font-family)',
                }}
              >
                {activePillars[1]?.description || DEFAULT_PILLARS[1].description}
              </p>
            </div>
          </div>

          {/* Center Column Centerpiece Fine Jewels */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
              position: 'relative',
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: '380px',
                aspectRatio: '1/1.1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                borderRadius: '24px',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.08)',
              }}
            >
              <img
                src={activeImg}
                alt="Centerpiece Fine Jewel & Keepsake"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'transform 0.4s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
              />
            </div>
          </div>

          {/* Right Column Pillars */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Pillar 3 */}
            <div
              style={{
                backgroundColor: 'var(--surface-alt)',
                borderRadius: '18px',
                padding: '24px',
                border: '1px solid var(--border)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--accent-dark)',
                  marginBottom: '10px',
                  fontFamily: 'var(--font-family)',
                }}
              >
                {activePillars[2]?.number || 3}.
              </span>
              <h3
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '20px',
                  fontWeight: 600,
                  color: 'var(--primary)',
                  marginBottom: '8px',
                  letterSpacing: '-0.01em',
                }}
              >
                {activePillars[2]?.title || DEFAULT_PILLARS[2].title}
              </h3>
              <p
                style={{
                  fontSize: '13.5px',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                  margin: 0,
                  fontFamily: 'var(--font-family)',
                }}
              >
                {activePillars[2]?.description || DEFAULT_PILLARS[2].description}
              </p>
            </div>

            {/* Pillar 4 */}
            <div
              style={{
                backgroundColor: 'var(--surface-alt)',
                borderRadius: '18px',
                padding: '24px',
                border: '1px solid var(--border)',
              }}
            >
              <span
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--accent-dark)',
                  marginBottom: '10px',
                  fontFamily: 'var(--font-family)',
                }}
              >
                {activePillars[3]?.number || 4}.
              </span>
              <h3
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '20px',
                  fontWeight: 600,
                  color: 'var(--primary)',
                  marginBottom: '8px',
                  letterSpacing: '-0.01em',
                }}
              >
                {activePillars[3]?.title || DEFAULT_PILLARS[3].title}
              </h3>
              <p
                style={{
                  fontSize: '13.5px',
                  lineHeight: 1.6,
                  color: 'var(--text-muted)',
                  margin: 0,
                  fontFamily: 'var(--font-family)',
                }}
              >
                {activePillars[3]?.description || DEFAULT_PILLARS[3].description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
