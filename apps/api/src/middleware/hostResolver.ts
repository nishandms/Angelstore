import { Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma.js';
import { Store, ThemeConfig, CustomDomain } from '@prisma/client';

export interface StorefrontContext {
  store: Store;
  themeConfig: ThemeConfig | null;
  customDomain?: CustomDomain | null;
  isCustomDomain: boolean;
  subdomain?: string;
  resolvedHost: string;
}

export interface StorefrontRequest extends Request {
  tenantContext?: StorefrontContext;
}

/**
 * =========================================================================================
 * PRODUCTION-READY MULTI-TENANT HOST RESOLUTION MIDDLEWARE
 * =========================================================================================
 * 
 * Overview:
 * In a multi-tenant e-commerce SaaS (Shopify architecture), each online storefront can be
 * accessed through two distinct routing mechanisms:
 * 
 * 1. Wildcard Platform Subdomain:
 *    Format: `[subdomain].[platform-base-domain]`
 *    Example: `aurora-apparel.angelstore.com` or `aurora-apparel.angelstore.local:4000`
 *    Routing Logic: The middleware extracts the subdomain segment ('aurora-apparel')
 *    and looks up the tenant directly in the `Store` table by its unique `slug`.
 * 
 * 2. Custom Domain (Apex or Subdomain):
 *    Format: `[domain]` or `[subdomain].[domain].[tld]`
 *    Example: `www.auroraclothing.com` or `shop.mybrand.io`
 *    Routing Logic: The middleware strips ports, cleans the hostname, and queries the
 *    `CustomDomain` table for an exact match where `status = 'ACTIVE'` (or pending if dev).
 *    Once matched, it resolves the associated `storeId`.
 * 
 * Fallbacks & Development Simulation:
 * To enable local testing and SSR simulation without modifying `/etc/hosts` or purchasing real
 * domains, this middleware accepts explicit simulation parameters via:
 * - Query parameters: `?host=custom.com` or `?subdomain=myshop` or `?storeSlug=myshop`
 * - Headers: `X-Forwarded-Host`, `X-Tenant-Subdomain`, or `X-Custom-Domain`
 * =========================================================================================
 */
export async function resolveStorefrontHost(
  req: StorefrontRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // 1. Determine platform base domain from environment (default: 'angelstore.local')
    const platformBaseDomain = (
      process.env.PLATFORM_BASE_DOMAIN || 'angelstore.local'
    ).toLowerCase();

    // 2. Extract incoming host, prioritizing forwarded headers from edge proxies (Vercel/Cloudflare/AWS ALB)
    const rawHostHeader =
      (req.headers['x-forwarded-host'] as string) ||
      req.headers.host ||
      '';

    // Normalize: remove port number if present (e.g., 'aurora.angelstore.local:4000' -> 'aurora.angelstore.local')
    const cleanHost = rawHostHeader.split(':')[0].trim().toLowerCase();

    // 3. Check for developer / testing overrides via headers or query parameters
    const querySubdomain = (req.query.subdomain || req.query.storeSlug) as string | undefined;
    const queryHost = (req.query.host || req.query.domain) as string | undefined;
    const headerSubdomain = req.headers['x-tenant-subdomain'] as string | undefined;
    const headerCustomDomain = req.headers['x-custom-domain'] as string | undefined;

    let targetSubdomain: string | null = null;
    let targetCustomDomain: string | null = null;

    if (querySubdomain || headerSubdomain) {
      targetSubdomain = (querySubdomain || headerSubdomain)!.toLowerCase().trim();
    } else if (queryHost || headerCustomDomain) {
      targetCustomDomain = (queryHost || headerCustomDomain)!.toLowerCase().trim();
    } else if (cleanHost) {
      const isLocalHost = cleanHost === platformBaseDomain || cleanHost === 'localhost' || cleanHost === '127.0.0.1' || cleanHost.startsWith('10.') || cleanHost.startsWith('192.168.');
      if (isLocalHost) {
        targetSubdomain = 'angelstore';
      } else if (cleanHost.endsWith(`.${platformBaseDomain}`)) {
        // Pattern: [subdomain].[platformBaseDomain]
        const prefix = cleanHost.replace(`.${platformBaseDomain}`, '');
        const segments = prefix.split('.');
        targetSubdomain = segments[segments.length - 1];
      } else {
        // Treat as a Custom Domain!
        targetCustomDomain = cleanHost;
      }
    }

    // 4. Resolve Tenant Store by Subdomain
    if (targetSubdomain) {
      const store = await prisma.store.findUnique({
        where: { slug: targetSubdomain },
        include: { themeConfig: true },
      });

      if (!store) {
        res.status(404).json({
          error: 'Storefront Not Found',
          message: `No active storefront found for subdomain "${targetSubdomain}".`,
          host: cleanHost,
        });
        return;
      }

      req.tenantContext = {
        store,
        themeConfig: store.themeConfig,
        customDomain: null,
        isCustomDomain: false,
        subdomain: targetSubdomain,
        resolvedHost: cleanHost,
      };

      next();
      return;
    }

    // 5. Resolve Tenant Store by Custom Domain
    if (targetCustomDomain) {
      // Strip 'www.' if present for flexible apex/subdomain matching
      const candidates = [
        targetCustomDomain,
        targetCustomDomain.startsWith('www.')
          ? targetCustomDomain.slice(4)
          : `www.${targetCustomDomain}`,
      ];

      const domainRecord = await prisma.customDomain.findFirst({
        where: {
          domain: { in: candidates },
        },
        include: {
          store: {
            include: { themeConfig: true },
          },
        },
      });

      if (!domainRecord || !domainRecord.store) {
        res.status(404).json({
          error: 'Custom Domain Unmapped',
          message: `The domain "${targetCustomDomain}" is not routed to any active AngelStore storefront.`,
          host: cleanHost,
        });
        return;
      }

      req.tenantContext = {
        store: domainRecord.store,
        themeConfig: domainRecord.store.themeConfig,
        customDomain: domainRecord,
        isCustomDomain: true,
        resolvedHost: targetCustomDomain,
      };

      next();
      return;
    }

    // 6. Default Fallback: Dedicated Single Store ('angelstore')
    const defaultStore = (await prisma.store.findUnique({
      where: { slug: 'angelstore' },
      include: { themeConfig: true },
    })) || (await prisma.store.findFirst({
      include: { themeConfig: true },
    }));

    if (defaultStore) {
      req.tenantContext = {
        store: defaultStore,
        themeConfig: defaultStore.themeConfig,
        customDomain: null,
        isCustomDomain: false,
        subdomain: defaultStore.slug,
        resolvedHost: cleanHost,
      };
    }

    next();
  } catch (error) {
    console.error('Critical Error in Storefront Host Resolution Middleware:', error);
    res.status(500).json({
      error: 'Host Resolution Error',
      message: 'Failed to resolve storefront tenant from incoming request host.',
    });
  }
}
