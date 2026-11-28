'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { GoogleIcon } from '../ui/GoogleIcon';
import { formatCurrency } from '../../lib/currency';

interface CustomerAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectOrderToTrack?: (orderNumber: string) => void;
}

export const CustomerAuthModal = ({
  isOpen,
  onClose,
  onSelectOrderToTrack,
}: CustomerAuthModalProps): any => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Customer session state
  const [customer, setCustomer] = useState<{ id: string; name: string; email: string } | null>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Check localStorage for saved customer session
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem('angelstore_customer');
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          setCustomer(parsed);
          fetchCustomerOrders(parsed.email);
        } catch {}
      }
    }
  }, [isOpen]);

  const fetchCustomerOrders = async (custEmail: string) => {
    try {
      setOrdersLoading(true);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${apiUrl}/api/storefront/customer/orders?email=${encodeURIComponent(custEmail)}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (e) {
      console.warn('Failed to load orders:', e);
    } finally {
      setOrdersLoading(false);
    }
  };

  if (!isOpen || !mounted) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const endpoint = mode === 'LOGIN' ? '/api/storefront/auth/login' : '/api/storefront/auth/register';
      const body = mode === 'LOGIN' ? { email, password } : { name, email, password };

      const res = await fetch(`${apiUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please check credentials.');
        return;
      }

      // Persist customer in localStorage
      localStorage.setItem('angelstore_customer', JSON.stringify(data.customer));
      if (data.token) {
        localStorage.setItem('angelstore_customer_token', data.token);
      }

      setCustomer(data.customer);
      await fetchCustomerOrders(data.customer.email);
    } catch (err: any) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('angelstore_customer');
    localStorage.removeItem('angelstore_customer_token');
    setCustomer(null);
    setOrders([]);
  };

  return createPortal(
    <div
      className="modal-overlay"
      onClick={onClose}
    >
      <div
        className="modal-dialog"
        style={{
          maxWidth: '520px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontFamily: "var(--font-heading)", fontSize: '24px', fontWeight: 500, color: 'var(--text)', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GoogleIcon name="diamond" size={22} style={{ color: 'var(--accent)' }} />
              {customer ? `Welcome, ${customer.name || 'Patron'}!` : mode === 'LOGIN' ? 'Sign In to Atelier Salon' : 'Create Patron Account'}
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px', margin: 0, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              {customer ? 'Manage your bespoke jewelry acquisitions and insured shipments.' : 'Access exclusive salon viewings, insured order tracking, and priority concierge.'}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: '#F1F5F9',
              border: 'none',
              borderRadius: '50%',
              width: '34px',
              height: '34px',
              cursor: 'pointer',
              color: '#475569',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <GoogleIcon name="close" size={18} />
          </button>
        </div>

        {/* Logged in state: Account & Orders */}
        {customer ? (
          <div>
            <div
              style={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                padding: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <GoogleIcon name="person" size={20} style={{ color: '#475569' }} />
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{customer.name}</div>
                  <div style={{ fontSize: '12px', color: '#64748B' }}>{customer.email}</div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  backgroundColor: '#F1F5F9',
                  border: '1px solid #CBD5E1',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#475569',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <GoogleIcon name="logout" size={14} />
                Sign Out
              </button>
            </div>

            <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <GoogleIcon name="receipt_long" size={18} style={{ color: '#0F172A' }} />
              Your Orders ({orders.length})
            </h4>

            {ordersLoading ? (
              <div style={{ textAlign: 'center', padding: '24px', color: '#64748B', fontSize: '13px' }}>
                Loading your orders...
              </div>
            ) : orders.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '32px',
                  backgroundColor: '#F8FAFC',
                  borderRadius: '12px',
                  border: '1px dashed #CBD5E1',
                  color: '#64748B',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                  <GoogleIcon name="shopping_bag" size={36} style={{ color: '#94A3B8' }} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: 600 }}>No orders yet</div>
                <div style={{ fontSize: '12px', marginTop: '4px' }}>Items you purchase will appear here for tracking.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    style={{
                      border: '1px solid #E2E8F0',
                      borderRadius: '12px',
                      padding: '14px',
                      backgroundColor: '#FFFFFF',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <GoogleIcon name="receipt" size={15} style={{ color: '#64748B' }} />
                        Order #{ord.orderNumber}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                        {new Date(ord.createdAt).toLocaleDateString()} • {ord.itemsCount} item(s)
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A', marginTop: '4px' }}>
                        {formatCurrency(ord.totalAmount, 'INR')}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                      <span
                        style={{
                          backgroundColor: ord.status === 'DELIVERED' ? '#DEF7EC' : '#E1EFFE',
                          color: ord.status === 'DELIVERED' ? '#03543F' : '#1E429F',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <GoogleIcon name={ord.status === 'DELIVERED' ? 'check_circle' : 'local_shipping'} size={12} />
                        {ord.status}
                      </span>
                      {onSelectOrderToTrack && (
                        <button
                          onClick={() => {
                            onClose();
                            onSelectOrderToTrack(ord.orderNumber);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#2563EB',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <GoogleIcon name="local_shipping" size={14} />
                          Track Live
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Form for Login / Register */
          <form onSubmit={handleSubmit}>
            {error && (
              <div
                style={{
                  backgroundColor: '#FEE2E2',
                  border: '1px solid #FCA5A5',
                  color: '#991B1B',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  marginBottom: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <GoogleIcon name="error_outline" size={16} />
                {error}
              </div>
            )}

            {mode === 'REGISTER' && (
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  <GoogleIcon name="person" size={16} style={{ color: '#64748B' }} />
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sarah Jenkins"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            )}

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                <GoogleIcon name="mail" size={16} style={{ color: '#64748B' }} />
                Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                <GoogleIcon name="lock" size={16} style={{ color: '#64748B' }} />
                Password *
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  border: '1.5px solid #CBD5E1',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                backgroundColor: '#0F172A',
                color: '#FFFFFF',
                padding: '14px',
                borderRadius: '10px',
                border: 'none',
                fontWeight: 800,
                fontSize: '14px',
                cursor: 'pointer',
                opacity: loading ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <GoogleIcon name={mode === 'LOGIN' ? 'login' : 'person_add'} size={18} />
              {loading ? 'Please wait...' : mode === 'LOGIN' ? 'Sign In to Account' : 'Create Free Account'}
            </button>

            <div style={{ textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#64748B' }}>
              {mode === 'LOGIN' ? "Don't have an account yet? " : 'Already registered with AngelStore? '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode(mode === 'LOGIN' ? 'REGISTER' : 'LOGIN');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563EB',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                {mode === 'LOGIN' ? 'Create Account' : 'Sign In'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
};
