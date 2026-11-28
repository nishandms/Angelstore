import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth.js';
import { requireStoreOwner, TenantRequest } from '../middleware/tenantIsolation.js';
import { DEFAULT_THEMES } from '@angelstore/shared';

export const storeRouter = Router();

storeRouter.use(requireAuth);

/**
 * GET /api/stores/my-stores
 * Returns all stores owned by the authenticated user
 */
storeRouter.get('/my-stores', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const stores = await prisma.store.findMany({
      where: { ownerId: req.user!.id },
      include: {
        themeConfig: true,
        domains: true,
        _count: {
          select: { products: true, orders: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ stores });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve stores' });
  }
});

/**
 * POST /api/stores
 * Creates a new store for the user with automated default theme provisioning
 */
storeRouter.post('/', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, slug, description, currency, themePreset } = req.body;

    if (!name) {
      res.status(400).json({ error: 'Store name is required' });
      return;
    }

    const cleanSlug = (slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'store';

    // Check if slug is taken
    const existing = await prisma.store.findUnique({ where: { slug: cleanSlug } });
    if (existing) {
      res.status(409).json({ error: `The store URL subdomain "${cleanSlug}" is already taken.` });
      return;
    }

    const selectedThemeKey = (themePreset && DEFAULT_THEMES[themePreset]) ? themePreset : 'minimal';
    const chosenTheme = DEFAULT_THEMES[selectedThemeKey];

    const store = await prisma.store.create({
      data: {
        ownerId: req.user!.id,
        name,
        slug: cleanSlug,
        description: description || null,
        currency: currency || 'INR',
        themeConfig: {
          create: {
            themeId: chosenTheme.themeId,
            primaryColor: chosenTheme.colors.primary,
            accentColor: chosenTheme.colors.accent,
            backgroundColor: chosenTheme.colors.background,
            textColor: chosenTheme.colors.text,
            fontFamily: chosenTheme.typography.fontHeading,
            headerLayout: chosenTheme.headerLayout,
            bannerTitle: chosenTheme.bannerTitle,
            bannerSubtitle: chosenTheme.bannerSubtitle,
            blocks: JSON.stringify(chosenTheme.blocks),
          },
        },
      },
      include: { themeConfig: true, domains: true },
    });

    res.status(201).json({
      message: 'Store created successfully',
      store,
    });
  } catch (error) {
    console.error('Create Store Error:', error);
    res.status(500).json({ error: 'Failed to create store' });
  }
});

/**
 * GET /api/stores/:storeId
 * Returns detailed store data + dashboard analytics summary
 */
storeRouter.get('/:storeId', requireStoreOwner, async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const store = await prisma.store.findUnique({
      where: { id: req.params.storeId },
      include: {
        themeConfig: true,
        domains: true,
        _count: {
          select: { products: true, orders: true },
        },
      },
    });

    // Compute basic store dashboard metrics
    const orders = await prisma.order.findMany({
      where: { storeId: req.params.storeId },
      select: { totalAmount: true, status: true, fulfillmentStatus: true },
    });

    const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const pendingOrdersCount = orders.filter((o) => o.fulfillmentStatus === 'UNFULFILLED').length;

    res.json({
      store,
      metrics: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalOrders: orders.length,
        pendingOrders: pendingOrdersCount,
        productCount: store?._count.products || 0,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch store details' });
  }
});

/**
 * GET /api/stores/:storeId/dashboard/summary
 * Detailed executive dashboard summary for Gifting Operations
 */
storeRouter.get('/:storeId/dashboard/summary', requireStoreOwner, async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const todayStr = new Date().toISOString().split('T')[0];

    const [orders, products, categories] = await Promise.all([
      prisma.order.findMany({
        where: { storeId },
        include: {
          items: true,
          statusHistory: { take: 1, orderBy: { createdAt: 'desc' } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.findMany({
        where: { storeId },
        select: { id: true, title: true, category: true, price: true, inventoryQuantity: true, status: true },
      }),
      prisma.category.findMany({
        where: { storeId, parentId: null },
      }),
    ]);

    let totalRevenue = 0;
    let pendingOrders = 0;
    let todayDeliveries = 0;

    const salesByCategoryMap: Record<string, number> = {};
    for (const c of categories) {
      salesByCategoryMap[c.name] = 0;
    }

    for (const order of orders) {
      if (order.status !== 'CANCELLED') {
        totalRevenue += order.totalAmount;
      }

      if (['CONFIRMED', 'ACCEPTED', 'PREPARING', 'READY_FOR_DISPATCH'].includes(order.status) || order.fulfillmentStatus === 'UNFULFILLED') {
        pendingOrders++;
      }

      if (order.deliveryDate === todayStr) {
        todayDeliveries++;
      }

      for (const item of order.items) {
        const prod = products.find((p) => p.id === item.productId);
        const cat = prod?.category || 'Other';
        salesByCategoryMap[cat] = (salesByCategoryMap[cat] || 0) + item.totalPrice;
      }
    }

    const lowInventoryCount = products.filter((p) => p.inventoryQuantity <= 5 && p.status === 'ACTIVE').length;

    const recentOrders = orders.slice(0, 8).map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      recipientName: o.recipientName,
      deliveryCity: o.deliveryCity,
      deliveryDate: o.deliveryDate,
      deliverySlotLabel: o.deliverySlotLabel,
      totalAmount: o.totalAmount,
      status: o.status,
      itemsCount: o.items.length,
      createdAt: o.createdAt,
    }));

    res.json({
      metrics: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalOrders: orders.length,
        pendingOrders,
        todayDeliveries,
        productsCount: products.length,
        lowInventoryCount,
      },
      salesByCategory: Object.entries(salesByCategoryMap).map(([category, revenue]) => ({
        category,
        revenue: Math.round(revenue),
      })),
      recentOrders,
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ error: 'Failed to retrieve dashboard summary' });
  }
});

/**
 * PUT /api/stores/:storeId
 * Updates general store settings
 */
storeRouter.put('/:storeId', requireStoreOwner, async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { name, description, logoUrl, currency } = req.body;

    const updated = await prisma.store.update({
      where: { id: req.params.storeId },
      data: {
        name: name !== undefined ? name : undefined,
        description: description !== undefined ? description : undefined,
        logoUrl: logoUrl !== undefined ? logoUrl : undefined,
        currency: currency !== undefined ? currency : undefined,
      },
      include: { themeConfig: true, domains: true },
    });

    res.json({
      message: 'Store settings updated successfully',
      store: updated,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update store settings' });
  }
});

/**
 * GET /api/stores/:storeId/profit-loss
 * Computes deep real-time sales revenue, COGS, gross profit, and margin analytics
 */
storeRouter.get('/:storeId/profit-loss', requireStoreOwner, async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;

    const orders = await prisma.order.findMany({
      where: { storeId },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, title: true, costPrice: true, price: true, category: true, inventoryQuantity: true, images: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const products = await prisma.product.findMany({
      where: { storeId },
      select: { id: true, title: true, price: true, costPrice: true, category: true, inventoryQuantity: true, images: true, status: true },
    });

    let totalRevenue = 0;
    let totalCogs = 0;
    const ordersByStatus: Record<string, number> = {
      PENDING: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    };

    const productStats = new Map<string, {
      id: string;
      title: string;
      category: string;
      price: number;
      costPrice: number;
      unitsSold: number;
      revenue: number;
      cost: number;
      profit: number;
      margin: number;
      inventoryQuantity: number;
      image: string;
    }>();

    for (const prod of products) {
      let firstImage = '';
      try {
        const imgs = JSON.parse(prod.images || '[]');
        if (imgs.length > 0) firstImage = imgs[0];
      } catch {}

      productStats.set(prod.id, {
        id: prod.id,
        title: prod.title,
        category: prod.category || 'General',
        price: prod.price,
        costPrice: prod.costPrice || 0,
        unitsSold: 0,
        revenue: 0,
        cost: 0,
        profit: 0,
        margin: 0,
        inventoryQuantity: prod.inventoryQuantity,
        image: firstImage,
      });
    }

    for (const order of orders) {
      if (ordersByStatus[order.status] !== undefined) {
        ordersByStatus[order.status]++;
      } else {
        ordersByStatus[order.status] = 1;
      }

      if (order.status === 'CANCELLED') continue;

      for (const item of order.items) {
        const itemRevenue = item.price * item.quantity;
        const unitCost = item.product?.costPrice || 0;
        const itemCost = unitCost * item.quantity;
        const itemProfit = itemRevenue - itemCost;

        totalRevenue += itemRevenue;
        totalCogs += itemCost;

        const stat = productStats.get(item.productId);
        if (stat) {
          stat.unitsSold += item.quantity;
          stat.revenue += itemRevenue;
          stat.cost += itemCost;
          stat.profit += itemProfit;
          stat.margin = stat.revenue > 0 ? Math.round((stat.profit / stat.revenue) * 1000) / 10 : 0;
        }
      }
    }

    const grossProfit = totalRevenue - totalCogs;
    const profitMarginPercentage = totalRevenue > 0 ? Math.round((grossProfit / totalRevenue) * 1000) / 10 : 0;
    const productBreakdown = Array.from(productStats.values()).sort((a, b) => b.profit - a.profit);

    res.json({
      summary: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalCogs: Math.round(totalCogs * 100) / 100,
        grossProfit: Math.round(grossProfit * 100) / 100,
        profitMarginPercentage,
        totalOrders: orders.length,
        ordersByStatus,
      },
      productBreakdown,
    });
  } catch (error) {
    console.error('Profit and Loss calculation error:', error);
    res.status(500).json({ error: 'Failed to compute profit and loss analytics' });
  }
});
