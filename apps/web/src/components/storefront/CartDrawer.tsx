'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '../../lib/cartContext';
import { GoogleIcon } from '../ui/GoogleIcon';
import { formatCurrency } from '../../lib/currency';

interface CartDrawerProps {
  currency?: string;
}

export const CartDrawer = ({ currency = 'INR' }: CartDrawerProps): any => {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    removeItem,
    updateQuantity,
    subtotal,
    deliveryFee,
    discountAmount,
    grandTotal,
    deliveryContext,
    setIsCheckoutOpen,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
  } = useCart();

  const [mounted, setMounted] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isCartOpen || !mounted) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setIsApplying(true);
    setCouponMsg(null);
    const res = await applyCouponCode(couponInput.trim());
    setIsApplying(false);

    if (res.success) {
      setCouponMsg({ text: res.message, isError: false });
      setCouponInput('');
    } else {
      setCouponMsg({ text: res.message, isError: true });
    }
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100005,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
    >
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.55)',
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          transition: 'opacity 0.3s ease',
        }}
      />

      {/* Drawer Container */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '460px',
          height: '100%',
          maxHeight: '100dvh',
          overflow: 'hidden',
          backgroundColor: 'var(--bg)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-8px 0 32px rgba(0, 0, 0, 0.25)',
          zIndex: 10,
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
            backgroundColor: '#FFFFFF',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GoogleIcon name="shopping_bag" size={20} style={{ color: 'var(--accent)' }} />
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 600 }}>
              Gifting Bag
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                backgroundColor: '#FAF5ED',
                border: '1px solid var(--border-gold)',
                borderRadius: '12px',
                padding: '2px 8px',
                color: 'var(--primary)',
              }}
            >
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <button
            onClick={() => setIsCartOpen(false)}
            style={{
              padding: '6px',
              borderRadius: '50%',
              color: 'var(--text-muted)',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
            }}
          >
            <GoogleIcon name="close" size={20} />
          </button>
        </div>

        {/* Delivery Context Pill */}
        <div
          style={{
            padding: '10px 18px',
            backgroundColor: '#FAF5ED',
            borderBottom: '1px solid var(--border-gold)',
            fontSize: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: 'var(--primary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <GoogleIcon name="location_on" size={15} style={{ color: 'var(--accent)' }} />
            <span>
              Deliver to: <strong>{deliveryContext.pincode}</strong> ({deliveryContext.city || 'India'})
            </span>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--accent-dark)', fontWeight: 600 }}>
            {deliveryContext.deliverySlotLabel ? deliveryContext.deliverySlotLabel.split('(')[0] : 'Standard'}
          </span>
        </div>

        {/* Cart Items List */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {items.length > 0 ? (
            items.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  gap: '12px',
                  padding: '12px',
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                }}
              >
                <img
                  src={
                    item.product.images?.[0] ||
                    'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=400&q=80'
                  }
                  alt={item.product.title}
                  style={{
                    width: '74px',
                    height: '74px',
                    borderRadius: '8px',
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.25 }}>
                      {item.product.title}
                    </h4>
                    <button
                      onClick={() => removeItem(item.id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '2px' }}
                    >
                      <GoogleIcon name="delete" size={16} />
                    </button>
                  </div>

                  {/* Selected Options / Customizations */}
                  {item.selectedOptions && Object.keys(item.selectedOptions).length > 0 && (
                    <div style={{ marginTop: '4px', fontSize: '11px', color: 'var(--text-muted)' }}>
                      {Object.entries(item.selectedOptions).map(([k, v]) => (
                        <span key={k} style={{ marginRight: '8px' }}>
                          <strong>{k}:</strong> {v}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.cakeMessage && (
                    <div style={{ marginTop: '3px', fontSize: '11px', color: 'var(--accent-dark)', fontWeight: 600 }}>
                      🎂 "{item.cakeMessage}"
                    </div>
                  )}

                  {item.customizations && item.customizations.length > 0 && (
                    <div style={{ marginTop: '3px', fontSize: '11px', color: '#166534' }}>
                      {item.customizations.map((c, i) => (
                        <div key={i}>
                          ✏️ {c.fieldLabel}: <strong>{c.value}</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  {item.addons && item.addons.length > 0 && (
                    <div style={{ marginTop: '3px', fontSize: '11px', color: '#B45309' }}>
                      + Addons: {item.addons.map((a) => a.name).join(', ')}
                    </div>
                  )}

                  {/* Quantity & Item Total */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        border: '1px solid var(--border)',
                        borderRadius: '20px',
                        backgroundColor: '#FAF8F5',
                      }}
                    >
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        style={{ padding: '3px 8px', border: 'none', background: 'none', cursor: 'pointer' }}
                      >
                        <GoogleIcon name="remove" size={12} />
                      </button>
                      <span style={{ fontSize: '12px', fontWeight: 700, padding: '0 6px', minWidth: '18px', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        style={{ padding: '3px 8px', border: 'none', background: 'none', cursor: 'pointer' }}
                      >
                        <GoogleIcon name="add" size={12} />
                      </button>
                    </div>

                    <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary)' }}>
                      {formatCurrency(item.price * item.quantity, currency)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px', color: 'var(--border-gold)' }}>
                <GoogleIcon name="shopping_bag" size={54} />
              </div>
              <h4 style={{ margin: 0, fontSize: '17px', fontWeight: 600, color: 'var(--primary)' }}>
                Your Gifting Bag is Empty
              </h4>
              <p style={{ margin: '6px 0 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                Explore fresh flowers, artisanal cakes, and luxury hampers to add joy.
              </p>
            </div>
          )}
        </div>

        {/* Footer with Coupon, Breakdown & Checkout */}
        {items.length > 0 && (
          <div
            style={{
              padding: '16px 20px',
              borderTop: '1px solid var(--border)',
              backgroundColor: '#FFFFFF',
              boxShadow: '0 -4px 16px rgba(0, 0, 0, 0.05)',
            }}
          >
            {/* Promo Coupon Form */}
            <div style={{ marginBottom: '14px' }}>
              {appliedCoupon ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    backgroundColor: '#F0FDF4',
                    border: '1px solid #DCFCE7',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#15803D',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <GoogleIcon name="local_offer" size={16} />
                    <span>
                      Coupon <strong>{appliedCoupon.code}</strong> Applied (-{formatCurrency(appliedCoupon.discount, currency)})
                    </span>
                  </div>
                  <button
                    onClick={removeCoupon}
                    style={{ background: 'none', border: 'none', color: '#B91C1C', cursor: 'pointer', fontSize: '11px', fontWeight: 600 }}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      setCouponMsg(null);
                    }}
                    placeholder="Enter Coupon (e.g. ANGELGIFT10)"
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid var(--border)',
                      fontSize: '12px',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={isApplying || !couponInput.trim()}
                    style={{
                      padding: '0 14px',
                      backgroundColor: 'var(--primary)',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {isApplying ? '...' : 'Apply'}
                  </button>
                </form>
              )}

              {couponMsg && (
                <div
                  style={{
                    marginTop: '6px',
                    fontSize: '11px',
                    color: couponMsg.isError ? '#B91C1C' : '#15803D',
                  }}
                >
                  {couponMsg.text}
                </div>
              )}
            </div>

            {/* Price Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '13px', marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Items Subtotal</span>
                <span>{formatCurrency(subtotal, currency)}</span>
              </div>

              {discountAmount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803D', fontWeight: 600 }}>
                  <span>Coupon Discount</span>
                  <span>-{formatCurrency(discountAmount, currency)}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                <span>Delivery Charges</span>
                <span>{deliveryFee === 0 ? 'Complimentary' : formatCurrency(deliveryFee, currency)}</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '16px',
                  fontWeight: 700,
                  color: 'var(--primary)',
                  borderTop: '1px dashed var(--border)',
                  paddingTop: '8px',
                  marginTop: '4px',
                }}
              >
                <span>Total Payable</span>
                <span>{formatCurrency(grandTotal, currency)}</span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button
              onClick={() => {
                setIsCartOpen(false);
                setIsCheckoutOpen(true);
              }}
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: '10px',
                backgroundColor: 'var(--primary)',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              }}
            >
              <span>Proceed to Gifting Checkout</span>
              <GoogleIcon name="arrow_forward" size={17} />
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
