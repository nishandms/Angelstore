import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../prisma.js';
import { signJwtToken, requireAuth, AuthenticatedRequest } from '../middleware/auth.js';
import { DEFAULT_THEMES } from '@angelstore/shared';

export const authRouter = Router();

/**
 * POST /api/auth/register
 * Registers user and automatically provisions their first e-commerce store with default theme
 */
authRouter.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, name, storeName, storeSlug } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(409).json({ error: 'A user with this email address already exists' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const assignedStoreName = storeName || `${name ? name.split(' ')[0] : 'My'} Store`;
    
    // Auto-generate clean slug from store name if not provided
    const baseSlug = (storeSlug || assignedStoreName)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'store';

    // Verify slug uniqueness or append random suffix
    let finalSlug = baseSlug;
    const existingSlug = await prisma.store.findUnique({ where: { slug: finalSlug } });
    if (existingSlug) {
      finalSlug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const defaultTheme = DEFAULT_THEMES.minimal;

    // Transaction to create user, store, and default theme atomically
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          name: name || null,
        },
      });

      const store = await tx.store.create({
        data: {
          ownerId: user.id,
          name: assignedStoreName,
          slug: finalSlug,
          currency: 'INR',
          themeConfig: {
            create: {
              themeId: 'minimal',
              primaryColor: defaultTheme.colors.primary,
              accentColor: defaultTheme.colors.accent,
              backgroundColor: defaultTheme.colors.background,
              textColor: defaultTheme.colors.text,
              fontFamily: defaultTheme.typography.fontHeading,
              headerLayout: defaultTheme.headerLayout,
              bannerTitle: defaultTheme.bannerTitle,
              bannerSubtitle: defaultTheme.bannerSubtitle,
              blocks: JSON.stringify(defaultTheme.blocks),
            },
          },
        },
        include: { themeConfig: true },
      });

      return { user, store };
    });

    const token = signJwtToken({
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
    });

    res.status(201).json({
      message: 'Account registered and store provisioned successfully',
      token,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
      },
      store: result.store,
    });
  } catch (error: any) {
    console.error('Registration Error:', error);
    res.status(500).json({ error: 'Internal server error during registration' });
  }
});

/**
 * POST /api/auth/login
 * Authenticates user and returns JWT + list of managed stores
 */
authRouter.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        stores: {
          include: { themeConfig: true, domains: true },
        },
      },
    });

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const token = signJwtToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    res.json({
      message: 'Authentication successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      stores: user.stores,
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ error: 'Internal server error during login' });
  }
});

/**
 * GET /api/auth/me
 * Retrieves current authenticated user profile and stores
 */
authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        stores: {
          include: {
            themeConfig: true,
            domains: true,
            _count: {
              select: { products: true, orders: true },
            },
          },
        },
      },
    });

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});
