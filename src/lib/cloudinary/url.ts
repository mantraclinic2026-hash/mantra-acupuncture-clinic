/**
 * Pure string transformation for Cloudinary URLs (Browser Safe - No Node.js 'fs' or SDK dependency)
 */
export function getOptimizedImageUrl(
  url: string | null | undefined,
  options?: { width?: number; height?: number; crop?: string }
): string | null {
  if (!url) return null;

  // Check if it is a Cloudinary URL
  if (url.includes('res.cloudinary.com')) {
    const parts = url.split('/upload/');
    if (parts.length === 2) {
      const transformParams: string[] = ['f_auto', 'q_auto'];
      if (options?.crop) transformParams.push(`c_${options.crop}`);
      if (options?.width) transformParams.push(`w_${options.width}`);
      if (options?.height) transformParams.push(`h_${options.height}`);

      return `${parts[0]}/upload/${transformParams.join(',')}/${parts[1]}`;
    }
  }

  return url;
}

/**
 * Extracts the Cloudinary public_id from a res.cloudinary.com upload URL.
 * Returns null for non-Cloudinary URLs or relative paths.
 */
export function extractCloudinaryPublicId(url: string | null | undefined): string | null {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return null;
  }

  try {
    const cleanUrl = url.split('?')[0].split('#')[0];
    const uploadIdx = cleanUrl.indexOf('/upload/');
    const afterUpload = cleanUrl.slice(uploadIdx + '/upload/'.length);
    if (!afterUpload) return null;

    const segments = afterUpload.split('/').filter(Boolean);
    if (segments.length === 0) return null;

    let startIndex = 0;
    const versionIdx = segments.findIndex((seg) => /^v\d+$/.test(seg));
    if (versionIdx !== -1) {
      startIndex = versionIdx + 1;
    } else {
      while (
        startIndex < segments.length - 1 &&
        (segments[startIndex].includes(',') || /^[a-z]{1,3}_[^/]+$/.test(segments[startIndex]))
      ) {
        startIndex++;
      }
    }

    const publicIdWithExt = segments.slice(startIndex).join('/');
    if (!publicIdWithExt) return null;

    const decoded = decodeURIComponent(publicIdWithExt);
    return decoded.replace(/\.[^/.]+$/, '');
  } catch {
    return null;
  }
}

export const getCloudinaryUrl = getOptimizedImageUrl;

