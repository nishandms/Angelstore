'use client';

import React from 'react';
import Link from 'next/link';

interface OccasionItem {
  id?: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
}

interface ShopByOccasionSectionProps {
  occasions?: OccasionItem[];
}

export const ShopByOccasionSection: React.FC<ShopByOccasionSectionProps> = ({ occasions = [] }) => {
  const defaultOccasions: OccasionItem[] = [
    {
      name: 'Birthday',
      slug: 'birthday',
      imageUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Anniversary',
      slug: 'anniversary',
      imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Love & Romance',
      slug: 'love-and-romance',
      imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Wedding',
      slug: 'wedding',
      imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Congratulations',
      slug: 'congratulations',
      imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80',
    },
    {
      name: 'Festive & Celebration',
      slug: 'festive',
      imageUrl: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=400&q=80',
    },
  ];

  const items = occasions.length > 0 ? occasions : defaultOccasions;

  return (
    <section id="occasions" style={{ padding: '48px 0', backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border)' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700 }}>
            Celebrate Every Milestone
          </span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 4vw, 32px)', fontWeight: 600, color: 'var(--primary)', margin: '8px 0 0 0' }}>
            Shop by Occasion
          </h2>
          <div style={{ width: '48px', height: '2px', backgroundColor: 'var(--accent)', margin: '12px auto 0 auto' }} />
        </div>

        <div className="occasion-grid">
          {items.map((occ) => (
            <Link
              key={occ.slug}
              href={`/occasion/${occ.slug}`}
              style={{
                textDecoration: 'none',
                color: 'inherit',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
              className="occasion-card-hover"
            >
              <div
                style={{
                  width: 'clamp(80px, 16vw, 130px)',
                  height: 'clamp(80px, 16vw, 130px)',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: '2px solid var(--border-gold)',
                  boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
                  marginBottom: '12px',
                  position: 'relative',
                  backgroundColor: '#FAF5ED',
                }}
              >
                <img
                  src={occ.imageUrl || 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=400&q=80'}
                  alt={occ.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '17px', fontWeight: 600, color: 'var(--text)' }}>
                {occ.name}
              </h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
