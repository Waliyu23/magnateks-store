import { logger } from '../../utils/logger';

const FLUTTERWAVE_BASE_URL = 'https://api.flutterwave.com/v3';

export interface FlutterwaveInitializeParams {
  amount: number;
  reference: string;
  currency?: string;
  redirect_url?: string;
  payment_options?: string;
  customer: {
    email: string;
    name: string;
    phone_number?: string;
  };
  customizations?: {
    title?: string;
    description?: string;
    logo?: string;
  };
  meta?: Record<string, unknown>;
}

export interface FlutterwaveInitializeResponse {
  status: string;
  message: string;
  data: {
    link: string;
  };
}

export interface FlutterwaveVerifyResponse {
  status: string;
  message: string;
  data: {
    id: number;
    tx_ref: string;
    flw_ref: string;
    amount: number;
    currency: string;
    charged_amount: number;
    status: 'successful' | 'failed' | 'cancelled';
    payment_type: string;
    created_at: string;
    customer: {
      email: string;
      name: string;
    };
    meta?: Record<string, unknown>;
  };
}

type FlutterwaveErrorResponse = {
  message?: string;
};

type RequestHeaders = Record<string, string>;

class FlutterwaveService {
  private getHeaders(): RequestHeaders {
    const flutterwaveSecretKey = process.env.FLUTTERWAVE_SECRET_KEY;

    if (!flutterwaveSecretKey) {
      throw new Error('FLUTTERWAVE_SECRET_KEY is not set');
    }

    return {
      Authorization: `Bearer ${flutterwaveSecretKey}`,
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(
    endpoint: string,
    options: Omit<RequestInit, 'headers'> & { headers?: RequestHeaders }
  ): Promise<T> {
    const response = await fetch(`${FLUTTERWAVE_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...(options.headers || {}),
      },
    });

    const payload = (await response.json().catch(() => ({}))) as FlutterwaveErrorResponse & T;

    if (!response.ok) {
      throw new Error(payload.message || 'Flutterwave request failed');
    }

    return payload as T;
  }

  async initializeTransaction(
    params: FlutterwaveInitializeParams
  ): Promise<FlutterwaveInitializeResponse> {
    try {
      const response = await this.request<FlutterwaveInitializeResponse>('/payments', {
        method: 'POST',
        body: JSON.stringify({
          tx_ref: params.reference,
          amount: params.amount,
          currency: params.currency || 'GHS',
          redirect_url: params.redirect_url,
          payment_options: params.payment_options || 'mobilemoneygh,card',
          customer: params.customer,
          customizations: {
            title: params.customizations?.title || 'Magnateks Store',
            description: params.customizations?.description || 'Payment for order',
            logo: params.customizations?.logo,
          },
          meta: params.meta,
        }),
      });

      logger.info('Flutterwave transaction initialized:', {
        reference: params.reference,
        amount: params.amount,
      });

      return response;
    } catch (error) {
      logger.error('Flutterwave initialization error:', error);
      throw error;
    }
  }

  // Verify by tx_ref to support redirect/webhook flows where transaction id is not present.
  async verifyTransaction(reference: string): Promise<FlutterwaveVerifyResponse> {
    try {
      const response = await this.request<FlutterwaveVerifyResponse>(
        `/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`,
        {
          method: 'GET',
        }
      );

      logger.info('Flutterwave transaction verified:', {
        reference,
        status: response.data.status,
      });

      return response;
    } catch (error) {
      logger.error('Flutterwave verification error:', error);
      throw error;
    }
  }

  async initializeMobileMoney(params: {
    email: string;
    amount: number;
    reference: string;
    phone: string;
    network: 'MTN' | 'VODAFONE' | 'AIRTELTIGO';
    name: string;
    redirect_url?: string;
    meta?: Record<string, unknown>;
  }): Promise<FlutterwaveInitializeResponse> {
    try {
      const response = await this.request<FlutterwaveInitializeResponse>('/payments', {
        method: 'POST',
        body: JSON.stringify({
          tx_ref: params.reference,
          amount: params.amount,
          currency: 'GHS',
          payment_options: 'mobilemoneygh',
          redirect_url: params.redirect_url,
          customer: {
            email: params.email,
            name: params.name,
            phone_number: params.phone,
          },
          customizations: {
            title: 'Magnateks Store',
            description: `Mobile Money Payment - ${params.network}`,
          },
          meta: {
            ...params.meta,
            payment_method: params.network,
          },
        }),
      });

      logger.info('Flutterwave mobile money initialized:', {
        reference: params.reference,
        network: params.network,
      });

      return response;
    } catch (error) {
      logger.error('Flutterwave mobile money error:', error);
      throw error;
    }
  }

  generateReference(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1_000_000);
    return `FLW-MGN-${timestamp}-${random}`;
  }

  getPublicKey(): string {
    return process.env.FLUTTERWAVE_PUBLIC_KEY || '';
  }
}

export default new FlutterwaveService();
