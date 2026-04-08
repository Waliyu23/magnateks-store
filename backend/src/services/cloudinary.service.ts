import { deleteImage, uploadImage, uploadMultipleImages } from '../config/cloudinary';

export interface UploadedAsset {
  url: string;
  publicId: string;
}

export const uploadSingleImage = async (
  file: Express.Multer.File,
  folder: string = 'products'
): Promise<UploadedAsset> => {
  return uploadImage(file, folder);
};

export const uploadImages = async (
  files: Express.Multer.File[],
  folder: string = 'products'
): Promise<UploadedAsset[]> => {
  return uploadMultipleImages(files, folder);
};

export const removeImage = async (publicId: string): Promise<void> => {
  if (!publicId) return;
  await deleteImage(publicId);
};

const extractPublicIdFromUrl = (url: string): string | null => {
  if (!url) return null;

  const parts = url.split('/upload/');
  if (parts.length < 2) return null;

  const pathWithoutVersion = parts[1].replace(/^v\d+\//, '');
  return pathWithoutVersion.replace(/\.[a-zA-Z0-9]+$/, '');
};

export const removeImageByUrl = async (url: string): Promise<void> => {
  const publicId = extractPublicIdFromUrl(url);
  if (!publicId) return;
  await deleteImage(publicId);
};

export const removeManyImages = async (publicIds: string[]): Promise<void> => {
  await Promise.all(publicIds.filter(Boolean).map((id) => deleteImage(id)));
};

export const cloudinaryService = {
  uploadSingleImage,
  uploadImages,
  removeImage,
  removeImageByUrl,
  removeManyImages,
};

export default cloudinaryService;
