'use client';

import React from 'react';
import Link from 'next/link';

interface RecipientItem {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
}

interface ShopByRecipientSectionProps {
  recipients?: RecipientItem[];
}

export const ShopByRecipientSection: React.FC<ShopByRecipientSectionProps> = ({ recipients = [] }) => {
  const defaultRecipients: RecipientItem[] = [
    {
      name: 'For Her',
      slug: 'for-her',
      description: 'Blooms, jewellery, confections & curated keepsakes',
      imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'For Him',
      slug: 'for-him',
      description: 'Gentleman trunks, dark chocolates & custom barware',
      imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'For Parents',
      slug: 'for-parents',
      description: 'Wellness hampers, blessings & celebratory treats',
      imageUrl: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'For Friends',
      slug: 'for-friends',
      description: 'Photo mugs, treats & cheerful blossom arrangements',
      imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    },
  ];

  const items = recipients.length > 0 ? recipients : defaultRecipients;

  return (
    <section style={{ padding: '48px 0', backgroundColor: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700 }}>
            Thoughtfully Selected
          </span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 600, color: 'var(--primary)', margin: '8px 0 0 0' }}>
            Shop by Recipient
          </h2>
          <div style={{ width: '48px', height: '2px', backgroundColor: 'var(--accent)', margin: '12px auto 0 auto' }} />
        </div>

        <div className="recipient-grid">
          {items.map((r) => (
            <Link
              key={r.slug}
              href={`/recipient/${r.slug}`}
              style={{
                textDecoration: 'none',
                color: 'inherit',
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                padding: '20px',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                transition: 'all 0.25s ease',
              }}
              className="recipient-card-hover"
            >
              <div
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  flexShrink: 0,
                  border: '2px solid var(--border-gold)',
                  backgroundColor: '#FAF5ED',
                }}
              >
                <img
                  src={r.imageUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'}
                  alt={r.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '19px', fontWeight: 600, color: 'var(--primary)' }}>
                  {r.name}
                </h3>
                {r.description && (
                  <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.3 }}>
                    {r.description}
                  </p>
                )}
                <span style={{ fontSize: '11px', color: 'var(--accent-dark)', fontWeight: 600, marginTop: '6px', display: 'inline-block' }}>
                  Explore Gifts →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
