import { ProductOptionDTO, ProductCustomizationFieldDTO, ProductAddonDTO, ReviewDTO } from './catalog.js';

export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

export interface ProductVariantDTO {
  id: string;
  productId: string;
  storeId: string;
  title: string;
  sku?: string | null;
  price: number;
  inventoryQuantity: number;
  options: Record<string, string>; // e.g. { "Size": "M", "Color": "Navy" }
  createdAt: string;
  updatedAt: string;
}

export interface ProductDTO {
  id: string;
  storeId: string;
  title: string;
  slug: string;
  description?: string | null;
  price: number;
  compareAtPrice?: number | null;
  costPrice?: number | null;
  images: string[];
  status: ProductStatus;
  category?: string | null;
  categoryId?: string | null;
  subcategoryId?: string | null;
  inventoryQuantity: number;
  trackInventory: boolean;
  preparationLeadTimeHours?: number;
  isPersonalizable?: boolean;
  isPerishable?: boolean;
  allowSameDay?: boolean;
  allowMidnight?: boolean;
  badge?: string | null; // e.g. "BESTSELLER" | "TRENDING" | "SAME DAY DELIVERY" | "PERSONALIZABLE"
  variants: ProductVariantDTO[];
  options?: ProductOptionDTO[];
  customizationFields?: ProductCustomizationFieldDTO[];
  addons?: ProductAddonDTO[];
  reviews?: ReviewDTO[];
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductInput {
  title: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  images?: string[];
  status?: ProductStatus;
  category?: string;
  categoryId?: string;
  inventoryQuantity?: number;
  trackInventory?: boolean;
  preparationLeadTimeHours?: number;
  isPersonalizable?: boolean;
  isPerishable?: boolean;
  allowSameDay?: boolean;
  allowMidnight?: boolean;
  badge?: string;
  variants?: {
    title: string;
    sku?: string;
    price: number;
    inventoryQuantity: number;
    options: Record<string, string>;
  }[];
  options?: {
    name: string;
    values: {
      value: string;
      priceDelta?: number;
      isDefault?: boolean;
    }[];
  }[];
  customizationFields?: {
    fieldType: 'TEXT' | 'IMAGE_UPLOAD' | 'SELECT' | 'TEXTAREA';
    label: string;
    placeholder?: string;
    required: boolean;
    maxLength?: number;
    priceDelta?: number;
    options?: string[];
  }[];
}

export interface UpdateInventoryInput {
  changeAmount: number;
  reason: 'ORDER_PLACED' | 'MANUAL_ADJUSTMENT' | 'RESTOCK' | 'RETURN';
  variantId?: string;
}

export interface InventoryLogDTO {
  id: string;
  storeId: string;
  productId: string;
  variantId?: string | null;
  changeAmount: number;
  newQuantity: number;
  reason: string;
  createdAt: string;
}
