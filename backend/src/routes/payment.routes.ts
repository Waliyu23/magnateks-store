import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getMyPayments,
  getPaymentByReference,
  getPaymentConfig,
  initializePayment,
  verifyPayment,
} from '../controllers/payment.controller';
import { protect } from '../middleware/auth.middleware';
import { runValidation } from '../middleware/validation.middleware';

const router = Router();

router.get('/config', getPaymentConfig);

router.use(protect);

router.get('/', getMyPayments);
router.get(
  '/:reference',
  runValidation([param('reference').notEmpty().withMessage('reference is required')]),
  getPaymentByReference
);
router.post(
  '/initialize',
  runValidation([body('orderId').isMongoId().withMessage('Valid orderId is required')]),
  initializePayment
);
router.post(
  '/verify',
  runValidation([body('reference').notEmpty().withMessage('reference is required')]),
  verifyPayment
);

export default router;
