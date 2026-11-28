import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.js';
import { prisma } from '../prisma.js';
import { Store } from '@prisma/client';

export interface TenantRequest extends AuthenticatedRequest {
  currentStore?: Store;
}

/**
 * Multi-Tenant Security Guard Middleware
 * 
 * Guarantees that:
 * 1. The requested storeId exists.
 * 2. The authenticated user is the legitimate owner of the requested tenant store.
 * 3. Prevents Cross-Tenant Data Access (Tenants reading/mutating other tenants' data).
 */
export async function requireStoreOwner(
  req: TenantRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized: Authentication required' });
    return;
  }

  const storeId = req.params.storeId || (req.headers['x-store-id'] as string);

  if (!storeId) {
    res.status(400).json({ error: 'Bad Request: storeId parameter or x-store-id header required' });
    return;
  }

  try {
    const store = await prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!store) {
      res.status(404).json({ error: 'Tenant Error: Store not found' });
      return;
    }

    if (store.ownerId !== req.user.id) {
      res.status(403).json({
        error: 'Forbidden: Multi-tenant security violation. You do not have permission to access or modify this tenant store.',
        storeId,
      });
      return;
    }

    req.currentStore = store;
    next();
  } catch (err) {
    console.error('Tenant Isolation Middleware Error:', err);
    res.status(500).json({ error: 'Internal server error during tenant authorization' });
  }
}
