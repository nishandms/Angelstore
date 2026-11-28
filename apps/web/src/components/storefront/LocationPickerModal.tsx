'use client';

import React, { useState } from 'react';
import { useCart } from '../../lib/cartContext';
import { checkServiceability } from '../../lib/api';
import { GoogleIcon } from '../ui/GoogleIcon';

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({ isOpen, onClose }) => {
  const { deliveryContext, setDeliveryContext } = useCart();
  const [pincodeInput, setPincodeInput] = useState(deliveryContext.pincode || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    city?: string;
    state?: string;
    sameDay: boolean;
    midnight: boolean;
  } | null>(null);

  if (!isOpen) return null;

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pincodeInput || pincodeInput.trim().length !== 6) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessInfo(null);

    try {
      const res = await checkServiceability(pincodeInput.trim());
      if (res.isServiceable) {
        setSuccessInfo({
          city: res.city,
          state: res.state,
          sameDay: res.sameDayAvailable,
          midnight: res.midnightAvailable,
        });

        setDeliveryContext({
          pincode: res.pincode,
          city: res.city,
          state: res.state,
          deliveryDate: res.earliestAvailableDate || deliveryContext.deliveryDate,
        });

        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setError(res.message || 'Delivery not available to this PIN code.');
      }
    } catch {
      setError('Failed to check serviceability. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const quickCities = [
    { name: 'Delhi NCR', pin: '110001' },
    { name: 'Mumbai', pin: '400001' },
    { name: 'Bengaluru', pin: '560038' },
    { name: 'Hyderabad', pin: '500081' },
    { name: 'Pune', pin: '411014' },
    { name: 'Kolkata', pin: '700001' },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        backgroundColor: 'rgba(17, 20, 19, 0.7)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '460px',
          padding: '28px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#FAF5ED',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent)',
            }}
          >
            <GoogleIcon name="location_on" size={24} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-heading)', fontSize: '20px', fontWeight: 600 }}>
              Select Delivery Location
            </h3>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>
              Check delivery slots & express availability
            </p>
          </div>
        </div>

        <form onSubmit={handleVerify} style={{ marginTop: '16px' }}>
          <div style={{ position: 'relative', display: 'flex', gap: '8px' }}>
            <input
              type="text"
              maxLength={6}
              value={pincodeInput}
              onChange={(e) => {
                setPincodeInput(e.target.value.replace(/\D/g, ''));
                setError(null);
                setSuccessInfo(null);
              }}
              placeholder="Enter 6-digit PIN code (e.g. 560038)"
              style={{
                flex: 1,
                padding: '12px 16px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                fontSize: '15px',
                outline: 'none',
                fontFamily: 'monospace',
                letterSpacing: '1px',
              }}
            />
            <button
              type="submit"
              disabled={loading || pincodeInput.length !== 6}
              style={{
                padding: '0 20px',
                backgroundColor: 'var(--primary)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                fontSize: '14px',
                cursor: loading ? 'wait' : 'pointer',
                opacity: pincodeInput.length === 6 ? 1 : 0.6,
              }}
            >
              {loading ? 'Checking...' : 'Check'}
            </button>
          </div>
        </form>

        {error && (
          <div
            style={{
              marginTop: '12px',
              padding: '10px 14px',
              backgroundColor: '#FEF2F2',
              border: '1px solid #FEE2E2',
              borderRadius: '8px',
              color: '#B91C1C',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <GoogleIcon name="error_outline" size={18} />
            <span>{error}</span>
          </div>
        )}

        {successInfo && (
          <div
            style={{
              marginTop: '12px',
              padding: '12px 14px',
              backgroundColor: '#F0FDF4',
              border: '1px solid #DCFCE7',
              borderRadius: '8px',
              color: '#15803D',
              fontSize: '13px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
              <GoogleIcon name="check_circle" size={18} />
              <span>Serviceable: {successInfo.city}, {successInfo.state}</span>
            </div>
            <div style={{ marginTop: '4px', fontSize: '12px', color: '#166534', paddingLeft: '24px' }}>
              ✓ Standard Scheduled Delivery Available
              {successInfo.sameDay && <span> | ✓ Same-Day Express</span>}
              {successInfo.midnight && <span> | ✓ Midnight Surprise</span>}
            </div>
          </div>
        )}

        <div style={{ marginTop: '24px' }}>
          <p style={{ margin: '0 0 10px 0', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Popular Delivery Destinations
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {quickCities.map((c) => (
              <button
                key={c.pin}
                onClick={() => {
                  setPincodeInput(c.pin);
                  checkServiceability(c.pin).then((res) => {
                    if (res.isServiceable) {
                      setDeliveryContext({
                        pincode: res.pincode,
                        city: res.city,
                        state: res.state,
                        deliveryDate: res.earliestAvailableDate || deliveryContext.deliveryDate,
                      });
                      onClose();
                    }
                  });
                }}
                style={{
                  padding: '6px 12px',
                  borderRadius: '20px',
                  border: '1px solid var(--border)',
                  backgroundColor: deliveryContext.pincode === c.pin ? '#FAF5ED' : '#FFFFFF',
                  color: deliveryContext.pincode === c.pin ? 'var(--accent-dark)' : 'var(--text)',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span>{c.name}</span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>({c.pin})</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
