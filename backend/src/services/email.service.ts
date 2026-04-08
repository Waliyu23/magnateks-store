import nodemailer from 'nodemailer';
import { emailTemplates } from './email-templates';
import { logger } from '../utils/logger';

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

interface OrderConfirmationEmailItem {
  name: string;
  image?: string;
  price: number;
  quantity: number;
}

const getFrontendUrl = (): string => process.env.FRONTEND_URL || 'http://localhost:3000';

const getBackendUrl = (): string =>
  process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;

const toAbsoluteEmailImageUrl = (value?: string): string => {
  if (!value || value.trim().length === 0) {
    return `${getFrontendUrl()}/images/logo.svg`;
  }

  const trimmed = value.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('data:')) {
    return trimmed;
  }

  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  if (normalizedPath.startsWith('/uploads/')) {
    return `${getBackendUrl()}${normalizedPath}`;
  }

  return `${getFrontendUrl()}${normalizedPath}`;
};

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

export const sendEmail = async (options: EmailOptions): Promise<void> => {
  try {
    const transporter = createTransporter();
    const senderAddress = process.env.EMAIL_USER;
    const fromAddress = process.env.EMAIL_FROM || `Magnateks Store <${senderAddress}>`;
    const replyToAddress = process.env.EMAIL_REPLY_TO || senderAddress;

    const mailOptions = {
      from: fromAddress,
      sender: senderAddress,
      replyTo: replyToAddress,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html || options.text.replace(/\n/g, '<br>'),
      headers: {
        'X-Mailer': 'Magnateks Store',
        'X-Entity-Ref-ID': `magnateks-${Date.now()}`,
      },
    };

    const info = await transporter.sendMail(mailOptions);

    logger.info(`Email sent: ${info.messageId} to ${options.to}`);
  } catch (error) {
    logger.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
};

export const sendWelcomeEmail = async (email: string, firstName: string): Promise<void> => {
  const template = emailTemplates.welcome(firstName);

  await sendEmail({
    to: email,
    subject: template.subject,
    text: `Hello ${firstName}, welcome to Magnateks Store!`,
    html: template.html,
  });
};

export const sendOrderConfirmationEmail = async (
  email: string,
  firstName: string,
  orderNumber: string,
  total: number,
  items: OrderConfirmationEmailItem[] = []
): Promise<void> => {
  const frontendUrl = getFrontendUrl();
  const itemLines = items.map((item) => {
    const lineTotal = item.price * item.quantity;
    return `- ${item.name} x${item.quantity} (GHS ${lineTotal.toFixed(2)})`;
  });

  const itemRowsHtml =
    items.length > 0
      ? items
          .map((item) => {
            const lineTotal = item.price * item.quantity;
            return `
              <tr>
                <td style="padding:10px;border-bottom:1px solid #eee;width:60px;">
                  <img
                    src="${toAbsoluteEmailImageUrl(item.image)}"
                    alt="${item.name}"
                    width="48"
                    height="48"
                    style="display:block;width:48px;height:48px;object-fit:cover;border-radius:6px;border:1px solid #eee;"
                  />
                </td>
                <td style="padding:10px;border-bottom:1px solid #eee;color:#333;">
                  <div style="font-weight:600;">${item.name}</div>
                  <div style="font-size:12px;color:#666;">Qty: ${item.quantity}</div>
                </td>
                <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;color:#333;font-weight:600;">
                  GHS ${lineTotal.toFixed(2)}
                </td>
              </tr>
            `;
          })
          .join('')
      : '';

  await sendEmail({
    to: email,
    subject: `Order Confirmation - ${orderNumber}`,
    text: `Hello ${firstName},

Thank you for your order!

Order Number: ${orderNumber}
Total Amount: GHS ${total.toFixed(2)}
${itemLines.length > 0 ? `\nItems:\n${itemLines.join('\n')}` : ''}

We'll send you another email when your order ships.

You can track your order status in your account dashboard.

Thank you for shopping with Magnateks Store!

Best regards,
The Magnateks Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #FF6B35;">Thank you for your order!</h2>
        <p>Hello ${firstName},</p>
        <p>We've received your order and are processing it now.</p>
        <div style="background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px;">
          <p><strong>Order Number:</strong> ${orderNumber}</p>
          <p><strong>Total Amount:</strong> GHS ${total.toFixed(2)}</p>
        </div>
        ${
          items.length > 0
            ? `
              <h3 style="margin: 24px 0 12px; color: #111;">Items Ordered</h3>
              <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
                ${itemRowsHtml}
              </table>
            `
            : ''
        }
        <p>We'll send you another email when your order ships.</p>
        <p>
          You can track your order status in your account dashboard:
          <a href="${frontendUrl}/orders" style="color:#FF6B35;text-decoration:none;">View Orders</a>
        </p>
        <p style="margin-top: 30px;">Best regards,<br>The Magnateks Team</p>
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async (
  email: string,
  firstName: string,
  resetUrl: string
): Promise<void> => {
  await sendEmail({
    to: email,
    subject: 'Password Reset Request',
    text: `Hello ${firstName},

You requested to reset your password.

Click the link below to reset your password:
${resetUrl}

This link will expire in 1 hour.

If you didn't request this, please ignore this email.

Best regards,
The Magnateks Team`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #FF6B35;">Password Reset Request</h2>
        <p>Hello ${firstName},</p>
        <p>You requested to reset your password.</p>
        <p style="margin: 30px 0;">
          <a href="${resetUrl}"
             style="background: #FF6B35; color: white; padding: 12px 30px;
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Reset Password
          </a>
        </p>
        <p><small>Or copy and paste this link: ${resetUrl}</small></p>
        <p><strong>This link will expire in 1 hour.</strong></p>
        <p>If you didn't request this, please ignore this email.</p>
        <p style="margin-top: 30px;">Best regards,<br>The Magnateks Team</p>
      </div>
    `,
  });
};

export const sendOrderShippedEmail = async (
  email: string,
  firstName: string,
  orderNumber: string,
  trackingNumber: string
): Promise<void> => {
  const template = emailTemplates.shipping(firstName, orderNumber, trackingNumber);

  await sendEmail({
    to: email,
    subject: template.subject,
    text: `Hello ${firstName}, your order #${orderNumber} has been shipped. Tracking number: ${trackingNumber}.`,
    html: template.html,
  });
};

export const sendOrderDeliveredEmail = async (
  email: string,
  firstName: string,
  orderNumber: string
): Promise<void> => {
  const template = emailTemplates.delivered(firstName, orderNumber);

  await sendEmail({
    to: email,
    subject: template.subject,
    text: `Hello ${firstName}, your order #${orderNumber} has been delivered.`,
    html: template.html,
  });
};

export const sendNewsletterEmail = async (
  email: string,
  title: string,
  content: string,
  ctaText: string,
  ctaUrl: string
): Promise<void> => {
  const template = emailTemplates.newsletter(title, content, ctaText, ctaUrl);

  await sendEmail({
    to: email,
    subject: template.subject,
    text: title,
    html: template.html,
  });
};
