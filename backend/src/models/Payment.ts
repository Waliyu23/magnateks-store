import mongoose, { Document, Schema } from 'mongoose';

export type PaymentGateway = 'paystack' | 'flutterwave';
export type PaymentChannel = 'mtn_momo' | 'vodafone_cash' | 'airtel_tigo' | 'card';
export type PaymentStatus = 'pending' | 'successful' | 'failed' | 'cancelled' | 'refunded';

export interface IPayment extends Document {
  order: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  amount: number;
  currency: string;
  paymentGateway: PaymentGateway;
  paymentChannel: PaymentChannel;
  status: PaymentStatus;
  reference: string;
  transactionId?: string;
  gatewayResponse?: Record<string, any>;
  metadata?: Record<string, any>;
  paidAt?: Date;
  refundedAt?: Date;
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [0, 'Amount cannot be negative'],
    },
    currency: {
      type: String,
      required: true,
      default: 'GHS',
      uppercase: true,
    },
    paymentGateway: {
      type: String,
      enum: ['paystack', 'flutterwave'],
      required: true,
    },
    paymentChannel: {
      type: String,
      enum: ['mtn_momo', 'vodafone_cash', 'airtel_tigo', 'card'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'successful', 'failed', 'cancelled', 'refunded'],
      default: 'pending',
    },
    reference: {
      type: String,
      required: true,
      unique: true,
    },
    transactionId: String,
    gatewayResponse: Schema.Types.Mixed,
    metadata: Schema.Types.Mixed,
    paidAt: Date,
    refundedAt: Date,
    failureReason: String,
  },
  {
    timestamps: true,
  }
);

PaymentSchema.index({ order: 1 });
PaymentSchema.index({ user: 1 });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ createdAt: -1 });

export default mongoose.model<IPayment>('Payment', PaymentSchema);
