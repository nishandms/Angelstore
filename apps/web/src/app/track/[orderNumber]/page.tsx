import React from 'react';
import { headers } from 'next/headers';
import Link from 'next/link';
import { fetchStorefrontBundle, trackOrder } from '../../../lib/api';
import { StoreHeader } from '../../../components/storefront/StoreHeader';
import { StoreFooter } from '../../../components/storefront/StoreFooter';
import { CartDrawer } from '../../../components/storefront/CartDrawer';
import { CheckoutModal } from '../../../components/storefront/CheckoutModal';
import { GoogleIcon } from '../../../components/ui/GoogleIcon';
import { formatCurrency } from '../../../lib/currency';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface TrackPageProps {
  params: Promise<{
    orderNumber: string;
  }>;
  searchParams: Promise<{
    subdomain?: string;
    host?: string;
  }>;
}

export default async function TrackPage({ params, searchParams }: TrackPageProps) {
  const [headersList, resolvedParams, resolvedSearchParams] = await Promise.all([
    headers(),
    params,
    searchParams,
  ]);
  const hostHeader = headersList.get('host') || headersList.get('x-forwarded-host') || '';

  const bundle = await fetchStorefrontBundle(hostHeader, resolvedSearchParams);
  const { store } = bundle;

  let orderData: any = null;
  let errorMsg: string | null = null;

  try {
    const res = await trackOrder(resolvedParams.orderNumber);
    orderData = res.order;
  } catch (err: any) {
    errorMsg = err.message || 'Could not find order details';
  }

  const dynamicThemeStyles = `
    :root {
      --primary: #111413;
      --accent: #C5A059;
      --accent-light: #DFC08A;
      --accent-dark: #967634;
      --accent-gold-gradient: linear-gradient(135deg, #DFC08A 0%, #C5A059 50%, #967634 100%);
      --bg: #FAF8F5;
      --surface: #FFFFFF;
      --text: #111413;
      --text-muted: #5F6662;
      --border: #E8E2D6;
      --border-gold: #DFD3C2;
      --font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      --font-heading: 'Cormorant Garamond', 'Playfair Display', Georgia, serif;
    }
  `;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg)' }}>
      <style dangerouslySetInnerHTML={{ __html: dynamicThemeStyles }} />

      <StoreHeader bundle={bundle} />

      <main style={{ flex: 1, padding: '40px 0 80px 0' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' }}>
            <Link href="/" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
              Home
            </Link>
            <span>/</span>
            <span>Live Order Tracking</span>
            <span>/</span>
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>#{resolvedParams.orderNumber}</span>
          </div>

          {orderData ? (
            <div style={{ backgroundColor: 'var(--surface)', borderRadius: '20px', border: '1px solid var(--border)', padding: 'clamp(24px, 4vw, 36px)', boxShadow: '0 8px 32px rgba(0, 0, 0, 0.04)' }}>
              {/* Header Badge & Order Number */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '20px', marginBottom: '28px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: 'var(--accent-dark)', display: 'block', marginBottom: '4px' }}>
                    ✦ Live Gifting Tracker
                  </span>
                  <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                    Order #{orderData.orderNumber}
                  </h1>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      backgroundColor: orderData.status === 'DELIVERED' ? '#DEF7EC' : '#FEF3C7',
                      color: orderData.status === 'DELIVERED' ? '#03543F' : '#92400E',
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '6px 14px',
                      borderRadius: '20px',
                      border: `1px solid ${orderData.status === 'DELIVERED' ? '#31C48D' : '#F59E0B'}`,
                    }}
                  >
                    <GoogleIcon name={orderData.status === 'DELIVERED' ? 'check_circle' : 'schedule'} size={15} />
                    {orderData.status.replace(/_/g, ' ')}
                  </span>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                    Placed on {new Date(orderData.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </div>
              </div>

              {/* Delivery Schedule Banner */}
              <div style={{ backgroundColor: '#FAF5ED', border: '1px solid var(--border-gold)', borderRadius: '14px', padding: '16px 20px', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <GoogleIcon name="local_shipping" size={28} style={{ color: 'var(--accent-dark)' }} />
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-dark)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Delivery Destination & Slot
                  </div>
                  <div style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text)', marginTop: '2px' }}>
                    Recipient: <strong>{orderData.recipientName}</strong> • {orderData.deliveryCity || 'Bengaluru'} ({orderData.deliveryPincode})
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Scheduled for: <strong>{orderData.deliveryDate}</strong> | {orderData.deliverySlotLabel}
                  </div>
                </div>
              </div>

              {/* 6-Stage Timeline */}
              <div style={{ marginBottom: '36px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'var(--text)', marginBottom: '20px' }}>
                  Fulfillment Lifecycle
                </h3>

                <div style={{ position: 'relative', paddingLeft: '32px' }}>
                  {/* Vertical Line */}
                  <div style={{ position: 'absolute', top: '12px', bottom: '12px', left: '11px', width: '2px', backgroundColor: 'var(--border)' }} />

                  {orderData.timeline?.map((step: any, idx: number) => (
                    <div key={idx} style={{ position: 'relative', marginBottom: idx === orderData.timeline.length - 1 ? 0 : '24px' }}>
                      {/* Step Circle Indicator */}
                      <div
                        style={{
                          position: 'absolute',
                          left: '-32px',
                          top: '2px',
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          backgroundColor: step.completed ? 'var(--primary)' : 'var(--surface-alt)',
                          border: step.completed ? '2px solid var(--accent)' : '2px solid var(--border)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          zIndex: 2,
                        }}
                      >
                        {step.completed ? (
                          <GoogleIcon name="check" size={14} style={{ color: '#DFC08A' }} />
                        ) : (
                          <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--text-muted)' }} />
                        )}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}>
                        <h4 style={{ fontSize: '15px', fontWeight: step.completed ? 700 : 500, color: step.completed ? 'var(--text)' : 'var(--text-muted)', margin: 0 }}>
                          {step.title}
                        </h4>
                        {step.date && (
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {new Date(step.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>

                      <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gift Message Card if present */}
              {orderData.giftMessage && (
                <div style={{ backgroundColor: '#FAF8F5', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', marginBottom: '28px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--accent-dark)', marginBottom: '6px' }}>
                    ✦ Greeting Card Message Included:
                  </div>
                  <div style={{ fontSize: '14px', fontStyle: 'italic', color: 'var(--text)', lineHeight: 1.5 }}>
                    “{orderData.giftMessage}”
                  </div>
                </div>
              )}

              {/* Items in Order */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
                <h3 style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.8px', textTransform: 'uppercase', color: 'var(--text)', marginBottom: '16px' }}>
                  Items in this Gift Package
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {orderData.items?.map((item: any) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '14px', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text)' }}>
                          {item.productTitle}
                        </div>
                        {item.variantTitle && (
                          <div style={{ fontSize: '12px', color: 'var(--accent-dark)', fontWeight: 600 }}>
                            Option: {item.variantTitle}
                          </div>
                        )}
                        {item.cakeMessage && (
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            Cake Inscription: “{item.cakeMessage}”
                          </div>
                        )}
                        {item.customizations?.length > 0 && (
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                            {item.customizations.map((c: any) => `${c.fieldLabel}: ${c.value}`).join(' • ')}
                          </div>
                        )}
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          Qty: {item.quantity} × {formatCurrency(item.price, orderData.currency)}
                        </div>
                      </div>

                      <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--primary)' }}>
                        {formatCurrency(item.totalPrice, orderData.currency)}
                      </span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>Total Amount Paid</span>
                  <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--primary)' }}>
                    {formatCurrency(orderData.totalAmount, orderData.currency)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: 'var(--surface)', borderRadius: '20px', border: '1px solid var(--border)' }}>
              <GoogleIcon name="error_outline" size={48} style={{ color: '#EF4444' }} />
              <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '24px', fontWeight: 600, margin: '16px 0 8px 0' }}>
                Order Not Found
              </h2>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '24px' }}>
                {errorMsg || `Could not find an order matching #${resolvedParams.orderNumber}. Please check your order confirmation email or SMS.`}
              </p>
              <Link href="/" className="btn-pill-dark" style={{ padding: '10px 24px', textDecoration: 'none' }}>
                Return to Home
              </Link>
            </div>
          )}
        </div>
      </main>

      <StoreFooter bundle={bundle} />
      <CartDrawer currency={store.currency} />
      <CheckoutModal bundle={bundle} />
    </div>
  );
}
