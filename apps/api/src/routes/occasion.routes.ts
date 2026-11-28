import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireStoreOwner, TenantRequest } from '../middleware/tenantIsolation.js';

export const occasionRouter = Router({ mergeParams: true });

occasionRouter.use(requireAuth, requireStoreOwner);

/**
 * GET /api/stores/:storeId/occasions
 */
occasionRouter.get('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const occasions = await prisma.occasion.findMany({
      where: { storeId },
      include: { products: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({
      occasions: occasions.map((o) => ({
        ...o,
        productCount: o.products.length,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch occasions' });
  }
});

/**
 * POST /api/stores/:storeId/occasions
 */
occasionRouter.post('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const { name, slug, description, imageUrl, bannerUrl, sortOrder = 0, isActive = true } = req.body;

    if (!name) {
      res.status(400).json({ error: 'Occasion name is required' });
      return;
    }

    const generatedSlug = (slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const occasion = await prisma.occasion.create({
      data: {
        storeId,
        name,
        slug: generatedSlug,
        description,
        imageUrl,
        bannerUrl,
        sortOrder,
        isActive,
      },
    });

    res.status(201).json({ occasion });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create occasion' });
  }
});

/**
 * PUT /api/stores/:storeId/occasions/:id
 */
occasionRouter.put('/:id', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description, imageUrl, bannerUrl, sortOrder, isActive } = req.body;

    const occasion = await prisma.occasion.update({
      where: { id },
      data: { name, description, imageUrl, bannerUrl, sortOrder, isActive },
    });

    res.json({ occasion });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update occasion' });
  }
});

/**
 * DELETE /api/stores/:storeId/occasions/:id
 */
occasionRouter.delete('/:id', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.occasion.delete({ where: { id } });
    res.json({ message: 'Occasion deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete occasion' });
  }
});
