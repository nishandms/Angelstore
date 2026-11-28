import { Router, Response } from 'express';
import crypto from 'crypto';
import dns from 'dns/promises';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireStoreOwner, TenantRequest } from '../middleware/tenantIsolation.js';

export const domainRouter = Router({ mergeParams: true });

domainRouter.use(requireAuth, requireStoreOwner);

const DEFAULT_CNAME_TARGET = process.env.CNAME_TARGET || 'cname.angelstore.com';
const DEFAULT_A_TARGET = process.env.A_RECORD_TARGET || '76.76.21.21';

/**
 * GET /api/stores/:storeId/domains
 * Lists all custom domains mapped to this store
 */
domainRouter.get('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const domains = await prisma.customDomain.findMany({
      where: { storeId },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ domains });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve custom domains' });
  }
});

/**
 * POST /api/stores/:storeId/domains
 * Provisions a custom domain for verification
 */
domainRouter.post('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const { domain } = req.body;

    if (!domain) {
      res.status(400).json({ error: 'Domain name is required' });
      return;
    }

    // Clean domain: remove protocols (http/https), path, port, whitespace
    const cleanDomain = domain
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .split('/')[0]
      .split(':')[0]
      .trim();

    // Validate domain format (e.g. brand.com or shop.brand.com)
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-_.]+\.[a-zA-Z]{2,}$/;
    if (!domainRegex.test(cleanDomain)) {
      res.status(400).json({ error: 'Invalid domain name format. Example: shop.mybrand.com' });
      return;
    }

    // Check if domain is already registered by ANY tenant
    const existingDomain = await prisma.customDomain.findUnique({
      where: { domain: cleanDomain },
    });

    if (existingDomain) {
      if (existingDomain.storeId === storeId) {
        res.status(409).json({ error: 'This domain is already connected to this store.' });
      } else {
        res.status(409).json({
          error: 'This domain is already mapped to another store. Please verify ownership or contact support.',
        });
      }
      return;
    }

    // Generate cryptographic verification token
    const verificationToken = `angel-verify-${crypto.randomBytes(8).toString('hex')}`;
    const isApex = cleanDomain.split('.').length === 2;

    const newDomain = await prisma.customDomain.create({
      data: {
        storeId,
        domain: cleanDomain,
        status: 'PENDING_VERIFICATION',
        verificationToken,
        dnsRecordType: isApex ? 'A' : 'CNAME',
        dnsTarget: isApex ? DEFAULT_A_TARGET : DEFAULT_CNAME_TARGET,
      },
    });

    res.status(201).json({
      message: 'Custom domain added. Please configure your DNS records to complete verification.',
      domain: newDomain,
      instructions: {
        recordType: newDomain.dnsRecordType,
        host: isApex ? '@' : cleanDomain.split('.')[0],
        target: newDomain.dnsTarget,
        verificationTxtRecord: {
          host: `_angel-challenge.${cleanDomain}`,
          value: verificationToken,
        },
      },
    });
  } catch (error) {
    console.error('Add Domain Error:', error);
    res.status(500).json({ error: 'Failed to add custom domain' });
  }
});

/**
 * POST /api/stores/:storeId/domains/:domainId/verify
 * Executes real DNS verification lookup (with mock bypass parameter for offline development)
 */
domainRouter.post('/:domainId/verify', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { storeId, domainId } = req.params;
    const { simulateSuccess } = req.body;

    const record = await prisma.customDomain.findFirst({
      where: { id: domainId, storeId },
    });

    if (!record) {
      res.status(404).json({ error: 'Domain record not found' });
      return;
    }

    let isVerified = false;
    let detectedTarget: string | null = null;
    let message = '';

    // If simulating in testing/development
    if (simulateSuccess || process.env.NODE_ENV === 'test' || req.query.mock === 'true') {
      isVerified = true;
      detectedTarget = record.dnsTarget;
      message = 'DNS verification simulated successfully.';
    } else {
      // Real DNS lookup
      try {
        if (record.dnsRecordType === 'CNAME') {
          const cnames = await dns.resolveCname(record.domain);
          detectedTarget = cnames[0];
          isVerified = cnames.some((c) => c.toLowerCase().includes('angelstore'));
        } else {
          const aRecords = await dns.resolve4(record.domain);
          detectedTarget = aRecords[0];
          isVerified = aRecords.includes(record.dnsTarget);
        }
        message = isVerified
          ? 'DNS records verified successfully. Domain is now active.'
          : `DNS record does not match expected target (${record.dnsTarget}). Found: ${detectedTarget || 'none'}`;
      } catch (dnsErr: any) {
        isVerified = false;
        message = `DNS lookup failed: ${dnsErr.message || 'Record not propagated yet'}. Please allow up to 24h for DNS propagation.`;
      }
    }

    if (isVerified) {
      const updated = await prisma.customDomain.update({
        where: { id: domainId },
        data: {
          status: 'ACTIVE',
          sslStatus: 'ACTIVE',
          verifiedAt: new Date(),
        },
      });

      res.json({
        verified: true,
        message,
        domain: updated,
      });
    } else {
      res.json({
        verified: false,
        message,
        expectedTarget: record.dnsTarget,
        detectedTarget,
        domain: record,
      });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal error during domain verification' });
  }
});

/**
 * DELETE /api/stores/:storeId/domains/:domainId
 * Removes custom domain connection
 */
domainRouter.delete('/:domainId', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const { storeId, domainId } = req.params;

    const record = await prisma.customDomain.findFirst({
      where: { id: domainId, storeId },
    });

    if (!record) {
      res.status(404).json({ error: 'Domain not found' });
      return;
    }

    await prisma.customDomain.delete({ where: { id: domainId } });

    res.json({ message: 'Custom domain removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete domain' });
  }
});
