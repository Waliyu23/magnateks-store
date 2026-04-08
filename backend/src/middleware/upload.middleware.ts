import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { Request } from 'express';

const uploadsDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const ALLOWED_IMAGE_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'gif',
  'webp',
  'avif',
  'bmp',
  'tif',
  'tiff',
  'jfif',
  'heic',
  'heif',
]);

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const extension = path.extname(file.originalname).replace('.', '').toLowerCase();
  const mimeType = (file.mimetype || '').toLowerCase();

  const hasAllowedExtension = ALLOWED_IMAGE_EXTENSIONS.has(extension);
  const isImageMime = mimeType.startsWith('image/');
  const isGenericMime = mimeType === '' || mimeType === 'application/octet-stream';

  if (hasAllowedExtension && (isImageMime || isGenericMime)) {
    cb(null, true);
  } else {
    const error = new Error(
      'Only image files are allowed (jpg, jpeg, png, gif, webp, avif, bmp, tiff, jfif, heic, heif)'
    ) as Error & { statusCode?: number };
    error.statusCode = 400;
    cb(error);
  }
};

export const uploadSingle = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter,
}).single('image');

export const uploadMultiple = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10,
  },
  fileFilter,
}).array('images', 10);

export const uploadProductImages = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 8,
  },
  fileFilter,
}).array('images', 8);

// Backward-compatible alias for older imports.
export const uploadMiddleware = uploadSingle;
