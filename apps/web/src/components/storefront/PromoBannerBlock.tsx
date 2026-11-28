'use client';

import React from 'react';

interface PromoBannerBlockProps {
  title?: string;
  subtitle?: string;
  badgeText?: string;
  backgroundColor?: string;
  textColor?: string;
}

export const PromoBannerBlock: React.FC<PromoBannerBlockProps> = ({
  title = 'Complimentary White-Glove Insured Delivery',
  subtitle = 'On all fine jewelry, curated hampers, and bespoke gift orders. Fully insured transit with discreet luxury packaging.',
  badgeText = '✦ Privilege Concierge ✦',
  backgroundColor,
  textColor,
}) => {
  return (
    <section
      style={{
        backgroundColor: backgroundColor || '#0B0D11',
        color: textColor || '#FFFFFF',
        padding: 'clamp(36px, 6vw, 56px) 20px',
        textAlign: 'center',
        boxSizing: 'border-box',
        width: '100%',
      }}
    >
      <div className="container" style={{ maxWidth: '780px', margin: '0 auto' }}>
        {badgeText && (
          <span
            style={{
              display: 'inline-block',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              color: '#9CA3AF',
              fontSize: '11px',
              fontWeight: 600,
              padding: '5px 16px',
              borderRadius: '9999px',
              marginBottom: '14px',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              fontFamily: 'var(--font-family)',
            }}
          >
            {badgeText}
          </span>
        )}
        <h3
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(22px, 4vw, 34px)',
            fontWeight: 500,
            letterSpacing: '-0.015em',
            marginBottom: '10px',
            color: '#FFFFFF',
          }}
        >
          {title}
        </h3>
        {subtitle && (
          <p
            style={{
              fontSize: 'clamp(13px, 1.8vw, 15px)',
              lineHeight: 1.6,
              color: '#9CA3AF',
              maxWidth: '620px',
              margin: '0 auto',
              fontFamily: 'var(--font-family)',
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
};
