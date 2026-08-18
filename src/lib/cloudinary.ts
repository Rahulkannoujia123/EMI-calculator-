import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'demo',
  api_key: process.env.CLOUDINARY_API_KEY || '1234567890',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'secret',
  secure: true,
});

export interface UploadResult {
  url: string;
  publicId: string;
  thumbnailUrl?: string;
  type: 'photo' | 'video';
  format?: string;
  bytes?: number;
}

export async function uploadToCloudinary(
  fileBuffer: Buffer,
  fileName: string,
  resourceType: 'image' | 'video' | 'auto' = 'auto',
  folder = 'shreenath_bhakti'
): Promise<UploadResult> {
  // If Cloudinary environment variables are configured, upload to Cloudinary
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_CLOUD_NAME !== 'demo' &&
    process.env.CLOUDINARY_API_KEY
  ) {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
        },
        (error, result) => {
          if (error || !result) {
            return reject(error || new Error('Cloudinary upload failed'));
          }

          const isVideo = result.resource_type === 'video';
          let thumbnailUrl = result.secure_url;

          if (isVideo) {
            thumbnailUrl = cloudinary.url(result.public_id, {
              resource_type: 'video',
              format: 'jpg',
              transformation: [{ width: 500, height: 300, crop: 'fill' }],
            });
          }

          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            thumbnailUrl: thumbnailUrl,
            type: isVideo ? 'video' : 'photo',
            format: result.format,
            bytes: result.bytes,
          });
        }
      );

      uploadStream.end(fileBuffer);
    });
  }

  // Fallback for development/testing without live Cloudinary keys:
  // Convert buffer to base64 data URI so media can be immediately served and saved in MongoDB
  const isVideo = fileName.match(/\.(mp4|webm|mov|avi|mkv)$/i);
  const mimeType = isVideo ? 'video/mp4' : 'image/jpeg';
  const base64Data = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;

  return {
    url: base64Data,
    publicId: `dev_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    thumbnailUrl: isVideo
      ? 'https://images.unsplash.com/photo-1545232979-fbf59632118a?auto=format&fit=crop&w=600&q=80'
      : base64Data,
    type: isVideo ? 'video' : 'photo',
    bytes: fileBuffer.length,
  };
}

export async function deleteFromCloudinary(publicId: string, resourceType: 'image' | 'video' = 'image') {
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_CLOUD_NAME !== 'demo' &&
    publicId &&
    !publicId.startsWith('dev_')
  ) {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (error) {
      console.error('Failed to delete from Cloudinary:', error);
    }
  }
}
