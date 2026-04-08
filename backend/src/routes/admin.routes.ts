import express from 'express';
import { getDashboardStats, getSalesChartData } from '../controllers/admin.controller';
import {
  deleteProduct,
  getAllProducts,
  getLowStockProducts,
  getTopSellingProducts,
  permanentlyDeleteProduct,
  bulkUpdateStock,
  updateProductStock,
} from '../controllers/admin-product.controller';
import {
  getAllOrders,
  getOrderById,
  getOrderStats,
  updateOrderStatus,
} from '../controllers/admin-order.controller';
import { getAllCustomers, getCustomerById } from '../controllers/admin-customer.controller';
import { approveReview, getPendingReviews } from '../controllers/review.controller';
import { authenticate } from '../middleware/auth.middleware';
import { isAdmin } from '../middleware/admin.middleware';

const router = express.Router();

router.use(authenticate, isAdmin);

router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/sales-chart', getSalesChartData);

router.get('/products', getAllProducts);
router.get('/products/low-stock', getLowStockProducts);
router.get('/products/top-selling', getTopSellingProducts);
router.put('/products/:id/stock', updateProductStock);
router.put('/products/bulk-stock-update', bulkUpdateStock);
router.delete('/products/:id', deleteProduct);
router.delete('/products/:id/permanent', permanentlyDeleteProduct);

router.get('/orders', getAllOrders);
router.get('/orders/stats', getOrderStats);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id/status', updateOrderStatus);

router.get('/customers', getAllCustomers);
router.get('/customers/:id', getCustomerById);

router.get('/reviews/pending', getPendingReviews);
router.put('/reviews/:reviewId/approve', approveReview);

export default router;
