export type OrderStatus =
  | 'PENDING'
  | 'PENDING_PAYMENT'
  | 'PAID'
  | 'CONFIRMED'
  | 'ACCEPTED'
  | 'PREPARING'
  | 'READY_FOR_DISPATCH'
  | 'SHIPPED'
  | 'DISPATCHED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'FULFILLED'
  | 'CANCELLED'
  | 'DELIVERY_FAILED'
  | 'REFUNDED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type FulfillmentStatus = 'UNFULFILLED' | 'PREPARING' | 'DISPATCHED' | 'DELIVERED' | 'FULFILLED' | 'PARTIALLY_FULFILLED';

export interface OrderItemCustomizationDTO {
  id: string;
  orderItemId: string;
  fieldLabel: string;
  fieldType: string;
  value: string;
  priceDelta: number;
}

export interface OrderItemDTO {
  id: string;
  orderId: string;
  storeId: string;
  productId: string;
  variantId?: string | null;
  productTitle: string;
  variantTitle?: string | null;
  price: number;
  quantity: number;
  totalPrice: number;
  cakeMessage?: string | null;
  photoUrl?: string | null;
  selectedOptions?: Record<string, string>;
  customizations?: OrderItemCustomizationDTO[];
}

export interface ShippingAddress {
  fullName: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderStatusHistoryDTO {
  id: string;
  orderId: string;
  status: OrderStatus;
  notes?: string | null;
  actor: 'SYSTEM' | 'ADMIN' | 'CUSTOMER';
  createdAt: string;
}

export interface OrderDTO {
  id: string;
  storeId: string;
  orderNumber: string;
  trackingToken?: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  recipientName?: string | null;
  recipientPhone?: string | null;
  deliveryPincode?: string | null;
  deliveryCity?: string | null;
  deliveryState?: string | null;
  deliveryAddress?: string | null;
  deliveryDate?: string | null;
  deliverySlotLabel?: string | null;
  deliveryMethodCode?: string | null;
  giftMessage?: string | null;
  senderName?: string | null;
  senderPhone?: string | null;
  senderEmail?: string | null;
  shippingAddress: ShippingAddress;
  totalAmount: number;
  subtotalAmount: number;
  taxAmount: number;
  shippingAmount: number;
  deliveryFee?: number;
  discountAmount?: number;
  couponCode?: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  paymentMethod?: string;
  items: OrderItemDTO[];
  statusHistory?: OrderStatusHistoryDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  recipientName?: string;
  recipientPhone?: string;
  deliveryPincode?: string;
  deliveryCity?: string;
  deliveryState?: string;
  deliveryAddress?: string;
  deliveryDate?: string;
  deliverySlotId?: string;
  deliverySlotLabel?: string;
  deliveryMethodCode?: string;
  deliveryFee?: number;
  giftMessage?: string;
  senderName?: string;
  senderPhone?: string;
  senderEmail?: string;
  couponCode?: string;
  paymentMethod?: 'ONLINE' | 'CARD' | 'UPI' | 'COD';
  shippingAddress: ShippingAddress;
  items: {
    productId: string;
    variantId?: string;
    quantity: number;
    cakeMessage?: string;
    photoUrl?: string;
    selectedOptions?: Record<string, string>;
    customizations?: {
      fieldLabel: string;
      fieldType: string;
      value: string;
      priceDelta?: number;
    }[];
  }[];
}

export interface OrderTrackingDTO {
  orderNumber: string;
  status: OrderStatus;
  recipientName?: string | null;
  deliveryCity?: string | null;
  deliveryPincode?: string | null;
  deliveryDate?: string | null;
  deliverySlotLabel?: string | null;
  deliveryMethod?: string | null;
  totalAmount: number;
  items: {
    productTitle: string;
    quantity: number;
    price: number;
  }[];
  statusHistory: OrderStatusHistoryDTO[];
  createdAt: string;
  estimatedDelivery?: string;
}
