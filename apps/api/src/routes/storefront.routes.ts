import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma.js';
import { resolveStorefrontHost, StorefrontRequest } from '../middleware/hostResolver.js';
import { signJwtToken } from '../middleware/auth.js';
import { DEFAULT_THEMES } from '@angelstore/shared';
import { DeliveryService } from '../services/deliveryService.js';

export const storefrontRouter = Router();

// Apply host resolution middleware to all public storefront routes
storefrontRouter.use(resolveStorefrontHost);

/**
 * Format product for storefront client
 */
function formatProduct(p: any) {
  let images = [];
  try {
    images = JSON.parse(p.images || '[]');
  } catch {
    images = [];
  }

  const variants = (p.variants || []).map((v: any) => {
    let options = {};
    try {
      options = JSON.parse(v.options || '{}');
    } catch {
      options = {};
    }
    return { ...v, options };
  });

  const options = (p.options || []).map((opt: any) => ({
    id: opt.id,
    productId: opt.productId,
    name: opt.name,
    sortOrder: opt.sortOrder,
    values: (opt.values || []).map((val: any) => ({
      id: val.id,
      optionId: val.optionId,
      value: val.value,
      priceDelta: val.priceDelta,
      isDefault: val.isDefault,
    })),
  }));

  const customizationFields = (p.customizationFields || []).map((cf: any) => {
    let opts = undefined;
    if (cf.options) {
      try {
        opts = JSON.parse(cf.options);
      } catch {}
    }
    return {
      id: cf.id,
      productId: cf.productId,
      fieldType: cf.fieldType,
      label: cf.label,
      placeholder: cf.placeholder,
      required: cf.required,
      maxLength: cf.maxLength,
      priceDelta: cf.priceDelta,
      options: opts,
    };
  });

  const reviews = (p.reviews || []).map((r: any) => ({
    id: r.id,
    productId: r.productId,
    customerName: r.customerName,
    rating: r.rating,
    comment: r.comment,
    verifiedPurchase: r.verifiedPurchase,
    createdAt: r.createdAt.toISOString(),
  }));

  const averageRating =
    reviews.length > 0
      ? Math.round((reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / reviews.length) * 10) / 10
      : 5.0;

  return {
    ...p,
    images,
    variants,
    options,
    customizationFields,
    reviews,
    averageRating,
    reviewCount: reviews.length,
  };
}

const handleResolveStorefront = async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    if (!req.tenantContext) {
      res.status(404).json({
        error: 'Storefront Not Found',
        message: 'Could not resolve a valid store from the Host header or query parameters.',
      });
      return;
    }

    const { store, themeConfig, customDomain, isCustomDomain, resolvedHost } = req.tenantContext;

    // Fetch active products
    const products = await prisma.product.findMany({
      where: {
        storeId: store.id,
        status: 'ACTIVE',
      },
      include: {
        variants: true,
        options: { include: { values: true } },
        customizationFields: true,
        reviews: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedProducts = products.map(formatProduct);

    // Fetch hierarchical categories
    const rootCategories = await prisma.category.findMany({
      where: {
        storeId: store.id,
        parentId: null,
        isActive: true,
      },
      include: {
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    // Fetch occasions
    const occasions = await prisma.occasion.findMany({
      where: { storeId: store.id, isActive: true },
      orderBy: { sortOrder: 'asc' },
    });

    // Fetch recipients
    const recipients = await prisma.recipient.findMany({
      where: { storeId: store.id, isActive: true },
      orderBy: { sortOrder: 'asc' },
    });

    // Fetch active coupons
    const coupons = await prisma.coupon.findMany({
      where: { storeId: store.id, isActive: true },
      select: {
        code: true,
        discountType: true,
        discountValue: true,
        minOrderValue: true,
        maxDiscount: true,
      },
    });

    let parsedBlocks = DEFAULT_THEMES.minimal.blocks;
    if (themeConfig && themeConfig.blocks) {
      try {
        parsedBlocks = JSON.parse(themeConfig.blocks);
      } catch {
        parsedBlocks = DEFAULT_THEMES.minimal.blocks;
      }
    }

    res.json({
      store: {
        id: store.id,
        name: store.name,
        slug: store.slug,
        description: store.description,
        logoUrl: store.logoUrl,
        currency: store.currency,
      },
      theme: themeConfig
        ? {
            id: themeConfig.id,
            themeId: themeConfig.themeId,
            primaryColor: themeConfig.primaryColor,
            accentColor: themeConfig.accentColor,
            backgroundColor: themeConfig.backgroundColor,
            textColor: themeConfig.textColor,
            fontFamily: themeConfig.fontFamily,
            headerLayout: themeConfig.headerLayout,
            bannerTitle: themeConfig.bannerTitle,
            bannerSubtitle: themeConfig.bannerSubtitle,
            bannerImageUrl: themeConfig.bannerImageUrl,
            blocks: parsedBlocks,
          }
        : DEFAULT_THEMES.minimal,
      products: formattedProducts,
      categories: rootCategories,
      occasions,
      recipients,
      coupons,
      domainInfo: {
        resolvedHost,
        isCustomDomain,
        customDomain: customDomain?.domain || null,
        subdomain: store.slug,
      },
      seo: {
        title: `${store.name} — Handcrafted Cakes, Flowers & Luxury Gifts`,
        description: store.description || 'Express same-day and midnight gifting delivery across India.',
      },
    });
  } catch (error) {
    console.error('Storefront Resolution Error:', error);
    res.status(500).json({ error: 'Failed to render storefront tenant' });
  }
};

/**
 * GET /api/storefront/resolve
 */
storefrontRouter.get('/resolve', handleResolveStorefront);

/**
 * GET /api/storefront/bootstrap
 */
storefrontRouter.get('/bootstrap', handleResolveStorefront);

/**
 * GET /api/storefront/categories
 * Returns category tree with subcategories and product counts
 */
storefrontRouter.get('/categories', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const categories = await prisma.category.findMany({
      where: {
        storeId: store.id,
        parentId: null,
        isActive: true,
      },
      include: {
        children: {
          where: { isActive: true },
          include: {
            products: true,
          },
          orderBy: { sortOrder: 'asc' },
        },
        products: true,
      },
      orderBy: { sortOrder: 'asc' },
    });

    const result = categories.map((cat) => ({
      id: cat.id,
      storeId: cat.storeId,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: cat.imageUrl,
      bannerUrl: cat.bannerUrl,
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
      productCount: cat.products.length,
      children: cat.children.map((child) => ({
        id: child.id,
        storeId: child.storeId,
        name: child.name,
        slug: child.slug,
        description: child.description,
        imageUrl: child.imageUrl,
        sortOrder: child.sortOrder,
        isActive: child.isActive,
        productCount: child.products.length,
      })),
    }));

    res.json({ categories: result });
  } catch (error) {
    console.error('Categories error:', error);
    res.status(500).json({ error: 'Failed to load categories' });
  }
});

/**
 * GET /api/storefront/categories/:slug
 * Category landing page with subcategories, filters and products
 */
storefrontRouter.get('/categories/:slug', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const { slug } = req.params;
    const { subcategory, occasion, minPrice, maxPrice, sort, sameDayOnly } = req.query;

    const category = await prisma.category.findFirst({
      where: {
        storeId: store.id,
        slug,
        isActive: true,
      },
      include: {
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    // Build product query
    let targetCategoryIds = [category.id, ...category.children.map((c) => c.id)];

    if (subcategory) {
      const sub = category.children.find((c) => c.slug === subcategory);
      if (sub) {
        targetCategoryIds = [sub.id];
      }
    }

    const categoryOrConditions: any[] = [
      {
        categories: {
          some: {
            categoryId: { in: targetCategoryIds },
          },
        },
      },
      {
        categoryId: { in: targetCategoryIds },
      },
    ];

    if (!subcategory) {
      categoryOrConditions.push({ category: category.name });
    } else {
      const sub = category.children.find((c) => c.slug === subcategory);
      if (sub) {
        categoryOrConditions.push({ subcategoryId: sub.id });
      }
    }

    const where: any = {
      storeId: store.id,
      status: 'ACTIVE',
      OR: categoryOrConditions,
    };

    if (minPrice) {
      where.price = { ...(where.price || {}), gte: parseFloat(minPrice as string) };
    }
    if (maxPrice) {
      where.price = { ...(where.price || {}), lte: parseFloat(maxPrice as string) };
    }
    if (sameDayOnly === 'true') {
      where.allowSameDay = true;
    }
    if (occasion) {
      where.occasions = {
        some: {
          occasion: { slug: occasion as string },
        },
      };
    }

    // Order by
    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'price-low') orderBy = { price: 'asc' };
    else if (sort === 'price-high') orderBy = { price: 'desc' };

    const products = await prisma.product.findMany({
      where,
      include: {
        variants: true,
        options: { include: { values: true } },
        customizationFields: true,
        reviews: true,
      },
      orderBy,
    });

    res.json({
      category: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        imageUrl: category.imageUrl,
        bannerUrl: category.bannerUrl,
        subcategories: category.children,
      },
      products: products.map(formatProduct),
    });
  } catch (error) {
    console.error('Category detail error:', error);
    res.status(500).json({ error: 'Failed to fetch category products' });
  }
});

/**
 * GET /api/storefront/occasions
 */
storefrontRouter.get('/occasions', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const occasions = await prisma.occasion.findMany({
      where: { storeId: store.id, isActive: true },
      include: { products: true },
      orderBy: { sortOrder: 'asc' },
    });

    res.json({
      occasions: occasions.map((o) => ({
        id: o.id,
        name: o.name,
        slug: o.slug,
        description: o.description,
        imageUrl: o.imageUrl,
        bannerUrl: o.bannerUrl,
        productCount: o.products.length,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch occasions' });
  }
});

/**
 * GET /api/storefront/occasions/:slug
 */
storefrontRouter.get('/occasions/:slug', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const { slug } = req.params;
    const occasion = await prisma.occasion.findFirst({
      where: { storeId: store.id, slug, isActive: true },
      include: {
        products: {
          include: {
            product: {
              include: {
                variants: true,
                options: { include: { values: true } },
                customizationFields: true,
                reviews: true,
              },
            },
          },
        },
      },
    });

    if (!occasion) {
      res.status(404).json({ error: 'Occasion not found' });
      return;
    }

    const products = occasion.products
      .map((p) => p.product)
      .filter((p) => p.status === 'ACTIVE')
      .map(formatProduct);

    res.json({
      occasion: {
        id: occasion.id,
        name: occasion.name,
        slug: occasion.slug,
        description: occasion.description,
        imageUrl: occasion.imageUrl,
        bannerUrl: occasion.bannerUrl,
      },
      products,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch occasion' });
  }
});

/**
 * GET /api/storefront/recipients
 */
storefrontRouter.get('/recipients', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const recipients = await prisma.recipient.findMany({
      where: { storeId: store.id, isActive: true },
      include: { products: true },
      orderBy: { sortOrder: 'asc' },
    });

    res.json({
      recipients: recipients.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        imageUrl: r.imageUrl,
        productCount: r.products.length,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recipients' });
  }
});

/**
 * GET /api/storefront/recipients/:slug
 */
storefrontRouter.get('/recipients/:slug', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const { slug } = req.params;
    const recipient = await prisma.recipient.findFirst({
      where: { storeId: store.id, slug, isActive: true },
      include: {
        products: {
          include: {
            product: {
              include: {
                variants: true,
                options: { include: { values: true } },
                customizationFields: true,
                reviews: true,
              },
            },
          },
        },
      },
    });

    if (!recipient) {
      res.status(404).json({ error: 'Recipient not found' });
      return;
    }

    const products = recipient.products
      .map((p) => p.product)
      .filter((p) => p.status === 'ACTIVE')
      .map(formatProduct);

    res.json({
      recipient: {
        id: recipient.id,
        name: recipient.name,
        slug: recipient.slug,
        description: recipient.description,
        imageUrl: recipient.imageUrl,
      },
      products,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recipient products' });
  }
});

/**
 * GET /api/storefront/search
 * Search products by query, category, price, and sort
 */
storefrontRouter.get('/search', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const { q, category, minPrice, maxPrice, sort, sameDayOnly } = req.query;
    const queryTerm = typeof q === 'string' ? q.trim() : '';

    const where: any = {
      storeId: store.id,
      status: 'ACTIVE',
    };

    if (queryTerm) {
      where.OR = [
        { title: { contains: queryTerm } },
        { description: { contains: queryTerm } },
        { category: { contains: queryTerm } },
        { badge: { contains: queryTerm } },
      ];
    }

    if (category) {
      where.categories = {
        some: {
          category: { slug: category as string },
        },
      };
    }

    if (minPrice) {
      where.price = { ...(where.price || {}), gte: parseFloat(minPrice as string) };
    }
    if (maxPrice) {
      where.price = { ...(where.price || {}), lte: parseFloat(maxPrice as string) };
    }
    if (sameDayOnly === 'true') {
      where.allowSameDay = true;
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'price-low') orderBy = { price: 'asc' };
    else if (sort === 'price-high') orderBy = { price: 'desc' };

    const products = await prisma.product.findMany({
      where,
      include: {
        variants: true,
        options: { include: { values: true } },
        customizationFields: true,
        reviews: true,
      },
      orderBy,
    });

    res.json({
      query: queryTerm,
      total: products.length,
      products: products.map(formatProduct),
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Failed to search products' });
  }
});

/**
 * GET /api/storefront/product/:slug
 * Retrieves a single product with full options, customization fields, addons, reviews
 */
storefrontRouter.get('/product/:slug', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    if (!req.tenantContext) {
      res.status(404).json({ error: 'Storefront Not Found' });
      return;
    }

    const { store } = req.tenantContext;
    const { slug } = req.params;

    const product = await prisma.product.findFirst({
      where: {
        storeId: store.id,
        slug,
        status: 'ACTIVE',
      },
      include: {
        variants: true,
        options: {
          include: { values: true },
          orderBy: { sortOrder: 'asc' },
        },
        customizationFields: true,
        reviews: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }

    // Fetch active add-ons for this store
    const addons = await prisma.productAddon.findMany({
      where: { storeId: store.id, isActive: true },
      orderBy: { price: 'asc' },
    });

    // Fetch related products in the same category
    const relatedProducts = await prisma.product.findMany({
      where: {
        storeId: store.id,
        status: 'ACTIVE',
        id: { not: product.id },
        category: product.category,
      },
      take: 4,
      include: { variants: true },
    });

    res.json({
      product: formatProduct(product),
      addons,
      relatedProducts: relatedProducts.map(formatProduct),
    });
  } catch (error) {
    console.error('Product Detail Error:', error);
    res.status(500).json({ error: 'Failed to retrieve product details' });
  }
});

/**
 * POST /api/storefront/serviceability/check
 * Location & Delivery Serviceability Engine
 */
storefrontRouter.post('/serviceability/check', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const { pincode, productId } = req.body;
    if (!pincode) {
      res.status(400).json({ error: 'PIN code is required' });
      return;
    }

    const result = await DeliveryService.checkServiceability(store.id, pincode, productId);
    res.json(result);
  } catch (error) {
    console.error('Serviceability check error:', error);
    res.status(500).json({ error: 'Failed to verify delivery serviceability' });
  }
});

/**
 * GET /api/storefront/delivery/slots
 * Fetch available slots for specific PIN code and Date
 */
storefrontRouter.get('/delivery/slots', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const { pincode, date, productId } = req.query;
    if (!pincode || !date) {
      res.status(400).json({ error: 'PIN code and date are required' });
      return;
    }

    const result = await DeliveryService.getSlotsForDate(
      store.id,
      pincode as string,
      date as string,
      productId as string | undefined
    );
    res.json(result);
  } catch (error) {
    console.error('Delivery slots error:', error);
    res.status(500).json({ error: 'Failed to fetch delivery slots' });
  }
});

/**
 * POST /api/storefront/coupons/validate
 * Validates promo coupon and returns computed discount
 */
storefrontRouter.post('/coupons/validate', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const { code, cartTotal } = req.body;
    if (!code) {
      res.status(400).json({ error: 'Coupon code is required' });
      return;
    }

    const coupon = await prisma.coupon.findFirst({
      where: {
        storeId: store.id,
        code: code.trim().toUpperCase(),
        isActive: true,
      },
    });

    if (!coupon) {
      res.status(404).json({
        isValid: false,
        code,
        message: 'Invalid coupon code or expired.',
      });
      return;
    }

    const total = parseFloat(cartTotal) || 0;
    if (total < coupon.minOrderValue) {
      res.status(400).json({
        isValid: false,
        code: coupon.code,
        message: `Coupon requires minimum order value of ₹${coupon.minOrderValue.toFixed(0)}.`,
      });
      return;
    }

    let calculatedDiscount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      calculatedDiscount = (total * coupon.discountValue) / 100;
      if (coupon.maxDiscount && calculatedDiscount > coupon.maxDiscount) {
        calculatedDiscount = coupon.maxDiscount;
      }
    } else {
      calculatedDiscount = Math.min(coupon.discountValue, total);
    }

    calculatedDiscount = Math.round(calculatedDiscount);

    res.json({
      isValid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      calculatedDiscount,
      message: `Coupon ${coupon.code} applied successfully! Saved ₹${calculatedDiscount}.`,
    });
  } catch (error) {
    console.error('Coupon validation error:', error);
    res.status(500).json({ error: 'Failed to validate coupon' });
  }
});

/**
 * POST /api/storefront/checkout/quote
 * Server-calculated totals validation
 */
storefrontRouter.post('/checkout/quote', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const store = req.tenantContext?.store;
    if (!store) {
      res.status(404).json({ error: 'Store not found' });
      return;
    }

    const { items, couponCode, deliveryFee = 0 } = req.body;

    let subtotal = 0;
    for (const item of items || []) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (product) {
        let unitPrice = product.price;
        if (item.variantId) {
          const v = await prisma.productVariant.findUnique({ where: { id: item.variantId } });
          if (v) unitPrice = v.price;
        }
        subtotal += unitPrice * (item.quantity || 1);
      }
    }

    let discount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findFirst({
        where: { storeId: store.id, code: couponCode.trim().toUpperCase(), isActive: true },
      });
      if (coupon && subtotal >= coupon.minOrderValue) {
        if (coupon.discountType === 'PERCENTAGE') {
          discount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount && discount > coupon.maxDiscount) discount = coupon.maxDiscount;
        } else {
          discount = Math.min(coupon.discountValue, subtotal);
        }
        discount = Math.round(discount);
      }
    }

    const shipping = parseFloat(deliveryFee) || 0;
    const total = Math.max(0, subtotal - discount + shipping);

    res.json({
      subtotal,
      discount,
      deliveryFee: shipping,
      total,
      currency: store.currency,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to calculate quote' });
  }
});

/**
 * POST /api/storefront/checkout (also POST /api/storefront/orders)
 * Transactional Gifting Order Placement
 */
const handleCheckoutOrder = async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    if (!req.tenantContext) {
      res.status(404).json({ error: 'Storefront Not Found' });
      return;
    }

    const { store } = req.tenantContext;
    const {
      customerName,
      customerEmail,
      customerPhone,
      recipientName,
      recipientPhone,
      deliveryPincode,
      deliveryCity,
      deliveryState,
      deliveryAddress,
      deliveryDate,
      deliverySlotLabel,
      deliveryMethodCode,
      deliveryFee = 0,
      giftMessage,
      senderName,
      senderPhone,
      senderEmail,
      couponCode,
      paymentMethod = 'ONLINE',
      shippingAddress,
      items,
    } = req.body;

    if (!customerName || !customerEmail || !items || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({
        error: 'Invalid Order Payload',
        message: 'Customer name, email, and at least one item are required.',
      });
      return;
    }

    // Verify products & build items
    let subtotal = 0;
    const orderItemsData: any[] = [];
    const inventoryUpdates: { productId: string; qty: number }[] = [];

    for (const item of items) {
      const prod = await prisma.product.findFirst({
        where: { id: item.productId, storeId: store.id },
        include: { variants: true },
      });

      if (!prod) {
        res.status(400).json({ error: `Product ID "${item.productId}" does not exist in this store` });
        return;
      }

      let itemPrice = prod.price;
      let variantTitle = null;

      if (item.variantId) {
        const variant = prod.variants.find((v) => v.id === item.variantId);
        if (variant) {
          itemPrice = variant.price;
          variantTitle = variant.title;
        }
      }

      // Add options delta if selected
      let priceDeltas = 0;
      if (item.customizations && Array.isArray(item.customizations)) {
        for (const c of item.customizations) {
          if (c.priceDelta) priceDeltas += c.priceDelta;
        }
      }

      const unitTotal = itemPrice + priceDeltas;
      const itemTotal = unitTotal * (item.quantity || 1);
      subtotal += itemTotal;

      const rawCust = item.customizations;
      let customList: any[] = [];
      if (Array.isArray(rawCust)) {
        customList = rawCust;
      } else if (rawCust && typeof rawCust === 'object') {
        customList = Object.entries(rawCust).map(([key, val]) => ({
          fieldLabel: key,
          fieldType: 'TEXT',
          value: String(val),
          priceDelta: 0,
        }));
      }

      const cakeMsg = item.cakeMessage || (typeof rawCust === 'object' && !Array.isArray(rawCust) ? rawCust?.cakeMessage : null);
      const photo = item.photoUrl || (typeof rawCust === 'object' && !Array.isArray(rawCust) ? rawCust?.photoUrl : null);

      orderItemsData.push({
        storeId: store.id,
        productId: prod.id,
        variantId: item.variantId || null,
        productTitle: prod.title,
        variantTitle,
        price: unitTotal,
        quantity: item.quantity || 1,
        totalPrice: itemTotal,
        cakeMessage: cakeMsg || null,
        photoUrl: photo || null,
        selectedOptions: item.selectedOptions ? JSON.stringify(item.selectedOptions) : null,
        customizations: {
          create: customList.map((c: any) => ({
            fieldLabel: c.fieldLabel || 'Customization',
            fieldType: c.fieldType || 'TEXT',
            value: String(c.value || ''),
            priceDelta: c.priceDelta || 0,
          })),
        },
      });

      inventoryUpdates.push({
        productId: prod.id,
        qty: item.quantity || 1,
      });
    }

    // Coupon discount calculation
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await prisma.coupon.findFirst({
        where: { storeId: store.id, code: couponCode.trim().toUpperCase(), isActive: true },
      });
      if (coupon && subtotal >= coupon.minOrderValue) {
        if (coupon.discountType === 'PERCENTAGE') {
          discountAmount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
            discountAmount = coupon.maxDiscount;
          }
        } else {
          discountAmount = Math.min(coupon.discountValue, subtotal);
        }
        discountAmount = Math.round(discountAmount);

        // Increment coupon count
        await prisma.coupon.update({
          where: { id: coupon.id },
          data: { usageCount: { increment: 1 } },
        });
      }
    }

    const shippingAmt = parseFloat(deliveryFee) || 0;
    const finalTotal = Math.max(0, subtotal - discountAmount + shippingAmt);
    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    const normalizedAddress = shippingAddress
      ? JSON.stringify(shippingAddress)
      : JSON.stringify({
          fullName: recipientName || customerName,
          street: deliveryAddress || '',
          city: deliveryCity || '',
          state: deliveryState || '',
          postalCode: deliveryPincode || '',
          country: 'India',
        });

    // Atomic transaction
    const order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          storeId: store.id,
          orderNumber,
          customerName,
          customerEmail,
          customerPhone: customerPhone || null,
          recipientName: recipientName || customerName,
          recipientPhone: recipientPhone || customerPhone || null,
          deliveryPincode: deliveryPincode || null,
          deliveryCity: deliveryCity || null,
          deliveryState: deliveryState || null,
          deliveryAddress: deliveryAddress || null,
          deliveryDate: deliveryDate || new Date().toISOString().split('T')[0],
          deliverySlotLabel: deliverySlotLabel || 'Standard Delivery',
          deliveryMethodCode: deliveryMethodCode || 'STANDARD',
          deliveryFee: shippingAmt,
          giftMessage: giftMessage || null,
          senderName: senderName || customerName,
          senderPhone: senderPhone || customerPhone || null,
          senderEmail: senderEmail || customerEmail,
          shippingAddress: normalizedAddress,
          subtotalAmount: subtotal,
          shippingAmount: shippingAmt,
          taxAmount: 0,
          discountAmount,
          couponCode: couponCode || null,
          totalAmount: finalTotal,
          paymentMethod,
          status: 'CONFIRMED',
          paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PAID',
          fulfillmentStatus: 'UNFULFILLED',
          items: {
            create: orderItemsData,
          },
          statusHistory: {
            create: [
              {
                status: 'CONFIRMED',
                notes: paymentMethod === 'COD' ? 'Order confirmed via Cash on Delivery' : 'Payment successfully authorized & confirmed',
                actor: 'SYSTEM',
              },
            ],
          },
        },
        include: {
          items: { include: { customizations: true } },
          statusHistory: true,
        },
      });

      // Deduct inventory
      for (const update of inventoryUpdates) {
        const currentProd = await tx.product.findUnique({ where: { id: update.productId } });
        if (currentProd) {
          const newQty = Math.max(0, currentProd.inventoryQuantity - update.qty);
          await tx.product.update({
            where: { id: update.productId },
            data: { inventoryQuantity: newQty },
          });

          await tx.inventoryLog.create({
            data: {
              storeId: store.id,
              productId: update.productId,
              changeAmount: -update.qty,
              newQuantity: newQty,
              reason: 'ORDER_PLACED',
            },
          });
        }
      }

      return createdOrder;
    });

    res.status(201).json({
      message: 'Gift order placed successfully!',
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        trackingToken: order.trackingToken,
        totalAmount: order.totalAmount,
        subtotalAmount: order.subtotalAmount,
        deliveryFee: order.deliveryFee,
        discountAmount: order.discountAmount,
        currency: store.currency,
        itemsCount: order.items.length,
        status: order.status,
        recipientName: order.recipientName,
        deliveryCity: order.deliveryCity,
        deliveryPincode: order.deliveryPincode,
        deliveryDate: order.deliveryDate,
        deliverySlotLabel: order.deliverySlotLabel,
        giftMessage: order.giftMessage,
      },
      pushNotification: {
        title: `🎁 New Gift Order! ${store.currency} ${order.totalAmount.toFixed(0)}`,
        body: `Order #${order.orderNumber} for ${order.recipientName} on ${order.deliveryDate}`,
        storeId: store.id,
        orderId: order.id,
      },
    });
  } catch (error) {
    console.error('Storefront Checkout Error:', error);
    res.status(500).json({ error: 'Failed to process checkout' });
  }
};

storefrontRouter.post('/checkout', handleCheckoutOrder);
storefrontRouter.post('/orders', handleCheckoutOrder);

/**
 * GET /api/storefront/orders/:orderNumber/track and /track/:orderNumber
 * Public live order tracking endpoint with interactive timeline progress
 */
const handleTrackOrder = async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const { orderNumber } = req.params;

    if (!orderNumber) {
      res.status(400).json({ error: 'Order number is required' });
      return;
    }

    const cleanOrderNumber = orderNumber.trim().toUpperCase();

    const order = await prisma.order.findFirst({
      where: {
        orderNumber: { equals: cleanOrderNumber },
      },
      include: {
        items: {
          include: { customizations: true },
        },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
        store: {
          select: { name: true, currency: true },
        },
      },
    });

    if (!order) {
      res.status(404).json({
        error: 'Order Not Found',
        message: `No order found with number "${cleanOrderNumber}". Please verify your order details.`,
      });
      return;
    }

    let shippingAddress = {};
    try {
      shippingAddress = JSON.parse(order.shippingAddress || '{}');
    } catch {}

    // Lifecycle steps
    const statusSequence = [
      { key: 'CONFIRMED', label: 'Order Confirmed', desc: 'Gift order received and payment confirmed.' },
      { key: 'ACCEPTED', label: 'Order Accepted', desc: 'Accepted by master chef and lead artisan florist.' },
      { key: 'PREPARING', label: 'Artisanal Preparation', desc: 'Fresh floral crafting / confections baking in progress.' },
      { key: 'READY_FOR_DISPATCH', label: 'Quality Checked & Packed', desc: 'Gift boxed, sealed with gold ribbon and message card.' },
      { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Assigned to delivery executive heading to recipient.' },
      { key: 'DELIVERED', label: 'Delivered', desc: 'Handed to recipient with festive celebration.' },
    ];

    const currentIdx = statusSequence.findIndex((s) => s.key === order.status);
    const effectiveIdx = currentIdx >= 0 ? currentIdx : order.status === 'DELIVERED' ? 5 : 0;

    const timeline = statusSequence.map((step, idx) => {
      const historyEntry = order.statusHistory.find((h) => h.status === step.key);
      const isCompleted = idx <= effectiveIdx;
      return {
        step: idx + 1,
        title: step.label,
        description: historyEntry?.notes || step.desc,
        date: historyEntry ? historyEntry.createdAt.toISOString() : isCompleted ? order.updatedAt.toISOString() : null,
        completed: isCompleted,
        current: idx === effectiveIdx,
      };
    });

    res.json({
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        recipientName: order.recipientName,
        deliveryCity: order.deliveryCity,
        deliveryPincode: order.deliveryPincode,
        deliveryDate: order.deliveryDate,
        deliverySlotLabel: order.deliverySlotLabel,
        deliveryMethodCode: order.deliveryMethodCode,
        giftMessage: order.giftMessage,
        shippingAddress,
        totalAmount: order.totalAmount,
        subtotalAmount: order.subtotalAmount,
        deliveryFee: order.deliveryFee,
        discountAmount: order.discountAmount,
        currency: order.store.currency,
        status: order.status,
        fulfillmentStatus: order.fulfillmentStatus,
        paymentStatus: order.paymentStatus,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        items: order.items.map((i) => ({
          id: i.id,
          productTitle: i.productTitle,
          variantTitle: i.variantTitle,
          price: i.price,
          quantity: i.quantity,
          totalPrice: i.totalPrice,
          cakeMessage: i.cakeMessage,
          photoUrl: i.photoUrl,
          customizations: i.customizations,
        })),
        timeline,
        statusHistory: order.statusHistory,
      },
    });
  } catch (error) {
    console.error('Order Tracking Error:', error);
    res.status(500).json({ error: 'Failed to retrieve order tracking details' });
  }
};

storefrontRouter.get('/track/:orderNumber', handleTrackOrder);
storefrontRouter.get('/orders/:orderNumber/track', handleTrackOrder);

/**
 * Customer Authentication & Profile
 */
storefrontRouter.post('/auth/register', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password || !name) {
      res.status(400).json({ error: 'Name, email, and password are required' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      res.status(409).json({ error: 'An account with this email address already exists. Please sign in.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email: cleanEmail,
        name: name.trim(),
        passwordHash,
        role: 'CUSTOMER',
      },
      select: { id: true, name: true, email: true, role: true },
    });

    const token = signJwtToken(user);

    res.status(201).json({
      message: 'Account created successfully!',
      token,
      customer: user,
    });
  } catch (error) {
    console.error('Customer Register Error:', error);
    res.status(500).json({ error: 'Failed to create customer account' });
  }
});

storefrontRouter.post('/auth/login', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = signJwtToken(user);

    res.json({
      message: 'Signed in successfully!',
      token,
      customer: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Customer Login Error:', error);
    res.status(500).json({ error: 'Failed to sign in' });
  }
});

storefrontRouter.get('/customer/orders', async (req: StorefrontRequest, res: Response): Promise<void> => {
  try {
    const email = (req.query.email as string) || (req.headers['x-customer-email'] as string);

    if (!email) {
      res.status(400).json({ error: 'Customer email is required' });
      return;
    }

    const orders = await prisma.order.findMany({
      where: {
        customerEmail: {
          equals: email.trim().toLowerCase(),
        },
      },
      include: {
        items: { include: { customizations: true } },
        store: { select: { currency: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      orders: orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        totalAmount: o.totalAmount,
        currency: o.store.currency,
        status: o.status,
        fulfillmentStatus: o.fulfillmentStatus,
        paymentStatus: o.paymentStatus,
        recipientName: o.recipientName,
        deliveryDate: o.deliveryDate,
        deliverySlotLabel: o.deliverySlotLabel,
        createdAt: o.createdAt,
        itemsCount: o.items.length,
        items: o.items,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch customer orders' });
  }
});
