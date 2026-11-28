'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { GoogleIcon } from '../ui/GoogleIcon';
import { formatCurrency } from '../../lib/currency';
import { trackOrder } from '../../lib/api';

interface OrderTrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderNumber?: string;
}

export const OrderTrackingModal = ({
  isOpen,
  onClose,
  orderNumber: initialOrderNumber = '',
}: OrderTrackingModalProps): any => {
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<any | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (initialOrderNumber) {
      setOrderNumber(initialOrderNumber);
      handleTrackQuery(initialOrderNumber);
    }
  }, [initialOrderNumber]);

  if (!isOpen || !mounted) return null;

  const handleTrackQuery = async (num: string) => {
    if (!num.trim()) {
      setError('Please enter your order reference number (e.g. ORD-1001).');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await trackOrder(num.trim());
      setOrder(data.order);
    } catch (err: any) {
      setError(err.message || 'Unable to find order. Please verify your reference number.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return '#059669'; // Emerald
      case 'OUT_FOR_DELIVERY':
      case 'READY_FOR_DISPATCH':
        return '#2563EB'; // Blue
      case 'PREPARING':
      case 'ACCEPTED':
        return '#D97706'; // Amber
      case 'CONFIRMED':
        return '#7C3AED'; // Purple
      case 'CANCELLED':
        return '#DC2626'; // Red
      default:
        return '#64748B'; // Slate
    }
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100020,
        backgroundColor: 'rgba(17, 20, 19, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '600px',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '28px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)',
          border: '1px solid var(--border-gold)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)',
          }}
        >
          <GoogleIcon name="close" size={22} />
        </button>

        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700 }}>
            Live Gifting Fulfillment
          </span>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: 600, color: 'var(--primary)', margin: '4px 0 0 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GoogleIcon name="local_shipping" size={24} style={{ color: 'var(--accent)' }} />
            <span>Track Gift Order</span>
          </h3>
        </div>

        {/* Search input form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleTrackQuery(orderNumber);
          }}
          style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}
        >
          <input
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="Enter Order Number (e.g. ORD-1001)"
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              fontSize: '14px',
              fontFamily: 'monospace',
              letterSpacing: '1px',
              outline: 'none',
            }}
          />
          <button
            type="submit"
            disabled={loading || !orderNumber.trim()}
            style={{
              padding: '0 20px',
              backgroundColor: 'var(--primary)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {error && (
          <div
            style={{
              padding: '12px 14px',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FEE2E2',
              borderRadius: '8px',
              color: '#B91C1C',
              fontSize: '13px',
              marginBottom: '16px',
            }}
          >
            {error}
          </div>
        )}

        {order && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header Status Card */}
            <div
              style={{
                backgroundColor: 'var(--bg)',
                borderRadius: '12px',
                padding: '18px',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Order ID:</span>
                  <div style={{ fontFamily: 'monospace', fontSize: '16px', fontWeight: 700, color: 'var(--primary)' }}>
                    {order.orderNumber}
                  </div>
                </div>

                <span
                  style={{
                    backgroundColor: getStatusColor(order.status),
                    color: '#FFFFFF',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '4px 12px',
                    borderRadius: '20px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {order.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '12px', borderTop: '1px solid var(--border)', paddingTop: '10px' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Recipient: </span>
                  <strong>{order.recipientName || order.customerName}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Destination: </span>
                  <strong>{order.deliveryCity || 'India'} ({order.deliveryPincode})</strong>
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Scheduled Delivery: </span>
                  <strong>{order.deliveryDate} • {order.deliverySlotLabel}</strong>
                </div>
              </div>

              {order.giftMessage && (
                <div
                  style={{
                    marginTop: '10px',
                    padding: '8px 12px',
                    backgroundColor: '#FAF5ED',
                    borderRadius: '8px',
                    border: '1px solid var(--border-gold)',
                    fontSize: '12px',
                    fontStyle: 'italic',
                    color: 'var(--primary)',
                  }}
                >
                  ✉️ "{order.giftMessage}"
                </div>
              )}
            </div>

            {/* Timeline Progress */}
            <div>
              <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', fontWeight: 600, color: 'var(--primary)' }}>
                Fulfillment Journey
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0', position: 'relative', paddingLeft: '24px' }}>
                {/* Vertical Line */}
                <div
                  style={{
                    position: 'absolute',
                    top: '10px',
                    bottom: '10px',
                    left: '8px',
                    width: '2px',
                    backgroundColor: 'var(--border)',
                  }}
                />

                {(order.timeline || []).map((step: any, idx: number) => {
                  return (
                    <div
                      key={idx}
                      style={{
                        position: 'relative',
                        paddingBottom: idx === order.timeline.length - 1 ? '0' : '20px',
                      }}
                    >
                      {/* Step Indicator Dot */}
                      <div
                        style={{
                          position: 'absolute',
                          left: '-24px',
                          top: '2px',
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          backgroundColor: step.completed ? (step.current ? 'var(--accent)' : '#059669') : '#FFFFFF',
                          border: step.completed ? 'none' : '2px solid var(--border)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#FFFFFF',
                          fontSize: '10px',
                        }}
                      >
                        {step.completed && <span>✓</span>}
                      </div>

                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '13px', fontWeight: 600, color: step.completed ? 'var(--primary)' : 'var(--text-muted)' }}>
                            {step.title}
                          </span>
                          {step.date && (
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                              {new Date(step.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </div>
                        <p style={{ margin: '3px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Items summary */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '13px', fontWeight: 600, color: 'var(--primary)' }}>
                Items in Gift Package
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {(order.items || []).map((item: any) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <div>
                      <span>{item.quantity}x {item.productTitle}</span>
                      {item.cakeMessage && (
                        <div style={{ fontSize: '11px', color: 'var(--accent-dark)' }}>
                          Message: "{item.cakeMessage}"
                        </div>
                      )}
                    </div>
                    <span style={{ fontWeight: 600 }}>{formatCurrency(item.totalPrice, order.currency || 'INR')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};
