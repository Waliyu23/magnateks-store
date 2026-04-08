import { sendEmail } from './email.service';
import { sendSms } from './sms.service';

export type NotificationChannel = 'email' | 'sms';

export interface NotificationInput {
  to: string;
  subject?: string;
  message: string;
  html?: string;
  channel?: NotificationChannel;
}

export interface NotificationResult {
  sent: boolean;
  channel: NotificationChannel;
  message: string;
}

export const sendNotification = async (
  input: NotificationInput
): Promise<NotificationResult> => {
  const channel = input.channel || 'email';

  if (channel === 'sms') {
    const smsResult = await sendSms({
      to: input.to,
      message: input.message,
    });

    return {
      sent: smsResult.sent,
      channel,
      message: smsResult.sent ? 'SMS notification sent' : smsResult.error || 'SMS notification failed',
    };
  }

  await sendEmail({
    to: input.to,
    subject: input.subject || 'Magnateks Notification',
    text: input.message,
    html: input.html,
  });

  return {
    sent: true,
    channel,
    message: 'Email notification sent',
  };
};

export const sendOrderStatusNotification = async (params: {
  email: string;
  firstName: string;
  orderNumber: string;
  status: string;
  note?: string;
}): Promise<NotificationResult> => {
  const noteLine = params.note ? `\n\nNote: ${params.note}` : '';

  return sendNotification({
    to: params.email,
    subject: `Order ${params.orderNumber} status updated`,
    message: `Hello ${params.firstName},\n\nYour order #${params.orderNumber} is now ${params.status}.${noteLine}\n\nThank you for shopping with Magnateks Store.`,
  });
};

export const sendWelcomeNotification = async (params: {
  email: string;
  firstName: string;
}): Promise<NotificationResult> => {
  return sendNotification({
    to: params.email,
    subject: 'Welcome to Magnateks Store',
    message: `Hello ${params.firstName},\n\nWelcome to Magnateks Store!`,
  });
};

export const notificationService = {
  sendNotification,
  sendOrderStatusNotification,
  sendWelcomeNotification,
};

export default notificationService;
