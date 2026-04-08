import crypto from 'crypto';
import { Request, Response } from 'express';
import Order from '../models/Order';
import Payment from '../models/Payment';
import { logger } from '../utils/logger';

interface PaystackWebhookEvent {
  event: string;
  data: {
    reference: string;
    status?: string;
    id?: number | string;
    gateway_response?: string;
  };
}

interface FlutterwaveWebhookEvent {
  event: string;
  data?: {
    tx_ref?: string;
    status?: string;
    id?: number | string;
  };
}

export const paystackWebhook = async (req: Request, res: Response) => {
  try {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    const signature = req.headers['x-paystack-signature'];

    if (!secret || typeof signature !== 'string') {
      logger.warn('Missing Paystack webhook secret/signature');
      res.status(400).send('Invalid signature');
      return;
    }

    const hash = crypto
      .createHmac('sha512', secret)
      .update(JSON.stringify(req.body))
      .digest('hex');

    if (hash !== signature) {
      logger.warn('Invalid Paystack webhook signature');
      res.status(400).send('Invalid signature');
      return;
    }

    const event = req.body as PaystackWebhookEvent;

    logger.info('Paystack webhook received:', {
      event: event.event,
      reference: event.data?.reference,
    });

    if (event.event === 'charge.success') {
      const { reference, status, id } = event.data;

      const payment = await Payment.findOne({ reference });
      if (!payment) {
        logger.warn('Payment not found for reference:', reference);
        res.status(200).send('OK');
        return;
      }

      if (status === 'success') {
        payment.status = 'successful';
        payment.transactionId = id ? String(id) : payment.transactionId;
        payment.paidAt = new Date();
        payment.gatewayResponse = event.data;
        await payment.save();

        const order = await Order.findById(payment.order);
        if (order) {
          order.paymentStatus = 'paid';
          order.orderStatus = 'processing';
          order.paymentId = id ? String(id) : order.paymentId;
          await order.save();

          logger.info('Order updated after successful Paystack payment:', {
            orderId: String(order._id),
            orderNumber: order.orderNumber,
          });
        }
      }
    }

    res.status(200).send('Webhook received');
  } catch (error) {
    logger.error('Paystack webhook error:', error);
    res.status(500).send('Webhook processing failed');
  }
};

export const flutterwaveWebhook = async (req: Request, res: Response) => {
  try {
    const signature = req.headers['verif-hash'];

    if (!signature || signature !== process.env.FLUTTERWAVE_SECRET_HASH) {
      logger.warn('Invalid Flutterwave webhook signature');
      res.status(400).send('Invalid signature');
      return;
    }

    const event = req.body as FlutterwaveWebhookEvent;

    logger.info('Flutterwave webhook received:', {
      event: event.event,
      txRef: event.data?.tx_ref,
    });

    if (event.event === 'charge.completed' && event.data?.status === 'successful') {
      const reference = event.data.tx_ref;

      if (!reference) {
        res.status(200).send('Webhook received');
        return;
      }

      const payment = await Payment.findOne({ reference });
      if (!payment) {
        logger.warn('Payment not found for reference:', reference);
        res.status(200).send('Webhook received');
        return;
      }

      payment.status = 'successful';
      payment.transactionId = event.data.id ? String(event.data.id) : payment.transactionId;
      payment.paidAt = new Date();
      payment.gatewayResponse = event.data;
      await payment.save();

      const order = await Order.findById(payment.order);
      if (order) {
        order.paymentStatus = 'paid';
        order.orderStatus = 'processing';
        order.paymentId = event.data.id ? String(event.data.id) : order.paymentId;
        await order.save();

        logger.info('Order updated after successful Flutterwave payment:', {
          orderId: String(order._id),
          orderNumber: order.orderNumber,
        });
      }
    }

    res.status(200).send('Webhook received');
  } catch (error) {
    logger.error('Flutterwave webhook error:', error);
    res.status(500).send('Webhook processing failed');
  }
};
