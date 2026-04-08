import { Router } from 'express';
import { body } from 'express-validator';
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
  getCategoryBySlug,
  getCategoryStats,
  getProductsByCategory,
  updateCategory,
} from '../controllers/category.controller';
import { authorize, protect } from '../middleware/auth.middleware';
import { uploadSingle } from '../middleware/upload.middleware';
import { runValidation } from '../middleware/validation.middleware';

const router = Router();

const categoryValidation = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('description').optional().trim(),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);
router.get('/id/:id', getCategoryById);
router.get('/:slug/products', getProductsByCategory);

router.post(
  '/',
  protect,
  authorize('admin'),
  uploadSingle,
  runValidation(categoryValidation),
  createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  uploadSingle,
  runValidation(categoryValidation),
  updateCategory
);

router.delete('/:id', protect, authorize('admin'), deleteCategory);

router.get('/:id/stats', protect, authorize('admin'), getCategoryStats);

export default router;
