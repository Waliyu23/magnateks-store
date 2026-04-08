export type PaymentProvider = 'paystack' | 'flutterwave';
export type PaymentStatus = 'pending' | 'successful' | 'failed' | 'cancelled' | 'refunded';

export interface Payment {
  _id: string;
  order: string;
  user: string;
  amount: number;
  currency: string;
  paymentGateway: PaymentProvider;
  paymentChannel: string;
  status: PaymentStatus;
  reference: string;
  transactionId?: string;
  paidAt?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentInitialization {
  paymentUrl: string;
  reference: string;
}

export interface PaymentVerificationResult {
  orderId: string;
  reference: string;
  paid: boolean;
}
