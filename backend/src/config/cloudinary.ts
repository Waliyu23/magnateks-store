import fs from 'fs/promises';
import path from 'path';
import { v2 as cloudinary } from 'cloudinary';
import { logger } from '../utils/logger';

const getCloudinaryConfig = () => ({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const configureCloudinary = () => {
  const config = getCloudinaryConfig();
  cloudinary.config(config);
  return config;
};

const localUploadsDir = path.join(__dirname, '../../uploads');

const toLocalAsset = async (
  file: Express.Multer.File
): Promise<{ url: string; publicId: string }> => {
  const fileName = path.basename(file.path);
  const backendUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;

  await fs.mkdir(localUploadsDir, { recursive: true });

  return {
    url: `${backendUrl}/uploads/${encodeURIComponent(fileName)}`,
    publicId: `local:${fileName}`,
  };
};

const isLocalPublicId = (publicId: string): boolean => publicId.startsWith('local:');

export const uploadImage = async (
  file: Express.Multer.File,
  folder: string = 'products'
): Promise<{ url: string; publicId: string }> => {
  const cloudinaryConfig = configureCloudinary();
  const isCloudinaryConfigured = Boolean(
    cloudinaryConfig.cloud_name && cloudinaryConfig.api_key && cloudinaryConfig.api_secret
  );

  if (!isCloudinaryConfigured) {
    if (process.env.NODE_ENV !== 'production') {
      logger.warn('Cloudinary credentials missing. Falling back to local uploads in development.');
      return toLocalAsset(file);
    }

    throw new Error('Cloudinary is not configured');
  }

  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: `magnateks/${folder}`,
      resource_type: 'auto',
      transformation: [
        { width: 1000, height: 1000, crop: 'limit' },
        { quality: 'auto:good' },
        { fetch_format: 'auto' },
      ],
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    logger.error('Cloudinary upload error:', error);

    if (process.env.NODE_ENV !== 'production') {
      logger.warn('Cloudinary upload failed. Falling back to local uploads in development.');
      return toLocalAsset(file);
    }

    throw new Error('Failed to upload image');
  }
};

export const deleteImage = async (publicId: string): Promise<void> => {
  configureCloudinary();

  if (isLocalPublicId(publicId)) {
    const fileName = publicId.replace(/^local:/, '');
    const filePath = path.join(localUploadsDir, fileName);

    try {
      await fs.unlink(filePath);
      logger.info(`Local image deleted: ${publicId}`);
    } catch (error: any) {
      if (error?.code !== 'ENOENT') {
        logger.error('Local image delete error:', error);
        throw new Error('Failed to delete image');
      }
    }
    return;
  }

  try {
    await cloudinary.uploader.destroy(publicId);
    logger.info(`Image deleted: ${publicId}`);
  } catch (error) {
    logger.error('Cloudinary delete error:', error);
    throw new Error('Failed to delete image');
  }
};

export const uploadMultipleImages = async (
  files: Express.Multer.File[],
  folder: string = 'products'
): Promise<Array<{ url: string; publicId: string }>> => {
  try {
    const uploadPromises = files.map((file) => uploadImage(file, folder));
    return await Promise.all(uploadPromises);
  } catch (error) {
    logger.error('Multiple image upload error:', error);
    throw new Error('Failed to upload images');
  }
};

export default cloudinary;
