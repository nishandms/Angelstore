import React from 'react';
import Link from 'next/link';
import { StorefrontBundle } from '../../lib/api';
import { GoogleIcon } from '../ui/GoogleIcon';

interface StoreFooterProps {
  bundle: StorefrontBundle;
}

export const StoreFooter: React.FC<StoreFooterProps> = ({ bundle }) => {
  const { store } = bundle;

  return (
    <footer
      style={{
        backgroundColor: '#FFFFFF',
        borderTop: '1px solid var(--border)',
        padding: '56px 0 28px 0',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '36px',
            marginBottom: '40px',
          }}
        >
          {/* Brand & Mission */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <img
                src="/angelstore-logo.jpg"
                alt="Angel Store"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  objectFit: 'cover',
                  border: '1px solid var(--border)',
                }}
              />
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '20px',
                  fontWeight: 700,
                  letterSpacing: '1.5px',
                  color: 'var(--primary)',
                  textTransform: 'uppercase',
                }}
              >
                {store.name || 'ANGEL STORE'}
              </span>
            </div>
            <p
              style={{
                fontSize: '13px',
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                margin: '0 0 16px 0',
              }}
            >
              India’s premier gifting destination. Fresh artisanal flowers, handcrafted gourmet cakes, bespoke customized keepsakes, and luxury celebration hampers delivered across 500+ Indian cities.
            </p>
            <div style={{ display: 'flex', gap: '8px', color: 'var(--accent)' }}>
              <span>✦</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--primary)' }}>
                Midnight & Express Delivery Guaranteed
              </span>
            </div>
          </div>

          {/* Gifting Categories */}
          <div>
            <h4
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '17px',
                fontWeight: 600,
                color: 'var(--primary)',
                marginBottom: '14px',
              }}
            >
              Gifting Categories
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <li><Link href="/category/flowers" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Fresh Flowers & Bouquets</Link></li>
              <li><Link href="/category/cakes" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Artisanal Gourmet Cakes</Link></li>
              <li><Link href="/category/personalized-gifts" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Personalized Photo Gifts</Link></li>
              <li><Link href="/category/gift-hampers" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Curated Luxury Hampers</Link></li>
              <li><Link href="/category/chocolates" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Belgian Pralines & Truffles</Link></li>
              <li><Link href="/category/jewellery" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Haute Fine Jewellery</Link></li>
            </ul>
          </div>

          {/* Occasions */}
          <div>
            <h4
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '17px',
                fontWeight: 600,
                color: 'var(--primary)',
                marginBottom: '14px',
              }}
            >
              Shop By Occasion
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <li><Link href="/occasion/birthday" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Birthday Celebrations</Link></li>
              <li><Link href="/occasion/anniversary" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Anniversary Specials</Link></li>
              <li><Link href="/occasion/love-and-romance" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Love & Romance</Link></li>
              <li><Link href="/occasion/wedding" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Royal Wedding Gifts</Link></li>
              <li><Link href="/occasion/congratulations" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Congratulations & Milestones</Link></li>
              <li><Link href="/occasion/festive" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>Festive Celebrations</Link></li>
            </ul>
          </div>

          {/* Customer Care & Policies */}
          <div>
            <h4
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '17px',
                fontWeight: 600,
                color: 'var(--primary)',
                marginBottom: '14px',
              }}
            >
              Customer Concierge
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <li style={{ color: 'var(--text-muted)' }}>📍 7 Days a Week: 8:00 AM - 11:30 PM</li>
              <li style={{ color: 'var(--text-muted)' }}>📞 Support: +91 98765 43210</li>
              <li style={{ color: 'var(--text-muted)' }}>✉️ care@angelstore.com</li>
              <li style={{ marginTop: '8px' }}>
                <span style={{ color: 'var(--accent-dark)', fontWeight: 600 }}>• Same Day & Midnight Delivery Policy</span>
              </li>
              <li>
                <span style={{ color: 'var(--text-muted)' }}>• 100% Quality & Freshness Guarantee</span>
              </li>
              <li>
                <span style={{ color: 'var(--text-muted)' }}>• Easy Cancellation & Refund Terms</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '12px',
            color: 'var(--text-muted)',
          }}
        >
          <span>
            © {new Date().getFullYear()} {store.name || 'AngelStore'}. All Rights Reserved. Handcrafted with precision.
          </span>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>PIN Code Coverage</span>
            <span>Live Tracking</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
