import { v2 as cloudinary } from 'cloudinary';
import { createPublicServiceClient } from '@/lib/supabase/server';
import { extractCloudinaryPublicId } from './url';
export { getOptimizedImageUrl, extractCloudinaryPublicId } from './url';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

/**
 * Server-only helper to generate signed upload parameters for Cloudinary
 */
export function generateCloudinarySignature(folder: string = 'mantra_acupuncture') {
  const timestamp = Math.round(new Date().getTime() / 1000);
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!apiSecret || !apiKey || !cloudName) {
    throw new Error('Cloudinary credentials missing on server');
  }

  const paramsToSign = {
    timestamp,
    folder,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    timestamp,
    signature,
    apiKey,
    cloudName,
    folder,
  };
}

/**
 * Server-only helper to delete an image asset from Cloudinary by public ID or Cloudinary URL
 */
export async function deleteCloudinaryImage(publicIdOrUrl: string | null | undefined): Promise<boolean> {
  try {
    if (!publicIdOrUrl) return false;
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return false;
    }

    const publicId = publicIdOrUrl.includes('res.cloudinary.com')
      ? extractCloudinaryPublicId(publicIdOrUrl)
      : publicIdOrUrl.trim();

    if (!publicId) return false;

    const result = await cloudinary.uploader.destroy(publicId, {
      invalidate: true,
      resource_type: 'image',
    });

    if (result?.result !== 'ok' && result?.result !== 'not found') {
      console.warn('Cloudinary destroy returned unexpected result:', publicId, result);
    }

    return result?.result === 'ok' || result?.result === 'not found';
  } catch (err) {
    console.error('Failed to delete image from Cloudinary:', err);
    return false;
  }
}

/**
 * Checks whether a Cloudinary public ID is still referenced by any table in Supabase.
 * Fails closed (returns true) if the lookup errors so active assets are never accidentally deleted.
 */
export async function isCloudinaryPublicIdReferenced(publicId: string): Promise<boolean> {
  try {
    const supabase = createPublicServiceClient();
    const pattern = `%${publicId}%`;
    const checks = await Promise.all([
      supabase.from('gallery_items').select('id', { count: 'exact', head: true }).eq('image_public_id', publicId),
      supabase.from('gallery_items').select('id', { count: 'exact', head: true }).ilike('image_url', pattern),
      supabase.from('services').select('id', { count: 'exact', head: true }).ilike('image_url', pattern),
      supabase.from('conditions').select('id', { count: 'exact', head: true }).ilike('image_url', pattern),
      supabase.from('practitioners').select('id', { count: 'exact', head: true }).ilike('profile_image_url', pattern),
    ]);

    for (const res of checks) {
      if (res.error) {
        console.warn('Reference check error, skipping Cloudinary delete:', res.error.message);
        return true;
      }
      if ((res.count ?? 0) > 0) return true;
    }

    const { data: heroRows, error: heroError } = await supabase.from('hero_sections').select('*');
    if (heroError) {
      console.warn('Hero reference check error, skipping Cloudinary delete:', heroError.message);
      return true;
    }
    if (heroRows?.some((row) => Object.values(row).some((v) => typeof v === 'string' && v.includes(publicId)))) {
      return true;
    }

    return false;
  } catch (err) {
    console.warn('Reference check exception, skipping Cloudinary delete:', err);
    return true;
  }
}

/**
 * Safely deletes a replaced or removed Cloudinary asset if it is no longer referenced in Supabase.
 * Never throws so database mutations are never rolled back or crashed by transient CDN errors.
 */
export async function cleanupUnusedCloudinaryAsset(
  oldPublicIdOrUrl: string | null | undefined,
  newUrl?: string | null
): Promise<boolean> {
  try {
    if (!oldPublicIdOrUrl) return false;
    const oldPublicId = oldPublicIdOrUrl.includes('res.cloudinary.com')
      ? extractCloudinaryPublicId(oldPublicIdOrUrl)
      : oldPublicIdOrUrl.trim();
    if (!oldPublicId) return false;

    const newPublicId = newUrl?.includes('res.cloudinary.com')
      ? extractCloudinaryPublicId(newUrl)
      : null;
    if (newPublicId && newPublicId === oldPublicId) return false;

    const stillUsed = await isCloudinaryPublicIdReferenced(oldPublicId);
    if (stillUsed) return false;

    return await deleteCloudinaryImage(oldPublicId);
  } catch (err) {
    console.error('Cloudinary cleanup failed safely:', err);
    return false;
  }
}
