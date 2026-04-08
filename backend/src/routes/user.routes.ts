import { Router } from 'express';
import { param } from 'express-validator';
import {
  addToWishlist,
  clearWishlist,
  getProfile,
  getUserStats,
  getWishlist,
  removeFromWishlist,
} from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';
import { runValidation } from '../middleware/validation.middleware';

const router = Router();

router.use(protect);

router.get('/me', getProfile);
router.get('/stats', getUserStats);

router.get('/wishlist', getWishlist);
router.post(
  '/wishlist/:productId',
  runValidation([param('productId').isMongoId().withMessage('Invalid product id')]),
  addToWishlist
);
router.delete(
  '/wishlist/:productId',
  runValidation([param('productId').isMongoId().withMessage('Invalid product id')]),
  removeFromWishlist
);
router.delete('/wishlist', clearWishlist);

export default router;
