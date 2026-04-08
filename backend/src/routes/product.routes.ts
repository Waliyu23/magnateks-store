import { Router } from 'express';
import { body } from 'express-validator';
import {
  createProduct,
  deleteProduct,
  deleteProductImage,
  getFeaturedProducts,
  getProductById,
  getProductBySlug,
  getProducts,
  getRelatedProducts,
  getSearchSuggestions,
  searchProducts,
  updateProduct,
  updateStock,
} from '../controllers/product.controller';
import { authorize, protect } from '../middleware/auth.middleware';
import { uploadProductImages } from '../middleware/upload.middleware';
import { runValidation } from '../middleware/validation.middleware';

const router = Router();

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('description').trim().notEmpty().withMessage('Product description is required'),
  body('category').notEmpty().withMessage('Category is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('compareAtPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Compare at price must be a positive number'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('brand').optional().trim(),
  body('tags')
    .optional()
    .customSanitizer((value) => {
      if (Array.isArray(value)) return value;
      if (typeof value !== 'string') return value;

      const trimmed = value.trim();
      if (!trimmed) return [];

      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // Fall through to comma-separated parsing.
      }

      return trimmed
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean);
    })
    .isArray()
    .withMessage('Tags must be an array'),
  body('isFeatured').optional().isBoolean().withMessage('isFeatured must be a boolean'),
];

const stockValidation = [
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
];

router.get('/', getProducts);
router.get('/search', searchProducts);
router.get('/search/suggestions', getSearchSuggestions);
router.get('/featured', getFeaturedProducts);
router.get('/:slug', getProductBySlug);
router.get('/:id/related', getRelatedProducts);

router.post(
  '/',
  protect,
  authorize('admin'),
  uploadProductImages,
  runValidation(productValidation),
  createProduct
);

router.get('/id/:id', protect, authorize('admin'), getProductById);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  uploadProductImages,
  runValidation(productValidation),
  updateProduct
);

router.delete('/:id', protect, authorize('admin'), deleteProduct);

router.delete('/:id/images/:publicId', protect, authorize('admin'), deleteProductImage);

router.patch('/:id/stock', protect, authorize('admin'), runValidation(stockValidation), updateStock);

export default router;
