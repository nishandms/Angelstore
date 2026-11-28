'use client';

import React from 'react';
import { GoogleIcon } from '../ui/GoogleIcon';

export const CustomerReviewsSection: React.FC = () => {
  const reviews = [
    {
      name: 'Priyanka Sen',
      city: 'Bengaluru',
      occasion: 'Midnight Birthday Surprise',
      rating: 5,
      comment:
        'The Belgian chocolate truffle cake and the scarlet roses arrived at exactly 11:59 PM in Indiranagar! The packaging was so regal and the cake melted in our mouths. Outstanding service!',
      date: '2 days ago',
    },
    {
      name: 'Aditya Oberoi',
      city: 'South Mumbai',
      occasion: '5th Wedding Anniversary',
      rating: 5,
      comment:
        'Ordered the walnut photo frame and royal celebration hamper for my wife. The laser engraving was so crisp and elegant. AngelStore has set a whole new luxury benchmark in gifting.',
      date: '1 week ago',
    },
    {
      name: 'Meera Kulkarni',
      city: 'Pune',
      occasion: 'Sister’s Convocation',
      rating: 5,
      comment:
        'Same-day delivery was completed in under 3 hours! Fresh white lilies and customized chocolates that smelled heavenly. The live tracking gave me complete peace of mind.',
      date: '2 weeks ago',
    },
  ];

  const guarantees = [
    {
      icon: 'verified',
      title: '100% Freshness Promise',
      description: 'Handcrafted daily by master confectioners and artisan florists.',
    },
    {
      icon: 'schedule',
      title: 'Guaranteed Midnight Delivery',
      description: 'Right between 11:00 PM - 11:59 PM to surprise your loved ones.',
    },
    {
      icon: 'security',
      title: 'Secure & Contactless',
      description: 'Strict hygiene protocols with real-time delivery audit milestones.',
    },
    {
      icon: 'favorite_border',
      title: 'Handcrafted With Love',
      description: 'Bespoke customization with handwritten calligraphy cards.',
    },
  ];

  return (
    <section style={{ padding: '60px 0', backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border)' }}>
      <div className="container">
        {/* Trust Guarantees */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '24px',
            marginBottom: '60px',
            padding: '32px 24px',
            backgroundColor: '#FAF5ED',
            borderRadius: '20px',
            border: '1px solid var(--border-gold)',
          }}
        >
          {guarantees.map((g, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent)',
                  flexShrink: 0,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                }}
              >
                <GoogleIcon name={g.icon} size={22} />
              </div>
              <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '15px', fontWeight: 600, color: 'var(--primary)' }}>
                  {g.title}
                </h4>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  {g.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Customer Reviews Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700 }}>
            Real Moments of Delight
          </span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '32px', fontWeight: 600, color: 'var(--primary)', margin: '8px 0 0 0' }}>
            Celebrated by 50,000+ Happy Customers
          </h2>
          <div style={{ width: '48px', height: '2px', backgroundColor: 'var(--accent)', margin: '12px auto 0 auto' }} />
        </div>

        {/* Reviews Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '24px',
          }}
        >
          {reviews.map((r, idx) => (
            <div
              key={idx}
              style={{
                backgroundColor: 'var(--bg)',
                borderRadius: '16px',
                padding: '24px',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#B45309', marginBottom: '12px' }}>
                  {[...Array(r.rating)].map((_, i) => (
                    <span key={i} style={{ fontSize: '16px' }}>★</span>
                  ))}
                </div>
                <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: 'var(--text)', lineHeight: 1.5, fontStyle: 'italic' }}>
                  "{r.comment}"
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--primary)' }}>
                    {r.name}
                  </h4>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {r.city} • <strong style={{ color: 'var(--accent-dark)' }}>{r.occasion}</strong>
                  </span>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {r.date}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
