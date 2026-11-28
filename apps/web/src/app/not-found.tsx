import React from 'react';
import Link from 'next/link';

export default function NotFound() {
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
        ✦ Page Not Found ✦
      </span>
      <h1
        style={{
          fontFamily: 'var(--font-heading)',
          fontSize: ' clamp(36px, 5vw, 56px)',
          fontWeight: 600,
          color: 'var(--primary)',
          margin: '0 0 16px 0',
        }}
      >
        404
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
        The gifting collection, occasion, or product you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        style={{
          padding: '12px 32px',
          backgroundColor: 'var(--primary)',
          color: '#FFFFFF',
          borderRadius: '30px',
          fontWeight: 600,
          fontSize: '14px',
          textDecoration: 'none',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        }}
      >
        Return to Home
      </Link>
    </div>
  );
}
