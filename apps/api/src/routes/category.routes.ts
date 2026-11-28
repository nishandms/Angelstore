import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireStoreOwner, TenantRequest } from '../middleware/tenantIsolation.js';

export const categoryRouter = Router({ mergeParams: true });

categoryRouter.use(requireAuth, requireStoreOwner);

/**
 * GET /api/stores/:storeId/categories
 */
categoryRouter.get('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;

    const categories = await prisma.category.findMany({
      where: { storeId },
      include: {
        children: { orderBy: { sortOrder: 'asc' } },
        products: true,
      },
      orderBy: { sortOrder: 'asc' },
    });

    const rootCategories = categories
      .filter((c) => !c.parentId)
      .map((c) => ({
        ...c,
        productCount: c.products.length,
        children: c.children.map((ch) => ({
          ...ch,
          productCount: categories.find((x) => x.id === ch.id)?.products.length || 0,
        })),
      }));

    res.json({ categories: rootCategories, all: categories });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

/**
 * POST /api/stores/:storeId/categories
 */
categoryRouter.post('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const { name, slug, description, imageUrl, bannerUrl, parentId, sortOrder, isActive } = req.body;

    if (!name) {
      res.status(400).json({ error: 'Category name is required' });
      return;
    }

    const generatedSlug = (slug || name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const category = await prisma.category.create({
      data: {
        storeId,
        name,
        slug: generatedSlug,
        description,
        imageUrl,
        bannerUrl,
        parentId: parentId || null,
        sortOrder: sortOrder || 0,
        isActive: isActive !== false,
      },
    });

    res.status(201).json({ category });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

/**
 * PUT /api/stores/:storeId/categories/:id
 */
categoryRouter.put('/:id', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { storeId, id } = req.params;
    const { name, description, imageUrl, bannerUrl, parentId, sortOrder, isActive } = req.body;

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name,
        description,
        imageUrl,
        bannerUrl,
        parentId: parentId !== undefined ? parentId : undefined,
        sortOrder,
        isActive,
      },
    });

    res.json({ category: updated });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update category' });
  }
});

/**
 * DELETE /api/stores/:storeId/categories/:id
 */
categoryRouter.delete('/:id', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.category.delete({ where: { id } });
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
});
