import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminUser } from '@/lib/supabase/admin-auth';
import {
  cloudinary,
  cleanupUnusedCloudinaryAsset,
  extractCloudinaryPublicId,
} from '@/lib/cloudinary/client';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // Cloudinary Free tier image max size (10 MB)

export async function POST(req: NextRequest) {
  try {
    const { isAdmin } = await verifyAdminUser();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided in request.' }, { status: 400 });
    }

    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'Only image files are allowed.' }, { status: 400 });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: 'Image is too large (max 10 MB after compression). Please choose a smaller image.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const isSvg =
      file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');

    // 1. Try uploading to Cloudinary via server SDK (converted & compressed to WebP)
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (cloudName && apiKey && apiSecret) {
      try {
        const uploadOptions: Record<string, unknown> = {
          folder: 'mantra_acupuncture_clinic',
          resource_type: 'image',
          timeout: 60000,
        };

        if (!isSvg) {
          uploadOptions.format = 'webp';
          uploadOptions.transformation = [
            { width: 1920, height: 1920, crop: 'limit', quality: 'auto:good' },
          ];
        }

        const uploadResult = await new Promise<{
          secure_url: string;
          public_id: string;
          format?: string;
          bytes?: number;
        }>((resolve, reject) => {
          let settled = false;
          const finish = (err: unknown, res?: { secure_url: string; public_id: string; format?: string; bytes?: number }) => {
            if (settled) return;
            settled = true;
            if (err || !res) {
              reject(err || new Error('Cloudinary upload stream returned empty'));
            } else {
              resolve(res);
            }
          };

          const uploadStream = cloudinary.uploader.upload_stream(
            uploadOptions,
            (error, result) => {
              finish(
                error,
                result
                  ? {
                      secure_url: result.secure_url,
                      public_id: result.public_id,
                      format: result.format,
                      bytes: result.bytes,
                    }
                  : undefined
              );
            }
          );

          uploadStream.on('error', (streamErr) => finish(streamErr));
          uploadStream.end(buffer);
        });

        return NextResponse.json({
          success: true,
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
          format: uploadResult.format,
          bytes: uploadResult.bytes,
          provider: 'cloudinary',
        });
      } catch (cloudinaryErr) {
        console.warn('Cloudinary upload failed, attempting local storage fallback:', cloudinaryErr);
      }
    }

    // 2. Reliable Fallback: Save directly to public/uploads directory (for local/non-serverless setups)
    try {
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
      await mkdir(uploadsDir, { recursive: true });

      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_').toLowerCase();
      const uniqueFileName = `${Date.now()}_${safeName}`;
      const filePath = path.join(uploadsDir, uniqueFileName);

      await writeFile(filePath, buffer);

      const localUrl = `/uploads/${uniqueFileName}`;

      return NextResponse.json({
        success: true,
        url: localUrl,
        provider: 'local',
      });
    } catch (fsErr) {
      console.error('Local fallback storage failed:', fsErr);
      return NextResponse.json(
        { error: 'Image upload failed on Cloudinary and local storage is unavailable.' },
        { status: 502 }
      );
    }
  } catch (error: unknown) {
    console.error('Upload handler error:', error);
    const message = error instanceof Error ? error.message : 'Internal upload error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { isAdmin } = await verifyAdminUser();
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin access required.' }, { status: 401 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      publicId?: string;
      url?: string;
    };
    const rawTarget = body.publicId || body.url;

    if (!rawTarget) {
      return NextResponse.json({ error: 'No publicId or url provided.' }, { status: 400 });
    }

    const resolvedPublicId = rawTarget.includes('res.cloudinary.com')
      ? extractCloudinaryPublicId(rawTarget)
      : rawTarget.trim();

    if (!resolvedPublicId || !resolvedPublicId.startsWith('mantra_acupuncture_clinic/')) {
      return NextResponse.json({ error: 'Invalid Cloudinary asset identifier.' }, { status: 400 });
    }

    const deleted = await cleanupUnusedCloudinaryAsset(resolvedPublicId, null);
    return NextResponse.json({ success: deleted });
  } catch (error: unknown) {
    console.error('Upload delete handler error:', error);
    const message = error instanceof Error ? error.message : 'Internal delete error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
