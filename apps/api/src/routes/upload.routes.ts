import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';

export const uploadRouter = Router();

// Ensure upload directories exist
const apiUploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(apiUploadsDir)) {
  fs.mkdirSync(apiUploadsDir, { recursive: true });
}

const webUploadsDir = path.resolve(process.cwd(), '..', 'web', 'public', 'uploads');
try {
  if (!fs.existsSync(webUploadsDir)) {
    fs.mkdirSync(webUploadsDir, { recursive: true });
  }
} catch {
  // Ignored if web directory not present
}

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  svg: 'image/svg+xml',
};

async function uploadToSupabaseStorage(
  buffer: Buffer,
  fileName: string,
  contentType: string
): Promise<string> {
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'store-assets';

  if (!supabaseUrl || !serviceKey) {
    throw new Error('Supabase Storage credentials are not configured');
  }

  const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${fileName}`;
  const response = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      'Content-Type': contentType,
      'x-upsert': 'true',
    },
    body: new Uint8Array(buffer),
  });

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Supabase Storage upload failed (${response.status}): ${details}`);
  }

  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${fileName}`;
}

/**
 * POST /api/upload
 * Handles base64 image data or file payload and saves to Supabase Storage (when configured) or local uploads folder
 */
uploadRouter.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { image, filename } = req.body;

    if (!image || typeof image !== 'string') {
      res.status(400).json({ error: 'Image data (base64 string or URL) is required' });
      return;
    }

    // If already an absolute http/https URL, return directly
    if (image.startsWith('http://') || image.startsWith('https://')) {
      res.json({ success: true, url: image });
      return;
    }

    // Parse base64 data
    let base64Data = image;
    let extension = 'jpg';

    const dataUriMatch = image.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (dataUriMatch) {
      const rawExt = dataUriMatch[1].toLowerCase().split('+')[0];
      extension = rawExt === 'jpeg' ? 'jpg' : rawExt;
      base64Data = dataUriMatch[2];
    }

    const timestamp = Date.now();
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const cleanPrefix = filename ? filename.replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 20) : 'hero';
    const safeName = `${cleanPrefix}_${timestamp}_${randomSuffix}.${extension}`;

    const buffer = Buffer.from(base64Data, 'base64');

    if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const contentType = MIME_BY_EXTENSION[extension] || 'application/octet-stream';
      const publicUrl = await uploadToSupabaseStorage(buffer, safeName, contentType);
      res.json({
        success: true,
        url: publicUrl,
        filename: safeName,
        storage: 'supabase',
      });
      return;
    }

    // Fallback to local disk storage for local development
    const apiFilePath = path.join(apiUploadsDir, safeName);
    fs.writeFileSync(apiFilePath, buffer);

    // Write to web public uploads folder if exists
    try {
      if (fs.existsSync(path.dirname(webUploadsDir))) {
        if (!fs.existsSync(webUploadsDir)) {
          fs.mkdirSync(webUploadsDir, { recursive: true });
        }
        fs.writeFileSync(path.join(webUploadsDir, safeName), buffer);
      }
    } catch {
      // non-fatal
    }

    const host = req.get('host') || 'localhost:4000';
    const protocol = req.protocol || 'http';
    const publicUrl = `${protocol}://${host}/uploads/${safeName}`;

    res.json({
      success: true,
      url: publicUrl,
      filename: safeName,
      storage: 'local',
    });
  } catch (error: any) {
    console.error('Image Upload Error:', error);
    res.status(500).json({ error: error.message || 'Failed to upload image' });
  }
});

