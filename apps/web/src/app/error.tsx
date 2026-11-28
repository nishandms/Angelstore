'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('App Router Boundary Error:', error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 20px',
        textAlign: 'center',
        backgroundColor: 'var(--bg)',
      }}
    >
      <span
        style={{
          fontSize: '12px',
          letterSpacing: '2px',
          textTransform: 'uppercase',
          color: 'var(--accent)',
          fontWeight: 700,
          marginBottom: '8px',
        }}
      >
        ✦ Something Went Wrong ✦
      </span>
      <h1
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'clamp(28px, 4vw, 42px)',
          fontWeight: 600,
          color: 'var(--primary)',
          margin: '0 0 16px 0',
        }}
      >
        We are preparing your gift
      </h1>
      <p
        style={{
          color: 'var(--text-muted)',
          fontSize: '15px',
          maxWidth: '440px',
          lineHeight: 1.6,
          margin: '0 0 28px 0',
        }}
      >
        An unexpected error occurred while loading this page. Please try refreshing or return to the main storefront.
      </p>
      <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={() => reset()}
          style={{
            padding: '12px 28px',
            backgroundColor: 'var(--primary)',
            color: '#FFFFFF',
            borderRadius: '30px',
            fontWeight: 600,
            fontSize: '14px',
            cursor: 'pointer',
            border: 'none',
          }}
        >
          Try Again
        </button>
        <Link
          href="/"
          style={{
            padding: '12px 28px',
            backgroundColor: '#FAF5ED',
            color: 'var(--primary)',
            border: '1px solid var(--border-gold)',
            borderRadius: '30px',
            fontWeight: 600,
            fontSize: '14px',
            textDecoration: 'none',
          }}
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
}
