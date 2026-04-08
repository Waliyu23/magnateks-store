import { logger } from '../../utils/logger';

const PAYSTACK_BASE_URL = 'https://api.paystack.co';

export interface PaystackInitializeParams {
  email: string;
  amount: number;
  reference: string;
  callback_url?: string;
  metadata?: Record<string, unknown>;
  channels?: string[];
}

export interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export interface PaystackVerifyResponse {
  status: boolean;
  message: string;
  data: {
    id?: number;
    reference: string;
    amount: number;
    status: 'success' | 'failed' | 'abandoned';
    gateway_response: string;
    paid_at?: string;
    channel: string;
    currency: string;
    metadata?: Record<string, unknown>;
  };
}

type PaystackErrorResponse = {
  message?: string;
};

type RequestHeaders = Record<string, string>;

class PaystackService {
  private getHeaders(): RequestHeaders {
    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!paystackSecretKey) {
      throw new Error('PAYSTACK_SECRET_KEY is not set');
    }

    return {
      Authorization: `Bearer ${paystackSecretKey}`,
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(
    endpoint: string,
    options: Omit<RequestInit, 'headers'> & { headers?: RequestHeaders }
  ): Promise<T> {
    const response = await fetch(`${PAYSTACK_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...(options.headers || {}),
      },
    });

    const payload = (await response.json().catch(() => ({}))) as PaystackErrorResponse & T;

    if (!response.ok) {
      throw new Error(payload.message || 'Paystack request failed');
    }

    return payload as T;
  }

  async initializeTransaction(params: PaystackInitializeParams): Promise<PaystackInitializeResponse> {
    try {
      const response = await this.request<PaystackInitializeResponse>('/transaction/initialize', {
        method: 'POST',
        body: JSON.stringify({
          email: params.email,
          amount: params.amount,
          reference: params.reference,
          callback_url: params.callback_url,
          metadata: params.metadata,
          channels: params.channels || ['mobile_money', 'card'],
        }),
      });

      logger.info('Paystack transaction initialized:', {
        reference: params.reference,
        amount: params.amount,
      });

      return response;
    } catch (error) {
      logger.error('Paystack initialization error:', error);
      throw error;
    }
  }

  async verifyTransaction(reference: string): Promise<PaystackVerifyResponse> {
    try {
      const response = await this.request<PaystackVerifyResponse>(
        `/transaction/verify/${encodeURIComponent(reference)}`,
        {
          method: 'GET',
        }
      );

      logger.info('Paystack transaction verified:', {
        reference,
        status: response.data.status,
      });

      return response;
    } catch (error) {
      logger.error('Paystack verification error:', error);
      throw error;
    }
  }

  async initializeMobileMoney(params: {
    email: string;
    amount: number;
    reference: string;
    phone: string;
    callback_url?: string;
    metadata?: Record<string, unknown>;
  }): Promise<PaystackInitializeResponse> {
    try {
      const response = await this.request<PaystackInitializeResponse>('/transaction/initialize', {
        method: 'POST',
        body: JSON.stringify({
          email: params.email,
          amount: params.amount,
          reference: params.reference,
          callback_url: params.callback_url,
          metadata: {
            ...params.metadata,
            custom_fields: [
              {
                display_name: 'Mobile Number',
                variable_name: 'mobile_number',
                value: params.phone,
              },
            ],
          },
          channels: ['mobile_money'],
        }),
      });

      logger.info('Paystack mobile money initialized:', {
        reference: params.reference,
        phone: params.phone,
      });

      return response;
    } catch (error) {
      logger.error('Paystack mobile money error:', error);
      throw error;
    }
  }

  generateReference(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1_000_000);
    return `MGN-${timestamp}-${random}`;
  }

  convertToPesewas(amountInGHS: number): number {
    return Math.round(amountInGHS * 100);
  }

  convertToGHS(amountInPesewas: number): number {
    return amountInPesewas / 100;
  }
}

export default new PaystackService();
