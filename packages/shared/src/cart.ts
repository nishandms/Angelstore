import { ProductAddonDTO } from './catalog.js';
import { DeliveryMethodCode } from './delivery.js';

export interface CartItemCustomization {
  fieldId: string;
  fieldLabel: string;
  fieldType: 'TEXT' | 'IMAGE_UPLOAD' | 'SELECT' | 'TEXTAREA';
  value: string;
  priceDelta?: number;
}

export interface CartItemAddon {
  addonId: string;
  name: string;
  price: number;
  imageUrl?: string | null;
}

export interface CartItem {
  id: string; // unique item id (client-generated or composite)
  productId: string;
  variantId?: string | null;
  productTitle: string;
  variantTitle?: string | null;
  category?: string | null;
  image: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  selectedOptions?: Record<string, string>; // e.g. { "Weight": "1 Kg", "Eggless": "Yes" }
  customizations?: CartItemCustomization[];
  addons?: CartItemAddon[];
  cakeMessage?: string;
  photoUrl?: string;
  deliveryDate?: string; // YYYY-MM-DD
  deliverySlotLabel?: string;
  deliverySlotId?: string;
  deliveryMethodCode?: DeliveryMethodCode;
  deliveryFee?: number;
}

export interface CartDeliveryContext {
  pincode: string;
  city?: string;
  state?: string;
  deliveryDate?: string;
  deliverySlotId?: string;
  deliverySlotLabel?: string;
  deliveryMethodCode?: DeliveryMethodCode;
  deliveryFee?: number;
}
