import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireStoreOwner, TenantRequest } from '../middleware/tenantIsolation.js';

export const couponRouter = Router({ mergeParams: true });

couponRouter.use(requireAuth, requireStoreOwner);

/**
 * GET /api/stores/:storeId/coupons
 */
couponRouter.get('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const coupons = await prisma.coupon.findMany({
      where: { storeId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ coupons });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch coupons' });
  }
});

/**
 * POST /api/stores/:storeId/coupons
 */
couponRouter.post('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const { code, discountType = 'PERCENTAGE', discountValue, minOrderValue = 0, maxDiscount, expiresAt, usageLimit, isActive = true } = req.body;

    if (!code || discountValue === undefined) {
      res.status(400).json({ error: 'Code and discount value are required' });
      return;
    }

    const coupon = await prisma.coupon.create({
      data: {
        storeId,
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: parseFloat(discountValue),
        minOrderValue: parseFloat(minOrderValue) || 0,
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        usageLimit: usageLimit ? parseInt(usageLimit, 10) : null,
        isActive,
      },
    });

    res.status(201).json({ coupon });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create coupon' });
  }
});

/**
 * PUT /api/stores/:storeId/coupons/:id
 */
couponRouter.put('/:id', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { discountType, discountValue, minOrderValue, maxDiscount, expiresAt, usageLimit, isActive } = req.body;

    const coupon = await prisma.coupon.update({
      where: { id },
      data: {
        discountType,
        discountValue: discountValue !== undefined ? parseFloat(discountValue) : undefined,
        minOrderValue: minOrderValue !== undefined ? parseFloat(minOrderValue) : undefined,
        maxDiscount: maxDiscount !== undefined ? (maxDiscount ? parseFloat(maxDiscount) : null) : undefined,
        expiresAt: expiresAt !== undefined ? (expiresAt ? new Date(expiresAt) : null) : undefined,
        usageLimit: usageLimit !== undefined ? (usageLimit ? parseInt(usageLimit, 10) : null) : undefined,
        isActive,
      },
    });

    res.json({ coupon });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update coupon' });
  }
});

/**
 * DELETE /api/stores/:storeId/coupons/:id
 */
couponRouter.delete('/:id', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.coupon.delete({ where: { id } });
    res.json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete coupon' });
  }
});
