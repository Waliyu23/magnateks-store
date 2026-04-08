import { Router } from 'express';
import { body } from 'express-validator';
import {
  approveReview,
  createReview,
  deleteReview,
  getPendingReviews,
  getProductReviews,
  getUserReviews,
  markReviewHelpful,
  updateReview,
} from '../controllers/review.controller';
import { authorize, protect } from '../middleware/auth.middleware';
import { runValidation } from '../middleware/validation.middleware';

const router = Router();

const createReviewValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('title').optional().isString().isLength({ min: 3 }).withMessage('Title is too short'),
  body('comment')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Comment must be at least 10 characters'),
];

const updateReviewValidation = [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('title').optional().isString().isLength({ min: 3 }).withMessage('Title is too short'),
  body('comment')
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage('Comment must be at least 10 characters'),
];

router.get('/products/:productId', getProductReviews);
router.get('/my-reviews', protect, getUserReviews);

router.post('/products/:productId', protect, runValidation(createReviewValidation), createReview);
router.put('/:reviewId', protect, runValidation(updateReviewValidation), updateReview);
router.delete('/:reviewId', protect, deleteReview);
router.put('/:reviewId/helpful', protect, markReviewHelpful);

router.get('/admin/pending', protect, authorize('admin'), getPendingReviews);
router.put('/admin/:reviewId/approve', protect, authorize('admin'), approveReview);

export default router;
