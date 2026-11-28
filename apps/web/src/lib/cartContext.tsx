'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ProductDTO, ProductVariantDTO, CartDeliveryContext, CartItemCustomization, CartItemAddon } from '@angelstore/shared';
import { validateCoupon } from './api';

export interface CartItem {
  id: string; // unique cart item id: composite of productId + options + timestamp
  productId: string;
  variantId?: string | null;
  product: ProductDTO;
  variant?: ProductVariantDTO;
  quantity: number;
  price: number;
  basePrice: number;
  selectedOptions?: Record<string, string>;
  customizations?: CartItemCustomization[];
  addons?: CartItemAddon[];
  cakeMessage?: string;
  photoUrl?: string;
}

export interface AppliedCoupon {
  code: string;
  discount: number;
  discountType: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (
    product: ProductDTO,
    options?: {
      variant?: ProductVariantDTO;
      quantity?: number;
      selectedOptions?: Record<string, string>;
      customizations?: CartItemCustomization[];
      addons?: CartItemAddon[];
      cakeMessage?: string;
      photoUrl?: string;
      priceOverride?: number;
    }
  ) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  grandTotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  deliveryContext: CartDeliveryContext;
  setDeliveryContext: (ctx: Partial<CartDeliveryContext>) => void;
  appliedCoupon: AppliedCoupon | null;
  applyCouponCode: (code: string) => Promise<{ success: boolean; message: string }>;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

  const [deliveryContext, setDeliveryContextState] = useState<CartDeliveryContext>({
    pincode: '560038',
    city: 'Bengaluru (Indiranagar)',
    state: 'Karnataka',
    deliveryDate: new Date().toISOString().split('T')[0],
    deliverySlotLabel: 'Standard Delivery (09:00 AM - 01:00 PM)',
    deliveryMethodCode: 'STANDARD',
    deliveryFee: 0,
  });

  // Restore cart and delivery context from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('angelstore_cart_v2');
      if (saved) setItems(JSON.parse(saved));

      const savedPincode = localStorage.getItem('angelstore_delivery_ctx');
      if (savedPincode) setDeliveryContextState(JSON.parse(savedPincode));
    } catch {}
  }, []);

  // Save cart
  useEffect(() => {
    try {
      localStorage.setItem('angelstore_cart_v2', JSON.stringify(items));
    } catch {}
  }, [items]);

  // Save delivery context
  useEffect(() => {
    try {
      localStorage.setItem('angelstore_delivery_ctx', JSON.stringify(deliveryContext));
    } catch {}
  }, [deliveryContext]);

  const setDeliveryContext = (ctx: Partial<CartDeliveryContext>) => {
    setDeliveryContextState((prev) => ({
      ...prev,
      ...ctx,
    }));
  };

  const addItem = (
    product: ProductDTO,
    options?: {
      variant?: ProductVariantDTO;
      quantity?: number;
      selectedOptions?: Record<string, string>;
      customizations?: CartItemCustomization[];
      addons?: CartItemAddon[];
      cakeMessage?: string;
      photoUrl?: string;
      priceOverride?: number;
    }
  ) => {
    const qty = options?.quantity || 1;
    let unitPrice = options?.priceOverride !== undefined ? options.priceOverride : (options?.variant ? options.variant.price : product.price);

    // Add customizations price deltas if any
    if (options?.customizations) {
      for (const c of options.customizations) {
        if (c.priceDelta) unitPrice += c.priceDelta;
      }
    }

    // Add add-ons to unit price if passed
    let addonSum = 0;
    if (options?.addons) {
      addonSum = options.addons.reduce((sum, a) => sum + a.price, 0);
    }
    unitPrice += addonSum;

    // Generate unique cart item id
    const cartId = `${product.id}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    setItems((prev) => [
      ...prev,
      {
        id: cartId,
        productId: product.id,
        variantId: options?.variant?.id || null,
        product,
        variant: options?.variant,
        quantity: qty,
        price: unitPrice,
        basePrice: product.price,
        selectedOptions: options?.selectedOptions,
        customizations: options?.customizations,
        addons: options?.addons,
        cakeMessage: options?.cakeMessage,
        photoUrl: options?.photoUrl,
      },
    ]);

    setIsCartOpen(true);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
    setAppliedCoupon(null);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = deliveryContext.deliveryFee || 0;

  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const applyCouponCode = async (code: string) => {
    try {
      const res = await validateCoupon(code, subtotal);
      if (res.isValid) {
        setAppliedCoupon({
          code: res.code,
          discount: res.calculatedDiscount,
          discountType: res.discountType,
        });
        return { success: true, message: res.message || 'Coupon applied successfully!' };
      } else {
        return { success: false, message: res.message || 'Invalid coupon code.' };
      }
    } catch {
      return { success: false, message: 'Failed to validate coupon code.' };
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        deliveryFee,
        discountAmount,
        grandTotal,
        isCartOpen,
        setIsCartOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        deliveryContext,
        setDeliveryContext,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
