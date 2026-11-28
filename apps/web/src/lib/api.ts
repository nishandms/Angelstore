import {
  DEFAULT_THEMES,
  ProductDTO,
  CategoryDTO,
  OccasionDTO,
  RecipientDTO,
  CouponDTO,
  ServiceabilityCheckResponse,
  AvailableDateOption,
  DeliverySlotDTO,
  ValidateCouponResult,
} from '@angelstore/shared';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || process.env.API_BASE_URL || 'http://localhost:4000';

export interface StorefrontBundle {
  store: {
    id: string;
    name: string;
    slug: string;
    description?: string | null;
    logoUrl?: string | null;
    currency: string;
  };
  theme: {
    id?: string;
    themeId: string;
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    textColor: string;
    fontFamily: string;
    headerLayout: string;
    bannerTitle?: string | null;
    bannerSubtitle?: string | null;
    bannerImageUrl?: string | null;
    blocks: any[];
  };
  products: ProductDTO[];
  categories: CategoryDTO[];
  occasions: OccasionDTO[];
  recipients: RecipientDTO[];
  coupons?: { code: string; discountType: string; discountValue: number; minOrderValue: number; maxDiscount?: number | null }[];
  domainInfo: {
    resolvedHost: string;
    isCustomDomain: boolean;
    customDomain?: string | null;
    subdomain: string;
  };
  seo: {
    title: string;
    description: string;
  };
}

export async function fetchStorefrontBundle(
  hostHeader?: string,
  searchParams?: { subdomain?: string; host?: string; domain?: string }
): Promise<StorefrontBundle> {
  const query = new URLSearchParams();
  if (searchParams?.subdomain) query.append('subdomain', searchParams.subdomain);
  if (searchParams?.host) query.append('host', searchParams.host);
  if (searchParams?.domain) query.append('domain', searchParams.domain);
  query.append('storeSlug', 'angelstore');

  const queryString = `?${query.toString()}`;

  try {
    const res = await fetch(`${API_BASE_URL}/api/storefront/resolve${queryString}`, {
      headers: {
        'x-forwarded-host': hostHeader || searchParams?.host || searchParams?.domain || 'angelstore',
      },
      next: { revalidate: 0 },
    });

    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend API connection warning, using fallback bundle:', err);
  }

  // Resilient fallback bundle
  const defaultTheme = DEFAULT_THEMES.minimal;
  return {
    store: {
      id: 'angelstore-official',
      name: 'AngelStore',
      slug: 'angelstore',
      description: 'Artisanal Flowers, Handcrafted Cakes & Bespoke Luxury Gifts.',
      logoUrl: null,
      currency: 'INR',
    },
    theme: {
      themeId: defaultTheme.themeId,
      primaryColor: '#111413',
      accentColor: '#C5A059',
      backgroundColor: '#FAF8F5',
      textColor: '#111413',
      fontFamily: 'Playfair Display',
      headerLayout: 'minimal',
      bannerTitle: 'ANGEL STORE',
      bannerSubtitle: 'Artisanal Flowers, Handcrafted Cakes & Bespoke Luxury Gifts',
      bannerImageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1600&q=85',
      blocks: defaultTheme.blocks,
    },
    products: [
      {
        id: 'prod-cake-1',
        storeId: 'angelstore-official',
        title: 'Belgian Dark Chocolate Truffle Cake',
        slug: 'belgian-dark-chocolate-truffle-cake',
        description: 'Silky smooth ganache crafted from 70% Callebaut Belgian dark chocolate layered between light cocoa sponge.',
        price: 899.0,
        compareAtPrice: 1199.0,
        images: ['https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80'],
        status: 'ACTIVE',
        category: 'Cakes',
        inventoryQuantity: 50,
        trackInventory: true,
        preparationLeadTimeHours: 2,
        isPersonalizable: true,
        allowSameDay: true,
        allowMidnight: true,
        badge: 'BESTSELLER',
        variants: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-flower-1',
        storeId: 'angelstore-official',
        title: 'Opulent Scarlet 24-Rose Velvet Bouquet',
        slug: 'opulent-scarlet-24-rose-velvet-bouquet',
        description: 'Two dozen velvety long-stem Scarlet Dutch Roses wrapped in signature matte obsidian paper with gold grosgrain ribbon.',
        price: 1899.0,
        compareAtPrice: 2299.0,
        images: ['https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80'],
        status: 'ACTIVE',
        category: 'Flowers',
        inventoryQuantity: 40,
        trackInventory: true,
        preparationLeadTimeHours: 1,
        isPersonalizable: true,
        allowSameDay: true,
        allowMidnight: true,
        badge: 'BESTSELLER',
        variants: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-hamper-1',
        storeId: 'angelstore-official',
        title: 'The Royal Sovereign Celebration Hamper Box',
        slug: 'the-royal-sovereign-celebration-hamper-box',
        description: 'Artisanal Belgian pralines, gold-leaf tea light holder, hand-poured sandalwood candle, and imported Arabica coffee in an emerald velvet trunk.',
        price: 4999.0,
        compareAtPrice: 5999.0,
        images: ['https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80'],
        status: 'ACTIVE',
        category: 'Gift Hampers',
        inventoryQuantity: 25,
        trackInventory: true,
        preparationLeadTimeHours: 3,
        allowSameDay: true,
        allowMidnight: true,
        badge: 'BESTSELLER',
        variants: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'prod-pers-1',
        storeId: 'angelstore-official',
        title: 'Luxe Walnut Wood Custom Engraved Photo Frame',
        slug: 'luxe-walnut-wood-custom-engraved-photo-frame',
        description: 'Solid dark walnut wood frame with laser-engraved names and commemorative date, paired with archival photo print.',
        price: 1499.0,
        compareAtPrice: 1899.0,
        images: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80'],
        status: 'ACTIVE',
        category: 'Personalized Gifts',
        inventoryQuantity: 30,
        trackInventory: true,
        preparationLeadTimeHours: 6,
        isPersonalizable: true,
        allowSameDay: true,
        badge: 'PERSONALIZABLE',
        variants: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    categories: [
      { id: 'cat-flowers', storeId: 'angelstore', name: 'Flowers', slug: 'flowers', sortOrder: 1, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=600&q=80' },
      { id: 'cat-cakes', storeId: 'angelstore', name: 'Cakes', slug: 'cakes', sortOrder: 2, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80' },
      { id: 'cat-pers', storeId: 'angelstore', name: 'Personalized Gifts', slug: 'personalized-gifts', sortOrder: 3, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=600&q=80' },
      { id: 'cat-hampers', storeId: 'angelstore', name: 'Gift Hampers', slug: 'gift-hampers', sortOrder: 4, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80' },
      { id: 'cat-choc', storeId: 'angelstore', name: 'Chocolates', slug: 'chocolates', sortOrder: 5, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?auto=format&fit=crop&w=600&q=80' },
      { id: 'cat-jewel', storeId: 'angelstore', name: 'Jewellery', slug: 'jewellery', sortOrder: 6, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80' },
    ],
    occasions: [
      { id: 'occ-1', storeId: 'angelstore', name: 'Birthday', slug: 'birthday', sortOrder: 1, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=400&q=80' },
      { id: 'occ-2', storeId: 'angelstore', name: 'Anniversary', slug: 'anniversary', sortOrder: 2, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=400&q=80' },
      { id: 'occ-3', storeId: 'angelstore', name: 'Love & Romance', slug: 'love-and-romance', sortOrder: 3, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=80' },
      { id: 'occ-4', storeId: 'angelstore', name: 'Wedding', slug: 'wedding', sortOrder: 4, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=400&q=80' },
      { id: 'occ-5', storeId: 'angelstore', name: 'Congratulations', slug: 'congratulations', sortOrder: 5, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80' },
      { id: 'occ-6', storeId: 'angelstore', name: 'Festive', slug: 'festive', sortOrder: 6, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=400&q=80' },
    ],
    recipients: [
      { id: 'rec-1', storeId: 'angelstore', name: 'For Her', slug: 'for-her', sortOrder: 1, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80' },
      { id: 'rec-2', storeId: 'angelstore', name: 'For Him', slug: 'for-him', sortOrder: 2, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80' },
      { id: 'rec-3', storeId: 'angelstore', name: 'For Parents', slug: 'for-parents', sortOrder: 3, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=400&q=80' },
      { id: 'rec-4', storeId: 'angelstore', name: 'For Friends', slug: 'for-friends', sortOrder: 4, isActive: true, imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80' },
    ],
    coupons: [
      { code: 'ANGELGIFT10', discountType: 'PERCENTAGE', discountValue: 10, minOrderValue: 999 },
      { code: 'CELEBRATE20', discountType: 'PERCENTAGE', discountValue: 20, minOrderValue: 1999 },
    ],
    domainInfo: {
      resolvedHost: hostHeader || 'angelstore',
      isCustomDomain: false,
      subdomain: 'angelstore',
    },
    seo: {
      title: 'AngelStore — Handcrafted Cakes, Flowers & Luxury Gifts',
      description: 'Artisanal confections, fresh flowers, custom frames, and curated gift hampers delivered across India.',
    },
  };
}

export async function fetchCategoryProducts(slug: string, queryParams?: Record<string, string>) {
  const query = new URLSearchParams(queryParams || {});
  query.append('storeSlug', 'angelstore');
  const res = await fetch(`${API_BASE_URL}/api/storefront/categories/${slug}?${query.toString()}`, {
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error('Failed to fetch category products');
  return await res.json();
}

export async function fetchOccasionProducts(slug: string) {
  const res = await fetch(`${API_BASE_URL}/api/storefront/occasions/${slug}?storeSlug=angelstore`, {
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error('Failed to fetch occasion products');
  return await res.json();
}

export async function fetchRecipientProducts(slug: string) {
  const res = await fetch(`${API_BASE_URL}/api/storefront/recipients/${slug}?storeSlug=angelstore`, {
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error('Failed to fetch recipient products');
  return await res.json();
}

export async function searchProducts(query: string, params?: Record<string, string>) {
  const qParams = new URLSearchParams(params || {});
  qParams.set('q', query);
  qParams.set('storeSlug', 'angelstore');
  const res = await fetch(`${API_BASE_URL}/api/storefront/search?${qParams.toString()}`, {
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error('Failed to search products');
  return await res.json();
}

export async function fetchProductDetail(slug: string) {
  const res = await fetch(`${API_BASE_URL}/api/storefront/product/${slug}?storeSlug=angelstore`, {
    next: { revalidate: 0 },
  });
  if (!res.ok) throw new Error('Failed to fetch product');
  return await res.json();
}

export async function checkServiceability(pincode: string, productId?: string): Promise<ServiceabilityCheckResponse> {
  const res = await fetch(`${API_BASE_URL}/api/storefront/serviceability/check?storeSlug=angelstore`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pincode, productId }),
  });
  return await res.json();
}

export async function fetchDeliverySlots(pincode: string, date: string, productId?: string) {
  const res = await fetch(
    `${API_BASE_URL}/api/storefront/delivery/slots?storeSlug=angelstore&pincode=${pincode}&date=${date}${productId ? `&productId=${productId}` : ''}`
  );
  return await res.json();
}

export async function validateCoupon(code: string, cartTotal: number): Promise<ValidateCouponResult> {
  const res = await fetch(`${API_BASE_URL}/api/storefront/coupons/validate?storeSlug=angelstore`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, cartTotal }),
  });
  return await res.json();
}

export async function submitCheckout(payload: any) {
  const res = await fetch(`${API_BASE_URL}/api/storefront/checkout?storeSlug=angelstore`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-forwarded-host': 'angelstore',
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Checkout failed');
  }
  return data;
}

export async function trackOrder(orderNumber: string) {
  const res = await fetch(
    `${API_BASE_URL}/api/storefront/orders/${orderNumber}/track?storeSlug=angelstore`
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.error || 'Failed to track order');
  }
  return data;
}
