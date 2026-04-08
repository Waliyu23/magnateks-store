import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { asyncHandler } from '../middleware/error.middleware';
import Order from '../models/Order';
import Payment from '../models/Payment';
import paymentService, {
  type PaymentMethod,
  type SupportedGateway,
} from '../services/payment/payment.service';

const isGateway = (value: unknown): value is SupportedGateway => {
  return value === 'paystack' || value === 'flutterwave';
};

const isPaymentMethod = (value: unknown): value is PaymentMethod => {
  return ['mtn_momo', 'vodafone_cash', 'airtel_tigo', 'card'].includes(String(value));
};

export const getPaymentConfig = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  res.json({
    success: true,
    data: paymentService.getPaymentPublicConfig(),
  });
});

export const initializePayment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const { orderId, gateway, paymentMethod } = req.body as {
    orderId?: string;
    gateway?: unknown;
    paymentMethod?: unknown;
  };

  if (!orderId || !Types.ObjectId.isValid(orderId)) {
    res.status(400).json({ success: false, message: 'Valid orderId is required' });
    return;
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404).json({ success: false, message: 'Order not found' });
    return;
  }

  const isOwner = String(order.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    res.status(403).json({ success: false, message: 'Not authorized to pay for this order' });
    return;
  }

  if (order.paymentStatus === 'paid') {
    res.status(400).json({ success: false, message: 'Order is already paid' });
    return;
  }

  const resolvedGateway: SupportedGateway = isGateway(gateway) ? gateway : 'paystack';
  const resolvedMethod = isPaymentMethod(paymentMethod)
    ? paymentMethod
    : (order.paymentMethod as PaymentMethod | 'cod');

  if (resolvedMethod === 'cod' || !isPaymentMethod(resolvedMethod)) {
    res.status(400).json({
      success: false,
      message: 'Online payment can only be initialized for mobile money or card orders',
    });
    return;
  }

  const session = await paymentService.createPaymentSession({
    gateway: resolvedGateway,
    paymentMethod: resolvedMethod,
    email: req.user.email,
    customerName: `${req.user.firstName} ${req.user.lastName}`,
    phone: req.user.phone,
    amount: order.total,
    currency: 'GHS',
    callbackUrl:
      `${process.env.FRONTEND_URL}/checkout/verify?order=${String(order._id)}` +
      `&gateway=${resolvedGateway}`,
    metadata: {
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      userId: String(req.user._id),
    },
  });

  await Payment.create({
    order: order._id,
    user: req.user._id,
    amount: order.total,
    currency: 'GHS',
    paymentGateway: session.gateway,
    paymentChannel: resolvedMethod,
    status: 'pending',
    reference: session.reference,
  });

  order.transactionRef = session.reference;
  await order.save();

  res.status(201).json({
    success: true,
    message: 'Payment initialized successfully',
    data: {
      orderId: String(order._id),
      reference: session.reference,
      gateway: session.gateway,
      paymentUrl: session.paymentUrl,
    },
  });
});

export const verifyPayment = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const { reference, gateway } = req.body as {
    reference?: string;
    gateway?: unknown;
  };

  if (!reference || typeof reference !== 'string') {
    res.status(400).json({ success: false, message: 'Payment reference is required' });
    return;
  }

  const payment = await Payment.findOne({ reference }).populate('order');
  if (!payment) {
    res.status(404).json({ success: false, message: 'Payment not found' });
    return;
  }

  const isOwner = String(payment.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    res.status(403).json({ success: false, message: 'Not authorized to verify this payment' });
    return;
  }

  const resolvedGateway: SupportedGateway = isGateway(gateway)
    ? gateway
    : (payment.paymentGateway as SupportedGateway);

  const verification = await paymentService.verifyPayment({
    reference,
    gateway: resolvedGateway,
  });

  payment.gatewayResponse = verification.raw;
  payment.transactionId = verification.transactionId;

  const order = await Order.findById(payment.order);

  if (verification.isPaid) {
    payment.status = 'successful';
    payment.paidAt = new Date();

    if (order) {
      order.paymentStatus = 'paid';
      order.orderStatus = order.orderStatus === 'pending' ? 'processing' : order.orderStatus;
      order.paymentId = verification.transactionId;
      await order.save();
    }
  } else {
    payment.status = 'failed';
    payment.failureReason = verification.status;

    if (order) {
      order.paymentStatus = 'failed';
      await order.save();
    }
  }

  await payment.save();

  res.json({
    success: verification.isPaid,
    message: verification.isPaid ? 'Payment verified successfully' : 'Payment verification failed',
    data: {
      payment,
      order,
      verification,
    },
  });
});

export const getMyPayments = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const page = parseInt(String(req.query.page || '1'), 10) || 1;
  const limit = parseInt(String(req.query.limit || '20'), 10) || 20;
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};
  if (req.user.role !== 'admin') {
    query.user = req.user._id;
  }

  const payments = await Payment.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('order', 'orderNumber total orderStatus paymentStatus');

  const total = await Payment.countDocuments(query);

  res.json({
    success: true,
    data: {
      payments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

export const getPaymentByReference = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated' });
    return;
  }

  const reference = String(req.params.reference || '');
  if (!reference) {
    res.status(400).json({ success: false, message: 'Reference is required' });
    return;
  }

  const payment = await Payment.findOne({ reference }).populate('order');

  if (!payment) {
    res.status(404).json({ success: false, message: 'Payment not found' });
    return;
  }

  const isOwner = String(payment.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    res.status(403).json({ success: false, message: 'Not authorized to access this payment' });
    return;
  }

  res.json({
    success: true,
    data: { payment },
  });
});

export default {
  getPaymentConfig,
  initializePayment,
  verifyPayment,
  getMyPayments,
  getPaymentByReference,
};
