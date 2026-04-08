import { NextFunction, Request, Response } from 'express';
import { Types } from 'mongoose';
import Cart, { ICartItem } from '../models/Cart';
import Order, { IOrder } from '../models/Order';
import Payment from '../models/Payment';
import Product from '../models/Product';
import paystackService from '../services/payment/paystack.service';
import flutterwaveService from '../services/payment/flutterwave.service';
import { sendOrderConfirmationEmail } from '../services/email.service';
import { logger } from '../utils/logger';

type PaymentGateway = 'paystack' | 'flutterwave';
type PaymentMethod = IOrder['paymentMethod'];

interface ShippingAddress {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: string;
}

interface IncomingOrderItem {
  productId: string;
  quantity: number;
  variant?: {
    size?: string;
    color?: string;
    sku?: string;
  };
}

interface PopulatedProduct {
  _id: Types.ObjectId;
  name: string;
  price: number;
  stock: number;
  images: Array<{ url: string; isPrimary?: boolean }>;
}

interface PopulatedCartItem extends Omit<ICartItem, 'product'> {
  product: PopulatedProduct;
}

interface ResolvedOrderItemInput {
  product: PopulatedProduct;
  quantity: number;
  variant?: {
    size?: string;
    color?: string;
    sku: string;
  };
}

const normalizeIncomingOrderItems = (value: unknown): IncomingOrderItem[] | null => {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return null;

  const normalized: IncomingOrderItem[] = [];

  for (const rawItem of value) {
    if (!rawItem || typeof rawItem !== 'object') return null;

    const entry = rawItem as Record<string, unknown>;
    const nestedProduct = entry.product as Record<string, unknown> | undefined;
    const productId =
      typeof entry.productId === 'string'
        ? entry.productId
        : typeof nestedProduct?._id === 'string'
          ? nestedProduct._id
          : '';

    const quantityRaw =
      typeof entry.quantity === 'string' || typeof entry.quantity === 'number'
        ? Number(entry.quantity)
        : NaN;

    if (
      !productId ||
      !Types.ObjectId.isValid(productId) ||
      !Number.isFinite(quantityRaw) ||
      !Number.isInteger(quantityRaw) ||
      quantityRaw < 1
    ) {
      return null;
    }

    let variant: IncomingOrderItem['variant'] | undefined;
    if (entry.variant && typeof entry.variant === 'object') {
      const rawVariant = entry.variant as Record<string, unknown>;
      variant = {
        size: typeof rawVariant.size === 'string' ? rawVariant.size : undefined,
        color: typeof rawVariant.color === 'string' ? rawVariant.color : undefined,
        sku: typeof rawVariant.sku === 'string' ? rawVariant.sku : undefined,
      };
    }

    normalized.push({
      productId,
      quantity: quantityRaw,
      variant,
    });
  }

  return normalized;
};

const calculateShippingCost = (region: string): number => {
  const shippingRates: Record<string, number> = {
    'Greater Accra': 15,
    Ashanti: 25,
    Western: 30,
    Eastern: 25,
    Central: 25,
    Northern: 40,
    'Upper East': 45,
    'Upper West': 45,
    Volta: 30,
    Bono: 35,
    'Bono East': 35,
    Ahafo: 35,
    Savannah: 40,
    'North East': 45,
    Oti: 35,
  };

  return shippingRates[region] || 30;
};

const isValidPaymentMethod = (value: unknown): value is PaymentMethod => {
  return (
    typeof value === 'string' &&
    ['mtn_momo', 'vodafone_cash', 'airtel_tigo', 'card', 'cod'].includes(value)
  );
};

const isValidGateway = (value: unknown): value is PaymentGateway => {
  return value === 'paystack' || value === 'flutterwave';
};

const PLACEHOLDER_IMAGES = new Set(['/images/logo.svg', '/placeholder.png', '/images/placeholder.png']);

const normalizeImagePath = (value: string): string => {
  const normalized = value.trim().replace(/\\/g, '/');
  if (normalized.startsWith('http://') || normalized.startsWith('https://')) {
    try {
      return new URL(normalized).pathname;
    } catch {
      return normalized;
    }
  }
  return normalized.startsWith('/') ? normalized : `/${normalized}`;
};

const shouldReplaceSnapshotImage = (value?: string): boolean => {
  if (!value || value.trim().length === 0) return true;
  return PLACEHOLDER_IMAGES.has(normalizeImagePath(value));
};

const getPopulatedProductImage = (value: unknown): string => {
  if (!value || typeof value !== 'object') return '';
  const product = value as { images?: Array<{ url?: string } | string> };
  const images = product.images;
  if (!images || images.length === 0) return '';

  const first = images[0];
  if (typeof first === 'string') return first;
  return first?.url || '';
};

const hydrateOrderImages = (
  orders: Array<{
    items: Array<{
      image?: string;
      product?: unknown;
    }>;
  }>
): void => {
  for (const order of orders) {
    for (const item of order.items) {
      const productImage = getPopulatedProductImage(item.product);
      if (!productImage) continue;

      const hasRealProductImage = !PLACEHOLDER_IMAGES.has(normalizeImagePath(productImage));
      if (hasRealProductImage) {
        // Always prefer current product image over stale order snapshot.
        item.image = productImage;
        continue;
      }

      if (shouldReplaceSnapshotImage(item.image)) {
        item.image = productImage;
      }
    }
  }
};

const extractProductId = (value: unknown): string => {
  if (!value) return '';

  if (typeof value === 'string') {
    return Types.ObjectId.isValid(value) ? value : '';
  }

  if (value instanceof Types.ObjectId) {
    return value.toString();
  }

  if (typeof value === 'object') {
    const raw = value as { _id?: unknown };
    if (typeof raw._id === 'string' && Types.ObjectId.isValid(raw._id)) {
      return raw._id;
    }
    if (raw._id instanceof Types.ObjectId) {
      return raw._id.toString();
    }
  }

  return '';
};

const getFirstUsableProductImage = (
  product: { images?: Array<{ url?: string; isPrimary?: boolean } | string> } | null | undefined
): string => {
  if (!product?.images || product.images.length === 0) return '';

  const primaryImage = product.images.find((image) => {
    if (typeof image === 'string') return false;
    return Boolean(image?.isPrimary) && Boolean(image?.url);
  });

  if (primaryImage && typeof primaryImage !== 'string' && primaryImage.url) {
    if (!PLACEHOLDER_IMAGES.has(normalizeImagePath(primaryImage.url))) {
      return primaryImage.url;
    }
  }

  for (const image of product.images) {
    const url = typeof image === 'string' ? image : image?.url;
    if (!url) continue;
    if (PLACEHOLDER_IMAGES.has(normalizeImagePath(url))) continue;
    return url;
  }

  return '';
};

const hydrateOrderImagesFromProductDocs = async (
  orders: Array<{
    items: Array<{
      image?: string;
      product?: unknown;
    }>;
  }>
): Promise<void> => {
  const productIds = Array.from(
    new Set(
      orders
        .flatMap((order) => order.items.map((item) => extractProductId(item.product)))
        .filter(Boolean)
    )
  );

  if (productIds.length === 0) return;

  const products = await Product.find({ _id: { $in: productIds } })
    .select('images')
    .lean();

  const productImageMap = new Map<string, string>();
  for (const product of products) {
    const image = getFirstUsableProductImage(product as { images?: Array<{ url?: string } | string> });
    if (image) {
      productImageMap.set(String((product as { _id: Types.ObjectId })._id), image);
    }
  }

  for (const order of orders) {
    for (const item of order.items) {
      const productId = extractProductId(item.product);
      if (!productId) continue;

      const currentProductImage = productImageMap.get(productId);
      if (!currentProductImage) continue;

      item.image = currentProductImage;
    }
  }
};

const isGatewayUsable = (gateway: PaymentGateway): boolean => {
  const rawKey =
    gateway === 'paystack' ? process.env.PAYSTACK_SECRET_KEY : process.env.FLUTTERWAVE_SECRET_KEY;
  const key = (rawKey || '').trim();

  if (!key) return false;
  if (key.toLowerCase().includes('xxx')) return false;

  return true;
};

export const createOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    const userId = req.user._id;
    const { shippingAddress, paymentMethod, paymentGateway } = req.body as {
      shippingAddress?: ShippingAddress;
      paymentMethod?: unknown;
      paymentGateway?: unknown;
      items?: unknown;
    };

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.region ||
      !shippingAddress.phone
    ) {
      res.status(400).json({
        success: false,
        message: 'Please provide complete shipping address',
      });
      return;
    }

    if (!isValidPaymentMethod(paymentMethod)) {
      res.status(400).json({
        success: false,
        message: 'Please select a valid payment method',
      });
      return;
    }

    const cart = await Cart.findOne({ user: userId }).populate('items.product');
    const incomingItems = normalizeIncomingOrderItems(req.body.items);

    if (incomingItems === null) {
      res.status(400).json({
        success: false,
        message: 'Invalid checkout items payload',
      });
      return;
    }

    const resolvedItems: ResolvedOrderItemInput[] = [];
    const hasIncomingItems = incomingItems.length > 0;
    const hasCartItems = Boolean(cart && cart.items.length > 0);

    if (hasIncomingItems) {
      const uniqueProductIds = [...new Set(incomingItems.map((item) => item.productId))];
      const products = await Product.find({
        _id: { $in: uniqueProductIds },
        isActive: true,
      }).select('name price stock images');

      const productMap = new Map(products.map((product) => [String(product._id), product]));

      for (const item of incomingItems) {
        const product = productMap.get(item.productId);

        if (!product) {
          res.status(400).json({
            success: false,
            message: 'A product in your checkout no longer exists',
          });
          return;
        }

        resolvedItems.push({
          product: {
            _id: product._id as Types.ObjectId,
            name: product.name,
            price: product.price,
            stock: product.stock,
            images: product.images,
          },
          quantity: item.quantity,
          variant: item.variant?.sku
            ? {
                size: item.variant.size,
                color: item.variant.color,
                sku: item.variant.sku,
              }
            : undefined,
        });
      }
    } else if (hasCartItems && cart) {
      for (const item of cart.items as unknown as PopulatedCartItem[]) {
        const product = item.product;

        if (!product || typeof product !== 'object') {
          res.status(400).json({
            success: false,
            message: 'A product in your cart no longer exists',
          });
          return;
        }

        resolvedItems.push({
          product,
          quantity: item.quantity,
          variant: item.variant,
        });
      }
    }

    if (resolvedItems.length === 0) {
      res.status(400).json({
        success: false,
        message: 'Your cart is empty',
      });
      return;
    }

    let subtotal = 0;
    const orderItems: IOrder['items'] = [];

    for (const item of resolvedItems) {
      const product = item.product;

      if (product.stock < item.quantity) {
        res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`,
        });
        return;
      }

      const itemTotal = product.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: getFirstUsableProductImage(product) || product.images[0]?.url || '',
        price: product.price,
        quantity: item.quantity,
        variant: item.variant,
      });
    }

    const shippingCost = calculateShippingCost(shippingAddress.region);
    const total = subtotal + shippingCost;

    const order = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingCost,
      total,
      paymentMethod,
      paymentStatus: 'pending',
      orderStatus: 'pending',
    });

    let paymentData: { paymentUrl: string; reference: string } | null = null;

    if (paymentMethod !== 'cod') {
      const requestedGateway: PaymentGateway = isValidGateway(paymentGateway)
        ? paymentGateway
        : 'paystack';
      const fallbackGateway: PaymentGateway =
        requestedGateway === 'flutterwave' ? 'paystack' : 'flutterwave';

      const gateway: PaymentGateway = isGatewayUsable(requestedGateway)
        ? requestedGateway
        : isGatewayUsable(fallbackGateway)
          ? fallbackGateway
          : requestedGateway;

      const reference =
        gateway === 'flutterwave'
          ? flutterwaveService.generateReference()
          : paystackService.generateReference();

      try {
        if (gateway === 'flutterwave') {
          const paymentResponse = await flutterwaveService.initializeTransaction({
            amount: total,
            reference,
            redirect_url: `${process.env.FRONTEND_URL}/checkout/verify?order=${String(order._id)}&gateway=flutterwave`,
            currency: 'GHS',
            payment_options: paymentMethod === 'card' ? 'card' : 'mobilemoneygh',
            customer: {
              email: req.user.email,
              name: shippingAddress.fullName,
              phone_number: shippingAddress.phone,
            },
            meta: {
              orderId: String(order._id),
              orderNumber: order.orderNumber,
              userId: String(userId),
            },
          });

          paymentData = {
            paymentUrl: paymentResponse.data.link,
            reference,
          };
        } else {
          const amountInPesewas = paystackService.convertToPesewas(total);
          const paymentResponse = await paystackService.initializeTransaction({
            email: req.user.email,
            amount: amountInPesewas,
            reference,
            callback_url: `${process.env.FRONTEND_URL}/checkout/verify?order=${String(order._id)}&gateway=paystack`,
            metadata: {
              orderId: String(order._id),
              orderNumber: order.orderNumber,
              userId: String(userId),
            },
            channels: paymentMethod === 'card' ? ['card'] : ['mobile_money'],
          });

          paymentData = {
            paymentUrl: paymentResponse.data.authorization_url,
            reference,
          };
        }

        await Payment.create({
          order: order._id,
          user: userId,
          amount: total,
          currency: 'GHS',
          paymentGateway: gateway,
          paymentChannel: paymentMethod,
          status: 'pending',
          reference,
        });

        order.transactionRef = reference;
        await order.save();
      } catch (paymentError) {
        logger.error('Payment initialization error:', paymentError);
        await Order.findByIdAndDelete(order._id);
        const message =
          paymentError instanceof Error && paymentError.message
            ? paymentError.message
            : 'Failed to initialize payment. Please try again.';
        res.status(500).json({
          success: false,
          message,
        });
        return;
      }
    }

    for (const item of resolvedItems) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity, soldCount: item.quantity },
      });
    }

    if (cart) {
      cart.items = [];
      await cart.save();
    }

    try {
      await sendOrderConfirmationEmail(
        req.user.email,
        req.user.firstName,
        order.orderNumber,
        total,
        order.items.map((item) => ({
          name: item.name,
          image: item.image,
          quantity: item.quantity,
          price: item.price,
        }))
      );
    } catch (emailError) {
      logger.error('Failed to send order confirmation email:', emailError);
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        order,
        payment: paymentData,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    const { orderId } = req.params;
    const { reference, gateway } = req.body as {
      reference?: unknown;
      gateway?: unknown;
    };

    if (!reference || typeof reference !== 'string') {
      res.status(400).json({
        success: false,
        message: 'Payment reference is required',
      });
      return;
    }

    const order = await Order.findById(orderId);

    if (!order) {
      res.status(404).json({
        success: false,
        message: 'Order not found',
      });
      return;
    }

    const isOwner = String(order.user) === String(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      res.status(403).json({
        success: false,
        message: 'Not authorized to verify this order',
      });
      return;
    }

    const resolvedGateway: PaymentGateway = isValidGateway(gateway) ? gateway : 'paystack';

    let paymentVerified = false;
    let transactionId: string | undefined;
    let paymentFailureReason = 'Payment failed';
    let gatewayResponse: Record<string, unknown> = {};

    try {
      if (resolvedGateway === 'flutterwave') {
        const verification = await flutterwaveService.verifyTransaction(reference);
        paymentVerified = verification.data.status === 'successful';
        transactionId = String(verification.data.id || verification.data.flw_ref);
        paymentFailureReason = verification.message || paymentFailureReason;
        gatewayResponse = verification.data as unknown as Record<string, unknown>;
      } else {
        const verification = await paystackService.verifyTransaction(reference);
        paymentVerified = verification.data.status === 'success';
        transactionId = verification.data.id ? String(verification.data.id) : undefined;
        paymentFailureReason = verification.data.gateway_response || paymentFailureReason;
        gatewayResponse = verification.data as unknown as Record<string, unknown>;
      }
    } catch (verificationError) {
      logger.error('Payment verification error:', verificationError);
      res.status(400).json({
        success: false,
        message: 'Payment verification failed',
      });
      return;
    }

    if (paymentVerified) {
      order.paymentStatus = 'paid';
      order.orderStatus = 'processing';
      if (transactionId) {
        order.paymentId = transactionId;
      }
      await order.save();

      await Payment.findOneAndUpdate(
        { reference },
        {
          status: 'successful',
          transactionId,
          paidAt: new Date(),
          gatewayResponse,
        }
      );

      res.json({
        success: true,
        message: 'Payment verified successfully',
        data: { order },
      });
      return;
    }

    order.paymentStatus = 'failed';
    await order.save();

    await Payment.findOneAndUpdate(
      { reference },
      {
        status: 'failed',
        failureReason: paymentFailureReason,
        gatewayResponse,
      }
    );

    res.status(400).json({
      success: false,
      message: 'Payment verification failed',
    });
  } catch (error) {
    next(error);
  }
};

export const getUserOrders = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    const page = parseInt(String(req.query.page || '1'), 10) || 1;
    const limit = parseInt(String(req.query.limit || '10'), 10) || 10;
    const skip = (page - 1) * limit;

    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('items.product', 'name images slug');

    hydrateOrderImages(orders as unknown as Array<{ items: Array<{ image?: string; product?: unknown }> }>);
    await hydrateOrderImagesFromProductDocs(
      orders as unknown as Array<{ items: Array<{ image?: string; product?: unknown }> }>
    );

    const total = await Order.countDocuments({ user: req.user._id });

    res.json({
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
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    const id = String(req.params.id);

    const query: { _id: string; user?: Types.ObjectId } = { _id: id };
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const order = await Order.findOne(query).populate('items.product', 'name images slug');

    if (!order) {
      res.status(404).json({
        success: false,
        message: 'Order not found',
      });
      return;
    }

    hydrateOrderImages([order] as unknown as Array<{ items: Array<{ image?: string; product?: unknown }> }>);
    await hydrateOrderImagesFromProductDocs(
      [order] as unknown as Array<{ items: Array<{ image?: string; product?: unknown }> }>
    );

    res.json({
      success: true,
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    const id = String(req.params.id);

    const query: { _id: string; user?: Types.ObjectId } = { _id: id };
    if (req.user.role !== 'admin') {
      query.user = req.user._id;
    }

    const order = await Order.findOne(query);

    if (!order) {
      res.status(404).json({
        success: false,
        message: 'Order not found',
      });
      return;
    }

    if (!['pending', 'processing'].includes(order.orderStatus)) {
      res.status(400).json({
        success: false,
        message: 'Order cannot be cancelled',
      });
      return;
    }

    order.orderStatus = 'cancelled';
    await order.save();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      });
    }

    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: { order },
    });
  } catch (error) {
    next(error);
  }
};
