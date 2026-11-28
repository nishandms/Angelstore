export interface CategoryDTO {
  id: string;
  storeId: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  bannerUrl?: string | null;
  parentId?: string | null;
  sortOrder: number;
  isActive: boolean;
  children?: CategoryDTO[];
  productCount?: number;
}

export interface OccasionDTO {
  id: string;
  storeId: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  bannerUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface RecipientDTO {
  id: string;
  storeId: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  sortOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface ProductOptionValueDTO {
  id: string;
  optionId: string;
  value: string;
  priceDelta: number;
  isDefault: boolean;
}

export interface ProductOptionDTO {
  id: string;
  productId: string;
  name: string; // e.g. "Weight", "Flavour", "Size", "Bouquet Size"
  sortOrder: number;
  values: ProductOptionValueDTO[];
}

export type CustomizationFieldType = 'TEXT' | 'IMAGE_UPLOAD' | 'SELECT' | 'TEXTAREA';

export interface ProductCustomizationFieldDTO {
  id: string;
  productId: string;
  fieldType: CustomizationFieldType;
  label: string; // e.g. "Message on Cake", "Recipient Name", "Upload Photo"
  placeholder?: string | null;
  required: boolean;
  maxLength?: number | null;
  priceDelta: number;
  options?: string[]; // choices if fieldType === 'SELECT'
}

export interface ProductAddonDTO {
  id: string;
  storeId: string;
  name: string;
  description?: string | null;
  price: number;
  imageUrl?: string | null;
  category?: string | null;
  isActive: boolean;
}

export interface ReviewDTO {
  id: string;
  productId: string;
  customerName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}
