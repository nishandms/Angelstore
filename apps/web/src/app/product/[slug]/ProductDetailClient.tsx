'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ProductDTO, ProductAddonDTO } from '@angelstore/shared';
import { useCart } from '../../../lib/cartContext';
import { formatCurrency } from '../../../lib/currency';
import { GoogleIcon } from '../../../components/ui/GoogleIcon';
import { checkServiceability, fetchDeliverySlots } from '../../../lib/api';
import { ProductCard } from '../../../components/storefront/ProductCard';

interface ProductDetailClientProps {
  product: ProductDTO;
  addons?: ProductAddonDTO[];
  relatedProducts?: ProductDTO[];
  currency?: string;
}

export const ProductDetailClient: React.FC<ProductDetailClientProps> = ({
  product,
  addons = [],
  relatedProducts = [],
  currency = 'INR',
}) => {
  const { addItem, deliveryContext, setDeliveryContext, setIsCheckoutOpen } = useCart();

  // Images & Gallery
  const images = product.images && product.images.length > 0
    ? product.images
    : ['https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80'];

  const [selectedImage, setSelectedImage] = useState(images[0]);

  // Options & Values
  const [selectedOptionValues, setSelectedOptionValues] = useState<Record<string, { value: string; priceDelta: number }>>(() => {
    const initial: Record<string, { value: string; priceDelta: number }> = {};
    if (product.options) {
      for (const opt of product.options) {
        const defaultVal = opt.values.find((v) => v.isDefault) || opt.values[0];
        if (defaultVal) {
          initial[opt.name] = { value: defaultVal.value, priceDelta: defaultVal.priceDelta };
        }
      }
    }
    return initial;
  });

  // Customization fields (Message on cake, custom text, photo upload)
  const [customizationValues, setCustomizationValues] = useState<Record<string, string>>({});
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);

  // Add-ons selected
  const [selectedAddons, setSelectedAddons] = useState<ProductAddonDTO[]>([]);

  // Quantity
  const [quantity, setQuantity] = useState(1);

  // Delivery & PIN Checker
  const [pincode, setPincode] = useState(deliveryContext.pincode || '560038');
  const [pincodeChecked, setPincodeChecked] = useState(true);
  const [checkingPin, setCheckingPin] = useState(false);
  const [pinCityInfo, setPinCityInfo] = useState<string>(deliveryContext.city || 'Bengaluru');
  const [pinError, setPinError] = useState<string | null>(null);

  // Delivery Dates & Slots
  const [availableDates, setAvailableDates] = useState<{ date: string; dayName: string }[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    deliveryContext.deliveryDate || new Date().toISOString().split('T')[0]
  );
  const [slotsList, setSlotsList] = useState<{ method: string; code: string; fee: number; slots: any[] }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<{ label: string; code: string; fee: number }>({
    label: deliveryContext.deliverySlotLabel || 'Standard Delivery (09:00 AM - 01:00 PM)',
    code: deliveryContext.deliveryMethodCode || 'STANDARD',
    fee: deliveryContext.deliveryFee || 0,
  });

  // Calculate dynamic price
  const basePrice = product.price;
  const optionsDelta = Object.values(selectedOptionValues).reduce((sum, opt) => sum + opt.priceDelta, 0);
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const unitPrice = basePrice + optionsDelta + addonsTotal;
  const totalPrice = unitPrice * quantity;

  // On mount check serviceability and fetch slots
  useEffect(() => {
    checkServiceability(pincode, product.id)
      .then((res) => {
        if (res.isServiceable) {
          setPincodeChecked(true);
          setPinCityInfo(res.city || 'India');
          setAvailableDates(res.availableDates.map((d) => ({ date: d.date, dayName: d.dayName })));
          if (res.availableDates.length > 0) {
            setSelectedDate(res.availableDates[0].date);
          }
        }
      })
      .catch((err) => console.warn('Serviceability init:', err));
  }, [pincode, product.id]);

  // Fetch slots when selectedDate or pincode changes
  useEffect(() => {
    if (!pincode || pincode.length !== 6 || !selectedDate) return;

    fetchDeliverySlots(pincode, selectedDate, product.id)
      .then((res) => {
        if (res.methods && res.methods.length > 0) {
          const list = res.methods.map((m: any) => ({
            method: m.name,
            code: m.code,
            fee: m.basePrice,
            slots: m.slots,
          }));
          setSlotsList(list);

          const firstM = list[0];
          if (firstM && firstM.slots.length > 0) {
            setSelectedSlot({
              label: `${firstM.slots[0].slotLabel}`,
              code: firstM.code,
              fee: firstM.fee,
            });
          }
        }
      })
      .catch((err) => console.warn('Slots load error:', err));
  }, [pincode, selectedDate, product.id]);

  const handlePincodeVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pincode || pincode.trim().length !== 6) {
      setPinError('Please enter a 6-digit PIN code.');
      return;
    }

    setCheckingPin(true);
    setPinError(null);

    try {
      const res = await checkServiceability(pincode.trim(), product.id);
      if (res.isServiceable) {
        setPincodeChecked(true);
        setPinCityInfo(res.city || 'India');
        setAvailableDates(res.availableDates.map((d) => ({ date: d.date, dayName: d.dayName })));
        if (res.availableDates.length > 0) {
          setSelectedDate(res.availableDates[0].date);
        }
        setDeliveryContext({
          pincode: res.pincode,
          city: res.city,
          state: res.state,
          deliveryDate: res.earliestAvailableDate,
        });
      } else {
        setPincodeChecked(false);
        setPinError(res.message || 'Delivery not available to this PIN code.');
      }
    } catch {
      setPinError('Unable to verify PIN code.');
    } finally {
      setCheckingPin(false);
    }
  };

  const handlePhotoUploadMock = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setUploadedPhotoUrl(url);
    }
  };

  const toggleAddon = (addon: ProductAddonDTO) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id) ? prev.filter((a) => a.id !== addon.id) : [...prev, addon]
    );
  };

  const handleAddToCart = (openCheckout = false) => {
    // Compile chosen options
    const simpleOptions: Record<string, string> = {};
    for (const [k, v] of Object.entries(selectedOptionValues)) {
      simpleOptions[k] = v.value;
    }

    // Compile customizations
    const custArray: {
      fieldId: string;
      fieldLabel: string;
      fieldType: 'TEXT' | 'IMAGE_UPLOAD' | 'SELECT' | 'TEXTAREA';
      value: string;
    }[] = Object.entries(customizationValues).map(([label, val]) => ({
      fieldId: label,
      fieldLabel: label,
      fieldType: 'TEXT',
      value: val,
    }));

    if (uploadedPhotoUrl) {
      custArray.push({
        fieldId: 'photo_upload',
        fieldLabel: 'Uploaded Photo',
        fieldType: 'IMAGE_UPLOAD',
        value: uploadedPhotoUrl,
      });
    }

    // Add item to cart
    addItem(product, {
      quantity,
      priceOverride: unitPrice,
      selectedOptions: simpleOptions,
      customizations: custArray,
      addons: selectedAddons.map((a) => ({ addonId: a.id, name: a.name, price: a.price, imageUrl: a.imageUrl })),
      cakeMessage: customizationValues['Message on Cake'] || undefined,
      photoUrl: uploadedPhotoUrl || undefined,
    });

    // Update global delivery context
    setDeliveryContext({
      pincode,
      city: pinCityInfo,
      deliveryDate: selectedDate,
      deliverySlotLabel: selectedSlot.label,
      deliveryMethodCode: selectedSlot.code as any,
      deliveryFee: selectedSlot.fee,
    });

    if (openCheckout) {
      setIsCheckoutOpen(true);
    }
  };

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;

  return (
    <div>
      {/* 2-Column Product Detail Layout */}
      <div
        style={{
          alignItems: 'start',
          marginBottom: 'clamp(36px, 6vw, 60px)',
        }}
        className="pdp-grid"
      >
        {/* Left Column: Image Gallery & Badges (Sticky on Desktop) */}
        <div className="pdp-gallery-sticky">
          <div
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '1/1',
              borderRadius: '20px',
              overflow: 'hidden',
              backgroundColor: '#FAF5ED',
              border: '1px solid var(--border)',
              marginBottom: '14px',
            }}
          >
            {product.badge && (
              <span
                style={{
                  position: 'absolute',
                  top: '14px',
                  left: '14px',
                  backgroundColor: '#111413',
                  color: '#DFC08A',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '4px 12px',
                  borderRadius: '20px',
                  letterSpacing: '0.8px',
                  zIndex: 2,
                }}
              >
                {product.badge}
              </span>
            )}

            <img
              src={selectedImage}
              alt={product.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div
              className="no-scrollbar"
              style={{
                display: 'flex',
                gap: '10px',
                overflowX: 'auto',
                paddingBottom: '4px',
                WebkitOverflowScrolling: 'touch',
              }}
            >
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  style={{
                    width: '70px',
                    height: '70px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: selectedImage === img ? '2px solid var(--accent)' : '1px solid var(--border)',
                    padding: 0,
                    cursor: 'pointer',
                    backgroundColor: '#FFFFFF',
                    flexShrink: 0,
                  }}
                >
                  <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}

          {/* Guarantee Badges */}
          <div className="pdp-guarantee-grid">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GoogleIcon name="verified" size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>100% Freshness Guarantee</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GoogleIcon name="schedule" size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>Midnight Surprise Ready</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GoogleIcon name="eco" size={18} style={{ color: '#15803D', flexShrink: 0 }} />
              <span>Pure Vegetarian Options</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <GoogleIcon name="local_shipping" size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>Insured Transit Handover</span>
            </div>
          </div>
        </div>

        {/* Right Column: Customization, Delivery Engine & Purchase */}
        <div style={{ minWidth: 0 }}>
          {/* Category & Rating */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-dark)', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {product.category || 'Celebration Gifting'}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#B45309', fontWeight: 700 }}>
              <span>★</span>
              <span>{product.averageRating || 4.9}</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                ({product.reviewCount || 12} reviews)
              </span>
            </div>
          </div>

          {/* Title */}
          <h1
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'clamp(24px, 4.5vw, 34px)',
              fontWeight: 600,
              color: 'var(--primary)',
              margin: '0 0 12px 0',
              lineHeight: 1.2,
              wordBreak: 'break-word',
            }}
          >
            {product.title}
          </h1>

          {/* Price display */}
          <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px 12px', marginBottom: '16px' }}>
            <span style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(24px, 4.5vw, 30px)', fontWeight: 700, color: 'var(--primary)' }}>
              {formatCurrency(unitPrice, currency)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span style={{ fontSize: '15px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                {formatCurrency(product.compareAtPrice, currency)}
              </span>
            )}
            {discountPercent && (
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#15803D' }}>
                ({discountPercent}% OFF)
              </span>
            )}
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              Inclusive of all taxes
            </span>
          </div>

          <p style={{ fontSize: '14px', color: 'var(--text)', lineHeight: 1.6, margin: '0 0 24px 0' }}>
            {product.description}
          </p>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />

          {/* === 1. PRODUCT OPTIONS (Weight, Bouquet Size, Flavour, Metal Finish, etc.) === */}
          {product.options && product.options.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', marginBottom: '24px' }}>
              {product.options.map((opt) => (
                <div key={opt.id}>
                  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--primary)', marginBottom: '8px' }}>
                    Select {opt.name}:
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {opt.values.map((val) => {
                      const isSelected = selectedOptionValues[opt.name]?.value === val.value;
                      return (
                        <button
                          key={val.id}
                          type="button"
                          onClick={() => {
                            setSelectedOptionValues((prev) => ({
                              ...prev,
                              [opt.name]: { value: val.value, priceDelta: val.priceDelta },
                            }));
                          }}
                          style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: isSelected ? '2px solid var(--accent)' : '1px solid var(--border)',
                            backgroundColor: isSelected ? '#FAF5ED' : '#FFFFFF',
                            color: isSelected ? 'var(--primary)' : 'var(--text)',
                            fontSize: '13px',
                            fontWeight: isSelected ? 700 : 500,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <span>{val.value}</span>
                          {val.priceDelta !== 0 && (
                            <span style={{ fontSize: '11px', color: 'var(--accent-dark)' }}>
                              ({val.priceDelta > 0 ? `+₹${val.priceDelta}` : `-₹${Math.abs(val.priceDelta)}`})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* === 2. CUSTOMIZATION FIELDS (Cake message, custom name, photo upload) === */}
          {product.customizationFields && product.customizationFields.length > 0 && (
            <div
              style={{
                padding: '18px',
                backgroundColor: '#FAF8F5',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                marginBottom: '24px',
              }}
            >
              <h4 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <GoogleIcon name="tune" size={18} style={{ color: 'var(--accent)' }} />
                <span>Personalize This Gift</span>
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {product.customizationFields.map((cf) => {
                  if (cf.fieldType === 'IMAGE_UPLOAD') {
                    return (
                      <div key={cf.id}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                          {cf.label} {cf.required && '*'}
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUploadMock}
                          style={{ fontSize: '13px' }}
                        />
                        {uploadedPhotoUrl && (
                          <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img
                              src={uploadedPhotoUrl}
                              alt="Upload preview"
                              style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }}
                            />
                            <span style={{ fontSize: '12px', color: '#15803D', fontWeight: 600 }}>
                              ✓ Photo attached for custom print
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div key={cf.id}>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                        {cf.label} {cf.maxLength && `(Max ${cf.maxLength} chars)`} {cf.required && '*'}
                      </label>
                      <input
                        type="text"
                        maxLength={cf.maxLength || undefined}
                        placeholder={cf.placeholder || `Enter ${cf.label.toLowerCase()}...`}
                        value={customizationValues[cf.label] || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomizationValues((prev) => ({ ...prev, [cf.label]: val }));
                        }}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          fontSize: '13px',
                          outline: 'none',
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === 3. PIN CODE CHECKER & DELIVERY SLOTS ENGINE === */}
          <div
            style={{
              padding: '18px',
              backgroundColor: '#FFFFFF',
              borderRadius: '12px',
              border: '1px solid var(--border-gold)',
              marginBottom: '24px',
            }}
          >
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: 600, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <GoogleIcon name="location_on" size={18} style={{ color: 'var(--accent)' }} />
              <span>Check Delivery Availability & Choose Slot</span>
            </h4>

            {/* PIN Input */}
            <form onSubmit={handlePincodeVerify} style={{ display: 'flex', gap: '8px', marginBottom: '12px', width: '100%', maxWidth: '380px' }}>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, ''));
                  setPinError(null);
                }}
                placeholder="Enter Recipient's PIN code"
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  fontSize: '13px',
                  fontFamily: 'monospace',
                }}
              />
              <button
                type="submit"
                disabled={checkingPin || pincode.length !== 6}
                style={{
                  padding: '0 18px',
                  backgroundColor: 'var(--primary)',
                  color: '#FFFFFF',
                  borderRadius: '8px',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {checkingPin ? 'Checking...' : 'Check'}
              </button>
            </form>

            {pinError && (
              <div style={{ fontSize: '12px', color: '#B91C1C', marginBottom: '10px' }}>
                {pinError}
              </div>
            )}

            {pincodeChecked && (
              <div>
                <div style={{ fontSize: '12px', color: '#15803D', fontWeight: 600, marginBottom: '12px' }}>
                  ✓ Delivery available to {pinCityInfo}
                </div>

                {/* Delivery Date Selection */}
                {availableDates.length > 0 && (
                  <div style={{ marginBottom: '14px' }}>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                      Choose Delivery Date:
                    </label>
                    <div
                      className="no-scrollbar"
                      style={{
                        display: 'flex',
                        gap: '8px',
                        overflowX: 'auto',
                        paddingBottom: '4px',
                        WebkitOverflowScrolling: 'touch',
                      }}
                    >
                      {availableDates.map((d) => {
                        const isDateSelected = selectedDate === d.date;
                        return (
                          <button
                            key={d.date}
                            type="button"
                            onClick={() => setSelectedDate(d.date)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '6px',
                              border: isDateSelected ? '2px solid var(--accent)' : '1px solid var(--border)',
                              backgroundColor: isDateSelected ? '#111413' : '#FAF8F5',
                              color: isDateSelected ? '#DFC08A' : 'var(--text)',
                              fontSize: '12px',
                              fontWeight: 600,
                              cursor: 'pointer',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {d.dayName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Delivery Time Slot Selector */}
                {slotsList.length > 0 && (
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                      Choose Delivery Time Slot:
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
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        borderRadius: '6px',
                        border: '1px solid var(--border)',
                        fontSize: '13px',
                        backgroundColor: '#FFFFFF',
                      }}
                    >
                      {slotsList.map((m) =>
                        m.slots.map((s: any) => (
                          <option key={s.id} value={`${m.code}|${s.slotLabel}|${m.fee}`}>
                            {m.method}: {s.slotLabel} {m.fee > 0 ? `(+₹${m.fee})` : '(Free Delivery)'}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* === 4. COMPLEMENTARY ADD-ONS (Teddy, Candle, Vase, Chocolates, Card) === */}
          {addons.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: 600, color: 'var(--primary)' }}>
                Add Something Sweet to Your Gift
              </h4>

              <div
                className="no-scrollbar"
                style={{
                  display: 'flex',
                  gap: '12px',
                  overflowX: 'auto',
                  paddingBottom: '8px',
                  WebkitOverflowScrolling: 'touch',
                }}
              >
                {addons.map((addon) => {
                  const isChecked = selectedAddons.some((a) => a.id === addon.id);
                  return (
                    <div
                      key={addon.id}
                      onClick={() => toggleAddon(addon)}
                      style={{
                        width: '140px',
                        flexShrink: 0,
                        padding: '10px',
                        borderRadius: '10px',
                        border: isChecked ? '2px solid var(--accent)' : '1px solid var(--border)',
                        backgroundColor: isChecked ? '#FAF5ED' : '#FFFFFF',
                        cursor: 'pointer',
                        textAlign: 'center',
                      }}
                    >
                      {addon.imageUrl && (
                        <img
                          src={addon.imageUrl}
                          alt={addon.name}
                          style={{ width: '100%', height: '80px', borderRadius: '6px', objectFit: 'cover', marginBottom: '6px' }}
                        />
                      )}
                      <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text)', lineHeight: 1.2, height: '28px', overflow: 'hidden' }}>
                        {addon.name}
                      </div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-dark)', marginTop: '4px' }}>
                        +₹{addon.price}
                      </div>
                      <div style={{ fontSize: '10px', color: isChecked ? '#15803D' : 'var(--text-muted)', marginTop: '4px', fontWeight: 600 }}>
                        {isChecked ? '✓ Added' : '+ Add'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* === 5. QUANTITY & ACTIONS === */}
          <div className="product-detail-actions-group">
            <div className="pdp-action-row-primary">
              {/* Stepper */}
              <div className="pdp-qty-stepper">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{ padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer' }}
                  aria-label="Decrease quantity"
                >
                  <GoogleIcon name="remove" size={14} />
                </button>
                <span style={{ fontSize: '14px', fontWeight: 700, padding: '0 6px', minWidth: '22px', textAlign: 'center' }}>
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  style={{ padding: '8px 12px', border: 'none', background: 'none', cursor: 'pointer' }}
                  aria-label="Increase quantity"
                >
                  <GoogleIcon name="add" size={14} />
                </button>
              </div>

              {/* Add to Cart */}
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                className="pdp-btn-add-cart"
              >
                <GoogleIcon name="add_shopping_cart" size={18} />
                <span>Add to Cart ({formatCurrency(totalPrice, currency)})</span>
              </button>
            </div>

            {/* Buy Now */}
            <button
              type="button"
              onClick={() => handleAddToCart(true)}
              className="pdp-btn-buy-now"
            >
              <span>Buy Now</span>
              <GoogleIcon name="flash_on" size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Floating Purchase Bar (Only visible on screens <= 768px) */}
      <div className="pdp-mobile-sticky-bar">
        <div className="price-info">
          <span style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-muted)' }}>
            Total
          </span>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '18px', fontWeight: 700, color: 'var(--primary)', lineHeight: 1.1 }}>
            {formatCurrency(totalPrice, currency)}
          </span>
        </div>

        <div className="btn-group">
          <button
            type="button"
            onClick={() => handleAddToCart(false)}
            className="btn-quick-add"
          >
            <GoogleIcon name="add_shopping_cart" size={15} />
            <span>Add to Bag</span>
          </button>

          <button
            type="button"
            onClick={() => handleAddToCart(true)}
            className="btn-quick-buy"
          >
            <span>Buy Now</span>
            <GoogleIcon name="flash_on" size={15} />
          </button>
        </div>
      </div>

      {/* Related / You May Also Like Products */}
      {relatedProducts.length > 0 && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '40px', marginTop: '40px' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <span style={{ fontSize: '11px', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 700 }}>
              Complementary Gifts
            </span>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '28px', fontWeight: 600, color: 'var(--primary)', margin: '4px 0 0 0' }}>
              You May Also Love
            </h2>
          </div>

          <div className="product-grid">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} currency={currency} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
