import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { requireStoreOwner, TenantRequest } from '../middleware/tenantIsolation.js';
import { DEFAULT_THEMES, LayoutBlock } from '@angelstore/shared';

export const themeRouter = Router({ mergeParams: true });

themeRouter.use(requireAuth, requireStoreOwner);

/**
 * GET /api/stores/:storeId/theme
 * Retrieves the theme configuration for the given tenant store
 */
themeRouter.get('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    let themeConfig = await prisma.themeConfig.findUnique({
      where: { storeId },
    });

    if (!themeConfig) {
      // Auto-create default minimal theme if missing
      const defaultTheme = DEFAULT_THEMES.minimal;
      themeConfig = await prisma.themeConfig.create({
        data: {
          storeId,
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
      });
    }

    let parsedBlocks: LayoutBlock[] = [];
    try {
      parsedBlocks = JSON.parse(themeConfig.blocks);
    } catch {
      parsedBlocks = DEFAULT_THEMES.minimal.blocks;
    }

    const existingTypes = new Set(parsedBlocks.map((b) => (b.type || '').toLowerCase()));
    const missingDefaults = DEFAULT_THEMES.minimal.blocks.filter(
      (db) => !existingTypes.has((db.type || '').toLowerCase())
    );
    if (missingDefaults.length > 0) {
      parsedBlocks = [...parsedBlocks, ...missingDefaults].map((b, idx) => ({
        ...b,
        order: b.order !== undefined ? b.order : idx,
      }));
    }

    res.json({
      themeConfig: {
        ...themeConfig,
        blocks: parsedBlocks,
      },
      availablePresets: Object.keys(DEFAULT_THEMES),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve theme configuration' });
  }
});

/**
 * PUT /api/stores/:storeId/theme
 * Updates customized theme colors, typography, header layout, and homepage layout blocks
 */
themeRouter.put('/', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const {
      themeId,
      primaryColor,
      accentColor,
      backgroundColor,
      textColor,
      fontFamily,
      headerLayout,
      bannerTitle,
      bannerSubtitle,
      bannerImageUrl,
      blocks,
    } = req.body;

    const blocksString = Array.isArray(blocks) ? JSON.stringify(blocks) : undefined;

    const updated = await prisma.themeConfig.upsert({
      where: { storeId },
      update: {
        themeId: themeId !== undefined ? themeId : undefined,
        primaryColor: primaryColor !== undefined ? primaryColor : undefined,
        accentColor: accentColor !== undefined ? accentColor : undefined,
        backgroundColor: backgroundColor !== undefined ? backgroundColor : undefined,
        textColor: textColor !== undefined ? textColor : undefined,
        fontFamily: fontFamily !== undefined ? fontFamily : undefined,
        headerLayout: headerLayout !== undefined ? headerLayout : undefined,
        bannerTitle: bannerTitle !== undefined ? bannerTitle : undefined,
        bannerSubtitle: bannerSubtitle !== undefined ? bannerSubtitle : undefined,
        bannerImageUrl: bannerImageUrl !== undefined ? bannerImageUrl : undefined,
        blocks: blocksString !== undefined ? blocksString : undefined,
      },
      create: {
        storeId,
        themeId: themeId || 'minimal',
        primaryColor: primaryColor || '#18181B',
        accentColor: accentColor || '#71717A',
        backgroundColor: backgroundColor || '#FFFFFF',
        textColor: textColor || '#09090B',
        fontFamily: fontFamily || 'Inter',
        headerLayout: headerLayout || 'minimal',
        bannerTitle: bannerTitle || null,
        bannerSubtitle: bannerSubtitle || null,
        bannerImageUrl: bannerImageUrl || null,
        blocks: blocksString || JSON.stringify(DEFAULT_THEMES.minimal.blocks),
      },
    });

    res.json({
      message: 'Theme configuration updated successfully',
      themeConfig: {
        ...updated,
        blocks: JSON.parse(updated.blocks),
      },
    });
  } catch (error) {
    console.error('Update Theme Error:', error);
    res.status(500).json({ error: 'Failed to update theme configuration' });
  }
});

/**
 * POST /api/stores/:storeId/theme/preset
 * Resets or applies a whole preset theme (e.g. 'minimal', 'bold', 'classic')
 */
themeRouter.post('/preset', async (req: TenantRequest, res: Response): Promise<void> => {
  try {
    const storeId = req.params.storeId;
    const { presetName } = req.body;

    const preset = DEFAULT_THEMES[presetName];
    if (!preset) {
      res.status(400).json({
        error: `Invalid theme preset "${presetName}". Available presets: ${Object.keys(DEFAULT_THEMES).join(', ')}`,
      });
      return;
    }

    const updated = await prisma.themeConfig.upsert({
      where: { storeId },
      update: {
        themeId: preset.themeId,
        primaryColor: preset.colors.primary,
        accentColor: preset.colors.accent,
        backgroundColor: preset.colors.background,
        textColor: preset.colors.text,
        fontFamily: preset.typography.fontHeading,
        headerLayout: preset.headerLayout,
        bannerTitle: preset.bannerTitle,
        bannerSubtitle: preset.bannerSubtitle,
        blocks: JSON.stringify(preset.blocks),
      },
      create: {
        storeId,
        themeId: preset.themeId,
        primaryColor: preset.colors.primary,
        accentColor: preset.colors.accent,
        backgroundColor: preset.colors.background,
        textColor: preset.colors.text,
        fontFamily: preset.typography.fontHeading,
        headerLayout: preset.headerLayout,
        bannerTitle: preset.bannerTitle,
        bannerSubtitle: preset.bannerSubtitle,
        blocks: JSON.stringify(preset.blocks),
      },
    });

    res.json({
      message: `Theme preset "${presetName}" applied successfully`,
      themeConfig: {
        ...updated,
        blocks: JSON.parse(updated.blocks),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to apply theme preset' });
  }
});
