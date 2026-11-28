import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireStoreOwner, TenantRequest } from '../middleware/tenantIsolation.js';

export const orderRouter = Router({ mergeParams: true });

orderRouter.use(requireAuth, requireStoreOwner);

/**
 * GET /api/stores/:storeId/orders
 * Retrieves all orders for this tenant store with items, customizations, and history
 */
orderRouter.get('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const { status, fulfillmentStatus, deliveryDate } = req.query;

    const where: any = { storeId };
    if (status) where.status = status as string;
    if (fulfillmentStatus) where.fulfillmentStatus = fulfillmentStatus as string;
    if (deliveryDate) where.deliveryDate = deliveryDate as string;

    const orders = await prisma.order.findMany({
      where,
      include: {
        items: {
          include: { customizations: true },
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = orders.map((o) => {
      let shippingAddress = {};
      try {
        shippingAddress = JSON.parse(o.shippingAddress || '{}');
      } catch {}

      return {
        ...o,
        shippingAddress,
      };
    });

    res.json({ orders: formatted });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve orders' });
  }
});

/**
 * GET /api/stores/:storeId/orders/:orderId
 * Retrieves detailed order by ID
 */
orderRouter.get('/:orderId', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { storeId, orderId } = req.params;

    const order = await prisma.order.findFirst({
      where: { id: orderId, storeId },
      include: {
        items: {
          include: { customizations: true },
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found in this store' });
      return;
    }

    let shippingAddress = {};
    try {
      shippingAddress = JSON.parse(order.shippingAddress || '{}');
    } catch {}

    res.json({
      order: {
        ...order,
        shippingAddress,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve order' });
  }
});

/**
 * Update order status handler (supports PATCH and POST)
 */
const updateOrderStatus = async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { storeId, orderId } = req.params;
    const { status, notes } = req.body;

    const validStatuses = [
      'PENDING',
      'PENDING_PAYMENT',
      'PAID',
      'CONFIRMED',
      'ACCEPTED',
      'PREPARING',
      'READY_FOR_DISPATCH',
      'SHIPPED',
      'DISPATCHED',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'FULFILLED',
      'CANCELLED',
      'DELIVERY_FAILED',
    ];

    if (!status || !validStatuses.includes(status)) {
      res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
      return;
    }

    const order = await prisma.order.findFirst({
      where: { id: orderId, storeId },
    });

    if (!order) {
      res.status(404).json({ error: 'Order not found in this store' });
      return;
    }

    let fulfillmentStatus = order.fulfillmentStatus;
    if (status === 'DELIVERED' || status === 'FULFILLED') {
      fulfillmentStatus = 'FULFILLED';
    } else if (status === 'OUT_FOR_DELIVERY' || status === 'SHIPPED' || status === 'DISPATCHED') {
      fulfillmentStatus = 'PARTIALLY_FULFILLED';
    } else if (status === 'PREPARING' || status === 'READY_FOR_DISPATCH' || status === 'ACCEPTED') {
      fulfillmentStatus = 'UNFULFILLED';
    } else if (status === 'CANCELLED') {
      fulfillmentStatus = 'CANCELLED';
    }

    const defaultNotes: Record<string, string> = {
      ACCEPTED: 'Order accepted by store manager.',
      PREPARING: 'Flowers fresh styled & confections baking in progress.',
      READY_FOR_DISPATCH: 'Quality checked, luxury gift box sealed with ribbon.',
      DISPATCHED: 'Dispatched to delivery executive.',
      OUT_FOR_DELIVERY: 'Delivery executive on the way to recipient address.',
      DELIVERED: 'Package successfully delivered to recipient.',
      CANCELLED: 'Order cancelled.',
    };

    const updated = await prisma.$transaction(async (tx) => {
      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: {
          status,
          fulfillmentStatus,
        },
        include: {
          items: { include: { customizations: true } },
          statusHistory: { orderBy: { createdAt: 'desc' } },
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status,
          notes: notes || defaultNotes[status] || `Order status updated to ${status}`,
          actor: 'ADMIN',
        },
      });

      return updatedOrder;
    });

    let shippingAddress = {};
    try {
      shippingAddress = JSON.parse(updated.shippingAddress || '{}');
    } catch {}

    res.json({
      message: `Order #${order.orderNumber} status updated to ${status}`,
      order: {
        ...updated,
        shippingAddress,
      },
    });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

orderRouter.patch('/:orderId/status', updateOrderStatus);
orderRouter.post('/:orderId/status', updateOrderStatus);

/**
 * PATCH /api/stores/:storeId/orders/:orderId/fulfill
 */
orderRouter.patch('/:orderId/fulfill', async (req: TenantRequest, res: Response): Promise<void> => {
  req.body.status = 'DELIVERED';
  await updateOrderStatus(req, res);
});
