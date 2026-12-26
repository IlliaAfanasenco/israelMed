import 'server-only';
import sharp from 'sharp';
import type { StoredPhoto } from './clinic-photo-storage';

/** Protects from a small file that unpacks into an enormous picture. */
const MAXIMUM_PIXELS = 50_000_000;

/** The first bytes tell the real format. The name and the type sent by the browser can be anything. */
function isSupportedPhoto(file: Buffer): boolean {
  const isJpeg = file.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  const isPng = file.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = file.toString('latin1', 0, 4) === 'RIFF' && file.toString('latin1', 8, 12) === 'WEBP';
  return isJpeg || isPng || isWebp;
}

/**
 * Draws the picture again as WebP. The new file has no metadata (place, camera, date) and nothing hidden
 * after the picture. Returns null when the file is not a real JPEG, PNG or WebP picture.
 */
export async function preparePhoto(file: Buffer): Promise<StoredPhoto | null> {
  if (!isSupportedPhoto(file)) return null;
  try {
    const content = await sharp(file, { limitInputPixels: MAXIMUM_PIXELS })
      // Turns the picture as the camera meant, because that note is deleted together with the metadata
      .rotate()
      .resize({ width: 1600, height: 1200, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    return { content, contentType: 'image/webp' };
  } catch {
    return null;
  }
}
