'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '../../lib/cartContext';
import { StorefrontBundle } from '../../lib/api';
import { OrderTrackingModal } from './OrderTrackingModal';
import { CustomerAuthModal } from './CustomerAuthModal';
import { LocationPickerModal } from './LocationPickerModal';
import { GoogleIcon } from '../ui/GoogleIcon';

interface StoreHeaderProps {
  bundle: StorefrontBundle;
}

export const StoreHeader: React.FC<StoreHeaderProps> = ({ bundle }) => {
  const router = useRouter();
  const { totalItems, setIsCartOpen, deliveryContext } = useCart();
  const { store, categories = [] } = bundle;

  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isLocationOpen, setIsLocationOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  // Fixed top gifting categories if dynamic ones not populated yet
  const defaultCategories = [
    {
      name: 'Flowers',
      slug: 'flowers',
      subs: ['Roses', 'Bouquets', 'Flower Boxes', 'Orchids', 'Mixed Flowers'],
    },
    {
      name: 'Cakes',
      slug: 'cakes',
      subs: ['Birthday Cakes', 'Photo Cakes', 'Chocolate Cakes', 'Designer Cakes', 'Eggless Cakes'],
    },
    {
      name: 'Personalized Gifts',
      slug: 'personalized-gifts',
      subs: ['Photo Frames', 'Personalized Mugs', 'Cushions', 'Name Gifts', 'Photo Gifts'],
    },
    {
      name: 'Gift Hampers',
      slug: 'gift-hampers',
      subs: ['Birthday Hampers', 'Chocolate Hampers', 'Luxury Hampers', 'Festive Hampers'],
    },
    {
      name: 'Chocolates',
      slug: 'chocolates',
      subs: ['Chocolate Boxes', 'Premium Chocolates', 'Assorted Chocolates'],
    },
    {
      name: 'Jewellery',
      slug: 'jewellery',
      subs: ['Earrings', 'Necklaces', 'Bracelets', 'Personalized Jewellery'],
    },
  ];

  return (
    <>
      {/* 1. Promotional Announcement Bar */}
      <div
        style={{
          backgroundColor: '#111413',
          color: '#DFC08A',
          padding: '8px 16px',
          fontSize: '12px',
          fontWeight: 500,
          letterSpacing: '0.8px',
          textAlign: 'center',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          borderBottom: '1px solid rgba(197, 160, 89, 0.25)',
        }}
      >
        <span>✦</span>
        <span>EXPRESS SAME-DAY & MIDNIGHT GIFTING</span>
        <span className="header-desktop-only">✦</span>
        <span className="header-desktop-only" style={{ color: '#FFFFFF', opacity: 0.9 }}>Use Code <strong>ANGELGIFT10</strong> for 10% Off</span>
        <span className="header-desktop-only">✦</span>
      </div>

      {/* 2. Main Store Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', gap: '16px' }}>
          {/* Brand Logo & Tagline */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: 'inherit', flexShrink: 0 }}>
            <img
              src="/angelstore-logo.jpg"
              alt="AngelStore"
              style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }}
            />
            <div>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 700, letterSpacing: '1.5px', display: 'block', color: 'var(--primary)', lineHeight: 1.1 }}>
                {store.name || 'ANGEL STORE'}
              </span>
              <span className="header-desktop-only" style={{ fontSize: '10px', letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--accent-dark)', fontWeight: 600 }}>
                Occasion Gifting & Confections
              </span>
            </div>
          </Link>

          {/* Delivery Location Selector */}
          <button
            onClick={() => setIsLocationOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              backgroundColor: '#FAF5ED',
              border: '1px solid var(--border-gold)',
              borderRadius: '20px',
              cursor: 'pointer',
              color: 'var(--primary)',
              fontSize: '12px',
              fontWeight: 500,
              flexShrink: 0,
            }}
            title="Click to change delivery PIN code"
          >
            <GoogleIcon name="location_on" size={16} />
            <span>
              <span className="header-desktop-only">Deliver to: </span>
              <strong>{deliveryContext.pincode}</strong>
              <span className="header-desktop-only">{deliveryContext.city ? ` (${deliveryContext.city.split(' ')[0]})` : ''}</span>
            </span>
            <GoogleIcon name="keyboard_arrow_down" size={14} />
          </button>

          {/* Global Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            style={{
              flex: 1,
              maxWidth: '460px',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
            }}
            className="header-desktop-only"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search flowers, cakes, hampers, personalized gifts..."
              style={{
                width: '100%',
                padding: '9px 16px 9px 38px',
                borderRadius: '24px',
                border: '1px solid var(--border)',
                backgroundColor: '#F7F5F0',
                fontSize: '13px',
                outline: 'none',
                transition: 'all 0.2s',
              }}
            />
            <div style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
              <GoogleIcon name="search" size={18} />
            </div>
          </form>

          {/* Header Action Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* Track Order */}
            <button
              onClick={() => setIsTrackOpen(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '7px 12px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                backgroundColor: 'transparent',
                color: 'var(--primary)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
              className="header-desktop-only"
            >
              <GoogleIcon name="local_shipping" size={16} />
              <span>Track Order</span>
            </button>

            {/* Account Modal */}
            <button
              onClick={() => setIsAccountOpen(true)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '6px',
              }}
              title="Customer Account"
            >
              <GoogleIcon name="person" size={20} />
            </button>

            {/* Shopping Cart Bag */}
            <button
              onClick={() => setIsCartOpen(true)}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                padding: '7px 14px',
                backgroundColor: 'var(--primary)',
                color: '#FFFFFF',
                borderRadius: '24px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px',
                gap: '6px',
              }}
            >
              <GoogleIcon name="shopping_bag" size={17} />
              <span className="header-desktop-only">Cart</span>
              {totalItems > 0 && (
                <span
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: '#111413',
                    fontSize: '11px',
                    fontWeight: 700,
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar (Only visible on screens <= 768px) */}
        <div className="mobile-search-bar">
          <form
            onSubmit={handleSearchSubmit}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search flowers, cakes, hampers, personalized gifts..."
              style={{
                width: '100%',
                padding: '9px 16px 9px 38px',
                borderRadius: '24px',
                border: '1px solid var(--border)',
                backgroundColor: '#F7F5F0',
                fontSize: '13px',
                outline: 'none',
              }}
            />
            <div style={{ position: 'absolute', left: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
              <GoogleIcon name="search" size={18} />
            </div>
          </form>
        </div>

        {/* 3. Main Category Navigation Rail */}
        <nav
          style={{
            borderTop: '1px solid var(--border)',
            backgroundColor: '#FFFFFF',
            position: 'relative',
          }}
        >
          <div
            className="container no-scrollbar"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
              overflowX: 'auto',
              padding: '0 16px',
              whiteSpace: 'nowrap',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            {defaultCategories.map((cat) => {
              const isOpen = activeDropdown === cat.slug;
              return (
                <div
                  key={cat.slug}
                  onMouseEnter={() => setActiveDropdown(cat.slug)}
                  onMouseLeave={() => setActiveDropdown(null)}
                  style={{ position: 'relative' }}
                >
                  <Link
                    href={`/category/${cat.slug}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '11px 4px',
                      color: 'var(--text)',
                      textDecoration: 'none',
                      fontSize: '13px',
                      fontWeight: 600,
                      letterSpacing: '0.3px',
                      borderBottom: isOpen ? '2px solid var(--accent)' : '2px solid transparent',
                    }}
                  >
                    <span>{cat.name}</span>
                    <GoogleIcon name="keyboard_arrow_down" size={14} />
                  </Link>

                  {/* Dropdown Menu */}
                  {isOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        backgroundColor: '#FFFFFF',
                        border: '1px solid var(--border)',
                        borderRadius: '0 0 10px 10px',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                        padding: '12px 0',
                        minWidth: '200px',
                        zIndex: 60,
                      }}
                    >
                      <div style={{ padding: '0 16px 8px 16px', fontSize: '11px', color: 'var(--accent-dark)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        Browse {cat.name}
                      </div>
                      {cat.subs.map((sub) => {
                        const subSlug = sub.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                        return (
                          <Link
                            key={sub}
                            href={`/category/${cat.slug}?subcategory=${subSlug}`}
                            style={{
                              display: 'block',
                              padding: '6px 16px',
                              fontSize: '13px',
                              color: 'var(--text)',
                              textDecoration: 'none',
                            }}
                            className="dropdown-hover-item"
                          >
                            {sub}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Occasions Shortcut */}
            <Link
              href="/#occasions"
              style={{
                padding: '11px 4px',
                color: 'var(--text)',
                textDecoration: 'none',
                fontSize: '13px',
                fontWeight: 600,
                letterSpacing: '0.3px',
              }}
            >
              Occasions
            </Link>

            {/* Same Day Delivery */}
            <Link
              href="/#same-day"
              style={{
                padding: '11px 4px',
                color: 'var(--accent-dark)',
                textDecoration: 'none',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.3px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>⚡</span>
              <span>Same Day</span>
            </Link>
          </div>
        </nav>
      </header>

      {/* Location Picker Modal */}
      <LocationPickerModal
        isOpen={isLocationOpen}
        onClose={() => setIsLocationOpen(false)}
      />

      {/* Customer Tracking Modal */}
      <OrderTrackingModal
        isOpen={isTrackOpen}
        onClose={() => setIsTrackOpen(false)}
      />

      {/* Customer Auth / Profile Modal */}
      <CustomerAuthModal
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
      />
    </>
  );
};
