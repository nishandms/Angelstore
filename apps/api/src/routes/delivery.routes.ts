import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireStoreOwner, TenantRequest } from '../middleware/tenantIsolation.js';

export const deliveryRouter = Router({ mergeParams: true });

deliveryRouter.use(requireAuth, requireStoreOwner);

/**
 * GET /api/stores/:storeId/delivery/service-areas
 */
deliveryRouter.get('/service-areas', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const areas = await prisma.serviceArea.findMany({
      where: { storeId },
      orderBy: { pincode: 'asc' },
    });
    res.json({ serviceAreas: areas });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch service areas' });
  }
});

/**
 * POST /api/stores/:storeId/delivery/service-areas
 */
deliveryRouter.post('/service-areas', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const { pincode, city, state, country = 'India', sameDayCutoffHour = 18, midnightCutoffHour = 20, expressAvailable = true } = req.body;

    if (!pincode || !city || !state) {
      res.status(400).json({ error: 'PIN code, city, and state are required' });
      return;
    }

    const area = await prisma.serviceArea.create({
      data: {
        storeId,
        pincode: pincode.trim(),
        city,
        state,
        country,
        sameDayCutoffHour,
        midnightCutoffHour,
        expressAvailable,
        isActive: true,
      },
    });

    res.status(201).json({ serviceArea: area });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create service area' });
  }
});

/**
 * PUT /api/stores/:storeId/delivery/service-areas/:id
 */
deliveryRouter.put('/service-areas/:id', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { pincode, city, state, sameDayCutoffHour, midnightCutoffHour, expressAvailable, isActive } = req.body;

    const area = await prisma.serviceArea.update({
      where: { id },
      data: {
        pincode: pincode?.trim(),
        city,
        state,
        sameDayCutoffHour,
        midnightCutoffHour,
        expressAvailable,
        isActive,
      },
    });

    res.json({ serviceArea: area });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update service area' });
  }
});

/**
 * DELETE /api/stores/:storeId/delivery/service-areas/:id
 */
deliveryRouter.delete('/service-areas/:id', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.serviceArea.delete({ where: { id } });
    res.json({ message: 'Service area deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete service area' });
  }
});

/**
 * GET /api/stores/:storeId/delivery/methods
 */
deliveryRouter.get('/methods', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const methods = await prisma.deliveryMethod.findMany({
      where: { storeId },
      include: { slots: true },
      orderBy: { sortOrder: 'asc' },
    });
    res.json({ deliveryMethods: methods });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch delivery methods' });
  }
});

/**
 * PUT /api/stores/:storeId/delivery/methods/:id
 */
deliveryRouter.put('/methods/:id', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, description, basePrice, sortOrder, isActive } = req.body;

    const method = await prisma.deliveryMethod.update({
      where: { id },
      data: { name, description, basePrice, sortOrder, isActive },
      include: { slots: true },
    });

    res.json({ deliveryMethod: method });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update delivery method' });
  }
});

/**
 * POST /api/stores/:storeId/delivery/slots
 */
deliveryRouter.post('/slots', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { deliveryMethodId, startTime, endTime, slotLabel, priceDelta = 0, capacity = 50 } = req.body;

    if (!deliveryMethodId || !startTime || !endTime || !slotLabel) {
      res.status(400).json({ error: 'DeliveryMethodId, startTime, endTime, and slotLabel are required' });
      return;
    }

    const slot = await prisma.deliverySlot.create({
      data: {
        deliveryMethodId,
        startTime,
        endTime,
        slotLabel,
        priceDelta,
        capacity,
        isActive: true,
      },
    });

    res.status(201).json({ slot });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create slot' });
  }
});
