import type { PaymentStatus } from '../constants/order-status';
import type { PaymentMethod } from '../constants/payment-methods';

export type PaymentProvider = 'paystack' | 'flutterwave';

export interface PaymentType {
  _id: string;
  order: string;
  user: string;
  amount: number;
  currency: string;
  paymentGateway: PaymentProvider;
  paymentChannel: PaymentMethod;
  status: PaymentStatus | 'successful';
  reference: string;
  transactionId?: string;
  paidAt?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}
