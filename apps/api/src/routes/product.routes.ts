import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireStoreOwner, TenantRequest } from '../middleware/tenantIsolation.js';

export const productRouter = Router({ mergeParams: true });

productRouter.use(requireAuth, requireStoreOwner);

/**
 * GET /api/stores/:storeId/products
 * Retrieves all products belonging to this tenant store
 */
productRouter.get('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const { category, status, search } = req.query;

    const where: any = { storeId };
    if (category) where.category = category as string;
    if (status) where.status = status as string;
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        variants: true,
        options: { include: { values: true } },
        customizationFields: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = products.map((p) => ({
      ...p,
      images: JSON.parse(p.images || '[]'),
      variants: p.variants.map((v) => ({
        ...v,
        options: JSON.parse(v.options || '{}'),
      })),
      options: (p.options || []).map((o) => ({
        ...o,
        values: o.values || [],
      })),
      customizationFields: p.customizationFields || [],
    }));

    res.json({ products: formatted });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

/**
 * GET /api/stores/:storeId/products/:productId
 * Retrieves a single product by ID ensuring storeId match
 */
productRouter.get('/:productId', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { storeId, productId } = req.params;

    const product = await prisma.product.findFirst({
      where: { id: productId, storeId },
      include: {
        variants: true,
        options: { include: { values: true } },
        customizationFields: true,
      },
    });

    if (!product) {
      res.status(404).json({ error: 'Product not found in this store' });
      return;
    }

    res.json({
      product: {
        ...product,
        images: JSON.parse(product.images || '[]'),
        variants: product.variants.map((v) => ({
          ...v,
          options: JSON.parse(v.options || '{}'),
        })),
        options: (product.options || []).map((o) => ({
          ...o,
          values: o.values || [],
        })),
        customizationFields: product.customizationFields || [],
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

/**
 * POST /api/stores/:storeId/products
 * Creates a new product with optional variants and initial inventory logging
 */
productRouter.post('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const {
      title,
      slug,
      description,
      price,
      compareAtPrice,
      costPrice,
      images,
      status,
      category,
      categoryId,
      subcategoryId,
      inventoryQuantity,
      trackInventory,
      preparationLeadTimeHours,
      isPersonalizable,
      isPerishable,
      allowSameDay,
      allowMidnight,
      badge,
      variants,
      options,
      customizationFields,
    } = req.body;

    if (!title || price === undefined) {
      res.status(400).json({ error: 'Product title and price are required' });
      return;
    }

    // Generate or format slug
    const cleanSlug = (slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'product';

    // Verify intra-tenant slug uniqueness
    const existing = await prisma.product.findFirst({
      where: { storeId, slug: cleanSlug },
    });
    if (existing) {
      res.status(409).json({ error: `A product with slug "${cleanSlug}" already exists in this store.` });
      return;
    }

    const initialQty = inventoryQuantity || 0;

    const product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          storeId,
          title,
          slug: cleanSlug,
          description: description || null,
          price: Number(price),
          compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
          costPrice: costPrice ? Number(costPrice) : null,
          images: JSON.stringify(Array.isArray(images) ? images : []),
          status: status || 'ACTIVE',
          category: category || null,
          categoryId: categoryId || null,
          subcategoryId: subcategoryId || null,
          inventoryQuantity: initialQty,
          trackInventory: trackInventory !== undefined ? trackInventory : true,
          preparationLeadTimeHours: preparationLeadTimeHours !== undefined ? Number(preparationLeadTimeHours) : 2,
          isPersonalizable: isPersonalizable === true,
          isPerishable: isPerishable === true,
          allowSameDay: allowSameDay !== false,
          allowMidnight: allowMidnight !== false,
          badge: badge || null,
          variants: Array.isArray(variants) && variants.length > 0
            ? {
                create: variants.map((v: any) => ({
                  storeId,
                  title: v.title,
                  sku: v.sku || null,
                  price: Number(v.price || price),
                  inventoryQuantity: Number(v.inventoryQuantity || 0),
                  options: JSON.stringify(v.options || {}),
                })),
              }
            : undefined,
        },
        include: { variants: true },
      });

      // Create initial inventory audit log
      if (initialQty > 0) {
        await tx.inventoryLog.create({
          data: {
            storeId,
            productId: created.id,
            changeAmount: initialQty,
            newQuantity: initialQty,
            reason: 'INITIAL_STOCK',
          },
        });
      }

      // Add options if provided
      if (Array.isArray(options) && options.length > 0) {
        let optOrder = 1;
        for (const opt of options) {
          await tx.productOption.create({
            data: {
              productId: created.id,
              name: opt.name,
              sortOrder: optOrder++,
              values: {
                create: (opt.values || []).map((val: any) => ({
                  value: val.value,
                  priceDelta: Number(val.priceDelta || 0),
                  isDefault: val.isDefault === true,
                })),
              },
            },
          });
        }
      }

      // Add customization fields if provided
      if (Array.isArray(customizationFields) && customizationFields.length > 0) {
        for (const cf of customizationFields) {
          await tx.productCustomizationField.create({
            data: {
              productId: created.id,
              fieldType: cf.fieldType || 'TEXT',
              label: cf.label,
              placeholder: cf.placeholder || null,
              required: cf.required === true,
              maxLength: cf.maxLength ? Number(cf.maxLength) : null,
              priceDelta: Number(cf.priceDelta || 0),
              options: cf.options ? JSON.stringify(cf.options) : null,
            },
          });
        }
      }

      // Link category to ProductCategory junction table
      let resolvedCatId = categoryId;
      if (!resolvedCatId && category) {
        const found = await tx.category.findFirst({
          where: {
            storeId,
            OR: [
              { name: { equals: category } },
              { slug: { equals: category.toLowerCase().replace(/[^a-z0-9]/g, '-') } },
            ],
          },
        });
        if (found) resolvedCatId = found.id;
      }

      if (resolvedCatId) {
        await tx.productCategory.create({
          data: {
            productId: created.id,
            categoryId: resolvedCatId,
          },
        }).catch(() => {});
      }

      if (subcategoryId) {
        await tx.productCategory.create({
          data: {
            productId: created.id,
            categoryId: subcategoryId,
          },
        }).catch(() => {});
      }

      return created;
    });

    res.status(201).json({
      message: 'Product created successfully',
      product: {
        ...product,
        images: JSON.parse(product.images),
        variants: product.variants.map((v) => ({
          ...v,
          options: JSON.parse(v.options),
        })),
      },
    });
  } catch (error) {
    console.error('Create Product Error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

/**
 * PUT /api/stores/:storeId/products/:productId
 * Updates an existing product and its variants
 */
productRouter.put('/:productId', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { storeId, productId } = req.params;
    const {
      title,
      description,
      price,
      compareAtPrice,
      costPrice,
      images,
      status,
      category,
      inventoryQuantity,
      trackInventory,
    } = req.body;

    const existing = await prisma.product.findFirst({
      where: { id: productId, storeId },
    });
    if (!existing) {
      res.status(404).json({ error: 'Product not found in this store' });
      return;
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: {
        title: title !== undefined ? title : undefined,
        description: description !== undefined ? description : undefined,
        price: price !== undefined ? Number(price) : undefined,
        compareAtPrice: compareAtPrice !== undefined ? (compareAtPrice ? Number(compareAtPrice) : null) : undefined,
        costPrice: costPrice !== undefined ? (costPrice ? Number(costPrice) : null) : undefined,
        images: images !== undefined ? JSON.stringify(images) : undefined,
        status: status !== undefined ? status : undefined,
        category: category !== undefined ? category : undefined,
        inventoryQuantity: inventoryQuantity !== undefined ? Number(inventoryQuantity) : undefined,
        trackInventory: trackInventory !== undefined ? trackInventory : undefined,
      },
      include: { variants: true },
    });

    if (category) {
      const found = await prisma.category.findFirst({
        where: {
          storeId,
          OR: [
            { name: { equals: category } },
            { slug: { equals: category.toLowerCase().replace(/[^a-z0-9]/g, '-') } },
          ],
        },
      });
      if (found) {
        await prisma.productCategory.upsert({
          where: {
            productId_categoryId: {
              productId,
              categoryId: found.id,
            },
          },
          create: {
            productId,
            categoryId: found.id,
          },
          update: {},
        }).catch(() => {});
      }
    }

    res.json({
      message: 'Product updated successfully',
      product: {
        ...updated,
        images: JSON.parse(updated.images),
        variants: updated.variants.map((v) => ({
          ...v,
          options: JSON.parse(v.options),
        })),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

/**
 * DELETE /api/stores/:storeId/products/:productId
 * Deletes a product and cascades to variants and inventory logs
 */
productRouter.delete('/:productId', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { storeId, productId } = req.params;

    const existing = await prisma.product.findFirst({
      where: { id: productId, storeId },
    });
    if (!existing) {
      res.status(404).json({ error: 'Product not found in this store' });
      return;
    }

    await prisma.product.delete({ where: { id: productId } });

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

/**
 * PATCH /api/stores/:storeId/products/:productId/inventory
 * Quick inventory adjustment with audit log tracking
 */
productRouter.patch('/:productId/inventory', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { storeId, productId } = req.params;
    const { changeAmount, reason, variantId } = req.body;

    if (changeAmount === undefined || !reason) {
      res.status(400).json({ error: 'changeAmount and reason are required' });
      return;
    }

    const product = await prisma.product.findFirst({
      where: { id: productId, storeId },
    });
    if (!product) {
      res.status(404).json({ error: 'Product not found in this store' });
      return;
    }

    const delta = Number(changeAmount);
    const newQty = Math.max(0, product.inventoryQuantity + delta);

    const result = await prisma.$transaction(async (tx) => {
      const updatedProduct = await tx.product.update({
        where: { id: productId },
        data: { inventoryQuantity: newQty },
      });

      const log = await tx.inventoryLog.create({
        data: {
          storeId,
          productId,
          variantId: variantId || null,
          changeAmount: delta,
          newQuantity: newQty,
          reason,
        },
      });

      return { updatedProduct, log };
    });

    res.json({
      message: 'Inventory updated successfully',
      newQuantity: result.log.newQuantity,
      log: result.log,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update inventory' });
  }
});

/**
 * GET /api/stores/:storeId/inventory/logs
 * Retrieves audit logs of all inventory movements for this store
 */
productRouter.get('/inventory/logs', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const logs = await prisma.inventoryLog.findMany({
      where: { storeId },
      include: {
        product: { select: { title: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve inventory logs' });
  }
});
