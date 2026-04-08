import express from 'express';
import {
  cancelOrder,
  createOrder,
  getOrderById,
  getUserOrders,
  verifyPayment,
} from '../controllers/order.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.use(protect);

router.post('/', createOrder);
router.get('/', getUserOrders);
router.get('/:id', getOrderById);
router.post('/:orderId/verify-payment', verifyPayment);
router.put('/:id/cancel', cancelOrder);

export default router;
