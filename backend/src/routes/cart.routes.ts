import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cart.controller';
import { protect } from '../middleware/auth.middleware';
import { runValidation } from '../middleware/validation.middleware';

const router = Router();

const addToCartValidation = [
  body('productId').isMongoId().withMessage('Valid productId is required'),
  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer'),
  body('variant').optional().isObject().withMessage('variant must be an object'),
  body('variant.sku').optional().isString().withMessage('variant.sku must be a string'),
  body('variant.size').optional().isString(),
  body('variant.color').optional().isString(),
];

const updateCartValidation = [
  param('productId').isMongoId().withMessage('Valid product id is required'),
  body('quantity').isInt({ min: 0 }).withMessage('quantity must be 0 or a positive integer'),
  body('variantSku').optional().isString().withMessage('variantSku must be a string'),
];

const removeCartValidation = [
  param('productId').isMongoId().withMessage('Valid product id is required'),
  query('variantSku').optional().isString().withMessage('variantSku must be a string'),
];

router.use(protect);

router.get('/', getCart);
router.post('/items', runValidation(addToCartValidation), addToCart);
router.put('/items/:productId', runValidation(updateCartValidation), updateCartItem);
router.delete('/items/:productId', runValidation(removeCartValidation), removeCartItem);
router.delete('/clear', clearCart);

export default router;
