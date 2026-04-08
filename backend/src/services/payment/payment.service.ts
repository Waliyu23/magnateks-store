import flutterwaveService from './flutterwave.service';
import paystackService from './paystack.service';

export type SupportedGateway = 'paystack' | 'flutterwave';
export type PaymentMethod = 'mtn_momo' | 'vodafone_cash' | 'airtel_tigo' | 'card';

export interface CreatePaymentSessionInput {
  gateway: SupportedGateway;
  paymentMethod: PaymentMethod;
  email: string;
  customerName: string;
  phone?: string;
  amount: number;
  currency?: string;
  callbackUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface CreatePaymentSessionResult {
  gateway: SupportedGateway;
  reference: string;
  paymentUrl: string;
}

export interface VerifyPaymentInput {
  gateway: SupportedGateway;
  reference: string;
}

export interface VerifyPaymentResult {
  gateway: SupportedGateway;
  reference: string;
  status: string;
  isPaid: boolean;
  amount: number;
  currency: string;
  transactionId?: string;
  raw: Record<string, unknown>;
}

const mapPaystackChannels = (method: PaymentMethod): string[] => {
  if (method === 'card') return ['card'];
  return ['mobile_money'];
};

const mapFlutterwaveOption = (method: PaymentMethod): string => {
  if (method === 'card') return 'card';
  return 'mobilemoneygh';
};

export const createPaymentSession = async (
  input: CreatePaymentSessionInput
): Promise<CreatePaymentSessionResult> => {
  if (input.gateway === 'flutterwave') {
    const reference = flutterwaveService.generateReference();
    const result = await flutterwaveService.initializeTransaction({
      amount: input.amount,
      reference,
      currency: input.currency || 'GHS',
      redirect_url: input.callbackUrl,
      payment_options: mapFlutterwaveOption(input.paymentMethod),
      customer: {
        email: input.email,
        name: input.customerName,
        phone_number: input.phone,
      },
      meta: input.metadata,
    });

    return {
      gateway: input.gateway,
      reference,
      paymentUrl: result.data.link,
    };
  }

  const reference = paystackService.generateReference();
  const amountInPesewas = paystackService.convertToPesewas(input.amount);
  const result = await paystackService.initializeTransaction({
    email: input.email,
    amount: amountInPesewas,
    reference,
    callback_url: input.callbackUrl,
    metadata: input.metadata,
    channels: mapPaystackChannels(input.paymentMethod),
  });

  return {
    gateway: input.gateway,
    reference,
    paymentUrl: result.data.authorization_url,
  };
};

export const verifyPayment = async (input: VerifyPaymentInput): Promise<VerifyPaymentResult> => {
  if (input.gateway === 'flutterwave') {
    const verification = await flutterwaveService.verifyTransaction(input.reference);
    return {
      gateway: input.gateway,
      reference: verification.data.tx_ref,
      status: verification.data.status,
      isPaid: verification.data.status === 'successful',
      amount: verification.data.amount,
      currency: verification.data.currency,
      transactionId: String(verification.data.id || verification.data.flw_ref),
      raw: verification.data as unknown as Record<string, unknown>,
    };
  }

  const verification = await paystackService.verifyTransaction(input.reference);
  return {
    gateway: input.gateway,
    reference: verification.data.reference,
    status: verification.data.status,
    isPaid: verification.data.status === 'success',
    amount: paystackService.convertToGHS(verification.data.amount),
    currency: verification.data.currency,
    transactionId: verification.data.id ? String(verification.data.id) : undefined,
    raw: verification.data as unknown as Record<string, unknown>,
  };
};

export const getPaymentPublicConfig = () => {
  return {
    flutterwavePublicKey: flutterwaveService.getPublicKey(),
  };
};

export const paymentService = {
  createPaymentSession,
  verifyPayment,
  getPaymentPublicConfig,
};

export default paymentService;
