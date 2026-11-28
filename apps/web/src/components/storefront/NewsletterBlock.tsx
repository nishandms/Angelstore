'use client';

import React, { useState } from 'react';
import { GoogleIcon } from '../ui/GoogleIcon';

interface NewsletterBlockProps {
  title?: string;
  subtitle?: string;
  buttonText?: string;
}

export const NewsletterBlock: React.FC<NewsletterBlockProps> = ({
  title = 'The Angel Store Private Salon',
  subtitle = 'Receive privileged access to seasonal hamper releases, rare gemstone acquisitions, and bespoke gifting curation.',
  buttonText = 'Subscribe',
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
    }
  };

  return (
    <section
      id="newsletter"
      style={{
        padding: 'clamp(48px, 7vw, 84px) 20px',
        backgroundColor: 'var(--surface)',
      }}
    >
      <div
        className="container"
        style={{
          maxWidth: '640px',
          textAlign: 'center',
          backgroundColor: 'var(--surface-alt)',
          padding: 'clamp(36px, 6vw, 56px) clamp(20px, 5vw, 40px)',
          borderRadius: '24px',
          boxSizing: 'border-box',
          width: '100%',
          border: '1px solid var(--border)',
        }}
      >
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
          ✦ Private Salon Privilege ✦
        </span>
        <h3
          style={{
            fontFamily: 'var(--font-heading)',
            fontSize: 'clamp(26px, 4.5vw, 38px)',
            fontWeight: 500,
            color: 'var(--primary)',
            marginBottom: '12px',
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </h3>
        <p
          style={{
            fontSize: '14.5px',
            color: 'var(--text-muted)',
            marginBottom: '28px',
            lineHeight: 1.6,
            fontFamily: 'var(--font-family)',
          }}
        >
          {subtitle}
        </p>

        {subscribed ? (
          <div
            style={{
              padding: '16px',
              backgroundColor: '#FFFFFF',
              borderRadius: '9999px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              color: 'var(--primary)',
              fontWeight: 600,
              fontSize: '14px',
              border: '1px solid var(--border)',
              boxShadow: '0 4px 14px rgba(0, 0, 0, 0.05)',
            }}
          >
            <GoogleIcon name="check_circle" size={18} style={{ color: '#10B981' }} />
            <span>Welcome to the Angel Store Salon. Check your inbox soon.</span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="newsletter-form-container"
            style={{
              display: 'flex',
              gap: '10px',
              maxWidth: '460px',
              margin: '0 auto',
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              style={{
                flex: 1,
                padding: '12px 20px',
                borderRadius: '9999px',
                border: '1px solid var(--border)',
                backgroundColor: '#FFFFFF',
                fontSize: '14px',
                color: 'var(--text)',
                outline: 'none',
                fontFamily: 'var(--font-family)',
              }}
            />
            <button
              type="submit"
              className="btn-pill-dark"
              style={{
                padding: '12px 26px',
                fontSize: '13.5px',
                borderRadius: '9999px',
                flexShrink: 0,
                backgroundColor: 'var(--primary)',
                border: '1px solid var(--accent)',
              }}
            >
              Subscribe
            </button>
          </form>
        )}
      </div>
    </section>
  );
};
