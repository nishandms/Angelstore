'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useCart } from '../../lib/cartContext';
import { submitCheckout, StorefrontBundle, checkServiceability, fetchDeliverySlots } from '../../lib/api';
import { OrderTrackingModal } from './OrderTrackingModal';
import { GoogleIcon } from '../ui/GoogleIcon';
import { formatCurrency } from '../../lib/currency';
import { DeliverySlotDTO } from '@angelstore/shared';

interface CheckoutModalProps {
  bundle: StorefrontBundle;
}

export const CheckoutModal = ({ bundle }: CheckoutModalProps): any => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    items,
    subtotal,
    deliveryFee: contextDeliveryFee,
    discountAmount,
    grandTotal,
    deliveryContext,
    setDeliveryContext,
    appliedCoupon,
    clearCart,
  } = useCart();

  const { store } = bundle;
  const currency = store.currency || 'INR';

  // Sender details
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');

  // Recipient details
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [pincode, setPincode] = useState(deliveryContext.pincode || '560038');
  const [city, setCity] = useState(deliveryContext.city || 'Bengaluru');
  const [state, setState] = useState(deliveryContext.state || 'Karnataka');

  // Delivery Scheduling
  const [deliveryDate, setDeliveryDate] = useState(
    deliveryContext.deliveryDate || new Date().toISOString().split('T')[0]
  );
  const [deliverySlots, setDeliverySlots] = useState<{ method: string; code: string; fee: number; slots: DeliverySlotDTO[] }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<{ label: string; code: string; fee: number }>({
    label: deliveryContext.deliverySlotLabel || 'Standard Delivery (09:00 AM - 01:00 PM)',
    code: deliveryContext.deliveryMethodCode || 'STANDARD',
    fee: deliveryContext.deliveryFee || 0,
  });

  // Gift Message
  const [giftMessage, setGiftMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'ONLINE' | 'COD'>('ONLINE');

  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [trackingOrderNumber, setTrackingOrderNumber] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch available delivery methods & slots when date or pincode changes
  useEffect(() => {
    if (!pincode || pincode.length !== 6 || !deliveryDate) return;

    let isMounted = true;
    setLoadingSlots(true);

    fetchDeliverySlots(pincode, deliveryDate)
      .then((res) => {
        if (isMounted && res.methods && res.methods.length > 0) {
          const list = res.methods.map((m: any) => ({
            method: m.name,
            code: m.code,
            fee: m.basePrice,
            slots: m.slots,
          }));
          setDeliverySlots(list);

          // Default to first slot of standard or first method
          const firstMethod = list[0];
          if (firstMethod && firstMethod.slots.length > 0) {
            setSelectedSlot({
              label: `${firstMethod.slots[0].slotLabel}`,
              code: firstMethod.code,
              fee: firstMethod.fee,
            });
            setDeliveryContext({
              deliveryFee: firstMethod.fee,
              deliverySlotLabel: firstMethod.slots[0].slotLabel,
              deliveryMethodCode: firstMethod.code as any,
            });
          }
        }
      })
      .catch((err) => console.warn('Failed to load slots:', err))
      .finally(() => {
        if (isMounted) setLoadingSlots(false);
      });

    return () => {
      isMounted = false;
    };
  }, [pincode, deliveryDate]);

  if (!isCheckoutOpen || !mounted) return null;

  const currentTotal = Math.max(0, subtotal - discountAmount + selectedSlot.fee);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName || !senderEmail || !recipientName || !recipientPhone || !deliveryAddress || items.length === 0) {
      setError('Please fill in all recipient, delivery address, and sender details.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const orderPayload = {
        customerName: senderName,
        customerEmail: senderEmail,
        customerPhone: senderPhone,
        senderName,
        senderEmail,
        senderPhone,
        recipientName,
        recipientPhone,
        deliveryPincode: pincode,
        deliveryCity: city,
        deliveryState: state,
        deliveryAddress,
        deliveryDate,
        deliverySlotLabel: selectedSlot.label,
        deliveryMethodCode: selectedSlot.code,
        deliveryFee: selectedSlot.fee,
        giftMessage: giftMessage.trim() || undefined,
        couponCode: appliedCoupon?.code || undefined,
        paymentMethod,
        shippingAddress: {
          fullName: recipientName,
          street: deliveryAddress,
          city,
          state,
          postalCode: pincode,
          country: 'India',
        },
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId || undefined,
          quantity: i.quantity,
          cakeMessage: i.cakeMessage,
          photoUrl: i.photoUrl,
          selectedOptions: i.selectedOptions,
          customizations: i.customizations,
        })),
      };

      const res = await submitCheckout(orderPayload);
      setCompletedOrder(res);
      clearCart();
    } catch (err: any) {
      setError(err.message || 'Checkout failed. Please check your information and try again.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100010,
        backgroundColor: 'rgba(17, 20, 19, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        overflowY: 'auto',
      }}
      onClick={() => setIsCheckoutOpen(false)}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '92vh',
          overflowY: 'auto',
          padding: '28px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.3)',
          border: '1px solid var(--border-gold)',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={() => setIsCheckoutOpen(false)}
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

        {completedOrder ? (
          /* Order Confirmation Screen */
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                backgroundColor: '#F0FDF4',
                color: '#15803D',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 16px auto',
              }}
            >
              <GoogleIcon name="check_circle" size={42} />
            </div>

            <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700 }}>
              Celebration Scheduled
            </span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: 600, color: 'var(--primary)', margin: '6px 0' }}>
              Gift Order Confirmed!
            </h2>
            <p style={{ margin: '0 0 20px 0', fontSize: '14px', color: 'var(--text-muted)' }}>
              Thank you, {senderName || 'Customer'}! We are preparing your heartfelt surprise for {recipientName}.
            </p>

            {/* Order details summary card */}
            <div
              style={{
                backgroundColor: 'var(--bg)',
                borderRadius: '12px',
                padding: '20px',
                border: '1px solid var(--border)',
                textAlign: 'left',
                marginBottom: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                fontSize: '13px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Order Reference:</span>
                <strong style={{ fontFamily: 'monospace', fontSize: '15px', color: 'var(--primary)' }}>
                  {completedOrder.order?.orderNumber}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Recipient:</span>
                <span>{completedOrder.order?.recipientName || recipientName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Scheduled Delivery:</span>
                <span>
                  {completedOrder.order?.deliveryDate || deliveryDate} • {completedOrder.order?.deliverySlotLabel || selectedSlot.label}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Total Paid:</span>
                <strong style={{ color: 'var(--accent-dark)' }}>
                  {formatCurrency(completedOrder.order?.totalAmount || currentTotal, currency)}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button
                onClick={() => {
                  setTrackingOrderNumber(completedOrder.order?.orderNumber);
                }}
                style={{
                  padding: '12px 24px',
                  backgroundColor: 'var(--primary)',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <GoogleIcon name="local_shipping" size={18} />
                <span>Track Gift Live</span>
              </button>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                style={{
                  padding: '12px 20px',
                  backgroundColor: '#FFFFFF',
                  color: 'var(--primary)',
                  border: '1px solid var(--border)',
                  borderRadius: '8px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          /* Main Checkout Form */
          <div>
            <div style={{ marginBottom: '20px' }}>
              <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700 }}>
                Fulfillment & Gifting Details
              </span>
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '26px', fontWeight: 600, color: 'var(--primary)', margin: '4px 0 0 0' }}>
                Gifting Checkout
              </h2>
            </div>

            {error && (
              <div
                style={{
                  padding: '12px',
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

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Section 1: Recipient Information */}
              <div style={{ backgroundColor: 'var(--bg)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GoogleIcon name="person_pin" size={18} />
                  <span>1. Recipient Information (Who is this gift for?)</span>
                </h4>

                <div className="checkout-grid-2">
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      Recipient Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="e.g. Priya Sharma"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      Recipient Phone (For Delivery Delivery) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                    />
                  </div>
                </div>

                <div style={{ marginTop: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                    Delivery Street Address (Flat / House No / Landmark) *
                  </label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="e.g. Flat 301, Palm Court, 100ft Road"
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                  />
                </div>

                <div className="checkout-grid-3" style={{ marginTop: '12px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      State
                    </label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Delivery Date & Slot Selector */}
              <div style={{ backgroundColor: 'var(--bg)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GoogleIcon name="event" size={18} />
                  <span>2. Delivery Date & Time Slot</span>
                </h4>

                <div className="checkout-grid-slot">
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      Delivery Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      Select Time Slot {loadingSlots && '(Loading slots...)'}
                    </label>
                    <select
                      value={`${selectedSlot.code}|${selectedSlot.label}|${selectedSlot.fee}`}
                      onChange={(e) => {
                        const [code, label, fee] = e.target.value.split('|');
                        const feeNum = parseFloat(fee) || 0;
                        setSelectedSlot({ code, label, fee: feeNum });
                        setDeliveryContext({
                          deliverySlotLabel: label,
                          deliveryMethodCode: code as any,
                          deliveryFee: feeNum,
                        });
                      }}
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                    >
                      {deliverySlots.map((m) =>
                        m.slots.map((s) => (
                          <option key={s.id} value={`${m.code}|${s.slotLabel}|${m.fee}`}>
                            {m.method}: {s.slotLabel} {m.fee > 0 ? `(+₹${m.fee})` : '(Free)'}
                          </option>
                        ))
                      )}
                      {deliverySlots.length === 0 && (
                        <option value="STANDARD|Standard Delivery (09:00 AM - 01:00 PM)|0">
                          Standard Delivery (09:00 AM - 01:00 PM) (Free)
                        </option>
                      )}
                    </select>
                  </div>
                </div>
              </div>

              {/* Section 3: Sender Details & Gift Message */}
              <div style={{ backgroundColor: 'var(--bg)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GoogleIcon name="card_giftcard" size={18} />
                  <span>3. Sender Details & Gift Message</span>
                </h4>

                <div className="checkout-grid-2">
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      Your Name (Sender) *
                    </label>
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                      Your Email (For Order Confirmation) *
                    </label>
                    <input
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="rahul@example.com"
                      style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                    />
                  </div>
                </div>

                <div style={{ marginTop: '12px' }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '4px' }}>
                    Personal Gift Message (Handwritten on cotton card)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={200}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="e.g. Happy Birthday to the sweetest sister! Wishing you laughter, health, and joy always."
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid var(--border)', fontSize: '13px' }}
                  />
                </div>
              </div>

              {/* Section 4: Payment Method */}
              <div style={{ backgroundColor: 'var(--bg)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: '15px', fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <GoogleIcon name="payment" size={18} />
                  <span>4. Payment Method</span>
                </h4>

                <div style={{ display: 'flex', gap: '16px' }}>
                  <label
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: '8px',
                      border: paymentMethod === 'ONLINE' ? '2px solid var(--accent)' : '1px solid var(--border)',
                      backgroundColor: paymentMethod === 'ONLINE' ? '#FAF5ED' : '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'ONLINE'}
                      onChange={() => setPaymentMethod('ONLINE')}
                    />
                    <div>
                      <strong style={{ display: 'block', fontSize: '13px' }}>Online Payment</strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>UPI, Credit / Debit Cards, Netbanking</span>
                    </div>
                  </label>

                  <label
                    style={{
                      flex: 1,
                      padding: '12px',
                      borderRadius: '8px',
                      border: paymentMethod === 'COD' ? '2px solid var(--accent)' : '1px solid var(--border)',
                      backgroundColor: paymentMethod === 'COD' ? '#FAF5ED' : '#FFFFFF',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'COD'}
                      onChange={() => setPaymentMethod('COD')}
                    />
                    <div>
                      <strong style={{ display: 'block', fontSize: '13px' }}>Cash on Delivery</strong>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Pay upon physical recipient arrival</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Order Final Summary & Submit */}
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#FAF8F5',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Total Payable ({items.length} items):</span>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-heading)' }}>
                    {formatCurrency(currentTotal, currency)}
                  </div>
                  {selectedSlot.fee > 0 && (
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      Includes {formatCurrency(selectedSlot.fee, currency)} {selectedSlot.code} delivery fee
                    </span>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    padding: '14px 28px',
                    backgroundColor: 'var(--primary)',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '15px',
                    cursor: loading ? 'wait' : 'pointer',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    opacity: loading ? 0.7 : 1,
                  }}
                >
                  {loading ? 'Processing Order...' : 'Place Gift Order'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Embedded Live Tracking Modal */}
      {trackingOrderNumber && (
        <OrderTrackingModal
          isOpen={true}
          orderNumber={trackingOrderNumber}
          onClose={() => {
            setTrackingOrderNumber(null);
            setIsCheckoutOpen(false);
          }}
        />
      )}
    </div>,
    document.body
  );
};
