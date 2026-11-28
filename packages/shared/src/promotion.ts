export type DiscountType = 'PERCENTAGE' | 'FIXED';

export interface CouponDTO {
  id: string;
  storeId: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscount?: number | null;
  expiresAt?: string | null;
  usageLimit?: number | null;
  usageCount: number;
  isActive: boolean;
}

export interface ValidateCouponInput {
  code: string;
  cartTotal: number;
}

export interface ValidateCouponResult {
  isValid: boolean;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  calculatedDiscount: number;
  message?: string;
}
