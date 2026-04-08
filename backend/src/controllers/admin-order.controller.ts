import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import Order, { OrderStatus } from '../models/Order';
import {
  sendEmail,
  sendOrderDeliveredEmail,
  sendOrderShippedEmail,
} from '../services/email.service';

export const getAllOrders = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.max(1, parseInt(String(req.query.limit || '20'), 10) || 20);
  const skip = (page - 1) * limit;

  const status = String(req.query.status || '');
  const paymentStatus = String(req.query.paymentStatus || '');
  const paymentMethod = String(req.query.paymentMethod || '');
  const sort = String(req.query.sort || '-createdAt');
  const startDate = String(req.query.startDate || '');
  const endDate = String(req.query.endDate || '');

  const query: {
    orderStatus?: string;
    paymentStatus?: string;
    paymentMethod?: string;
    createdAt?: { $gte?: Date; $lte?: Date };
  } = {};

  if (status) query.orderStatus = status;
  if (paymentStatus) query.paymentStatus = paymentStatus;
  if (paymentMethod) query.paymentMethod = paymentMethod;

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) query.createdAt.$gte = new Date(startDate);
    if (endDate) query.createdAt.$lte = new Date(endDate);
  }

  const orders = await Order.find(query)
    .populate('user', 'firstName lastName email phone')
    .populate('items.product', 'name images slug')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  const total = await Order.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      orders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

export const getOrderById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  const order = await Order.findById(id)
    .populate('user', 'firstName lastName email phone')
    .populate('items.product', 'name images price sku slug');

  if (!order) {
    res.status(404).json({
      success: false,
      message: 'Order not found',
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: { order },
  });
});

const isAllowedStatus = (status: unknown): status is OrderStatus => {
  return (
    typeof status === 'string' &&
    ['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'].includes(status)
  );
};

export const updateOrderStatus = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const { status, note } = req.body as { status?: unknown; note?: string };

  if (!isAllowedStatus(status)) {
    res.status(400).json({
      success: false,
      message: 'Invalid order status',
    });
    return;
  }

  const order = await Order.findById(id).populate('user', 'email firstName');

  if (!order) {
    res.status(404).json({
      success: false,
      message: 'Order not found',
    });
    return;
  }

  await Order.findByIdAndUpdate(order._id, {
    $set: { orderStatus: status },
    $push: {
      statusHistory: {
        status,
        date: new Date(),
        note: note || undefined,
      },
    },
  });

  const user = order.user as unknown as { email?: string; firstName?: string } | null;
  if (user?.email) {
    try {
      const firstName = user.firstName || 'Customer';

      if (status === 'shipped') {
        const trackingNumber = order.paymentId || order.transactionRef || order.orderNumber;
        await sendOrderShippedEmail(user.email, firstName, order.orderNumber, trackingNumber);
      } else if (status === 'delivered') {
        await sendOrderDeliveredEmail(user.email, firstName, order.orderNumber);
      } else {
        await sendEmail({
          to: user.email,
          subject: `Order ${order.orderNumber} - Status Update`,
          text: `Your order status has been updated to: ${status}${note ? `\nNote: ${note}` : ''}`,
          html: `
            <h2>Order Status Update</h2>
            <p>Hello ${firstName},</p>
            <p>Your order <strong>#${order.orderNumber}</strong> status is now <strong>${status}</strong>.</p>
            ${note ? `<p>Note: ${note}</p>` : ''}
          `,
        });
      }
    } catch {
      // Status update is successful even if notification email fails.
    }
  }

  const updatedOrder = await Order.findById(id)
    .populate('user', 'firstName lastName email phone')
    .populate('items.product', 'name images price sku slug');

  res.status(200).json({
    success: true,
    message: 'Order status updated successfully',
    data: { order: updatedOrder },
  });
});

export const getOrderStats = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const orderStats = await Order.aggregate([
    {
      $group: {
        _id: '$orderStatus',
        count: { $sum: 1 },
        totalRevenue: { $sum: '$total' },
      },
    },
  ]);

  const paymentStats = await Order.aggregate([
    {
      $group: {
        _id: '$paymentStatus',
        count: { $sum: 1 },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: { orderStats, paymentStats },
  });
});
