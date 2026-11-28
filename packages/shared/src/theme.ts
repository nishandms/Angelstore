export type ThemeId = 'minimal' | 'bold' | 'classic' | 'modern' | 'luxury';

export type LayoutBlockType = 
  | 'hero' 
  | 'featured_products' 
  | 'product_grid' 
  | 'feature_spotlight'
  | 'dark_showcase'
  | 'craftsmanship_bento'
  | 'occasions_banner'
  | 'promo_banner' 
  | 'categories' 
  | 'brand_story' 
  | 'newsletter';

export interface LayoutBlock {
  id: string;
  type: LayoutBlockType;
  enabled: boolean;
  order: number;
  title?: string;
  subtitle?: string;
  settings?: {
    bannerImageUrl?: string;
    imageUrl?: string;
    centerpieceImageUrl?: string;
    carouselImages?: string[];
    ctaText?: string;
    ctaLink?: string;
    itemsPerRow?: number;
    showPrices?: boolean;
    backgroundColor?: string;
    textColor?: string;
    badgeText?: string;
    content?: string;
    pillars?: Array<{ number: number; title: string; description: string }>;
    cards?: Array<{ title: string; description: string; imageUrl?: string; ctaText?: string }>;
    [key: string]: any;
  };
}

export interface ThemeColors {
  primary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  border: string;
}

export interface ThemeTypography {
  fontHeading: string;
  fontBody: string;
  headingWeight: '400' | '600' | '700' | '800';
  bodyWeight: '400' | '500';
}

export interface ThemeCustomization {
  themeId: ThemeId;
  colors: ThemeColors;
  typography: ThemeTypography;
  headerLayout: 'standard' | 'centered' | 'minimal';
  bannerTitle?: string;
  bannerSubtitle?: string;
  bannerImageUrl?: string;
  carouselImages?: string[];
  blocks: LayoutBlock[];
}

export interface ThemeConfigDTO {
  id: string;
  storeId: string;
  themeId: ThemeId;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: string;
  headerLayout: string;
  bannerTitle?: string | null;
  bannerSubtitle?: string | null;
  bannerImageUrl?: string | null;
  carouselImages?: string[];
  blocks: LayoutBlock[];
  updatedAt: string;
}
