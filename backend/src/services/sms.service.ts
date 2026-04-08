import { logger } from '../utils/logger';

export interface SendSmsOptions {
  to: string;
  message: string;
  senderId?: string;
}

export interface SendSmsResult {
  sent: boolean;
  provider: 'http' | 'mock' | 'none';
  messageId?: string;
  error?: string;
}

const normalizePhone = (phone: string): string => {
  const digits = phone.replace(/\D/g, '');

  if (digits.startsWith('233') && digits.length === 12) {
    return `+${digits}`;
  }

  if (digits.startsWith('0') && digits.length === 10) {
    return `+233${digits.slice(1)}`;
  }

  if (digits.length === 9) {
    return `+233${digits}`;
  }

  return phone;
};

export async function sendSms(options: SendSmsOptions): Promise<SendSmsResult> {
  const provider = (process.env.SMS_PROVIDER || '').toLowerCase();
  const phone = normalizePhone(options.to);

  if (!provider) {
    logger.info('SMS not sent: SMS_PROVIDER is not configured', { to: phone });
    return {
      sent: false,
      provider: 'none',
      error: 'SMS provider is not configured',
    };
  }

  if (provider === 'mock') {
    logger.info('Mock SMS sent', { to: phone, message: options.message });
    return {
      sent: true,
      provider: 'mock',
      messageId: `mock-${Date.now()}`,
    };
  }

  const apiUrl = process.env.SMS_API_URL;
  const apiKey = process.env.SMS_API_KEY;

  if (!apiUrl || !apiKey) {
    logger.warn('SMS HTTP provider configured without required credentials', {
      provider,
      hasApiUrl: Boolean(apiUrl),
      hasApiKey: Boolean(apiKey),
    });
    return {
      sent: false,
      provider: 'none',
      error: 'SMS credentials are incomplete',
    };
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: phone,
        message: options.message,
        senderId: options.senderId || process.env.SMS_SENDER_ID || 'Magnateks',
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      id?: string;
      messageId?: string;
      message?: string;
      error?: string;
    };

    if (!response.ok) {
      const errorMessage = payload.error || payload.message || 'SMS provider request failed';
      logger.error('SMS provider returned an error', {
        status: response.status,
        error: errorMessage,
      });
      return {
        sent: false,
        provider: 'http',
        error: errorMessage,
      };
    }

    const messageId = payload.messageId || payload.id;
    logger.info('SMS sent', { to: phone, provider, messageId });
    return {
      sent: true,
      provider: 'http',
      messageId,
    };
  } catch (error) {
    logger.error('SMS sending failed', error);
    return {
      sent: false,
      provider: 'http',
      error: 'Failed to send SMS',
    };
  }
}

