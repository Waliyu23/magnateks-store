interface TemplateResult {
  subject: string;
  html: string;
}

const BRAND = 'Magnateks Store';
const getFrontendUrl = (): string => process.env.FRONTEND_URL || 'https://magnateks.store';

const wrapTemplate = (title: string, content: string, accentColor: string): string => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:20px;background:#f5f5f5;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;overflow:hidden;">
          <tr>
            <td style="padding:28px;background:${accentColor};text-align:center;">
              <h1 style="margin:0;color:#fff;font-size:26px;">${title}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;color:#333;line-height:1.6;">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="padding:22px;background:#f9f9f9;border-top:1px solid #eee;text-align:center;">
              <p style="margin:0;font-size:12px;color:#888;">© ${new Date().getFullYear()} ${BRAND}. All rights reserved.</p>
              <p style="margin:8px 0 0;font-size:12px;color:#888;">Accra, Ghana | support@magnateks.store</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

export const emailTemplates = {
  welcome: (firstName: string): TemplateResult => ({
    subject: 'Welcome to Magnateks Store',
    html: wrapTemplate(
      'Welcome to Magnateks! 🎉',
      `
      <h2 style="margin-top:0;">Hello ${firstName}!</h2>
      <p>Thanks for joining <strong>${BRAND}</strong>. Your account is now ready.</p>
      <p>You can now browse products, save items, and checkout with Mobile Money or card.</p>
      <p style="margin-top:24px;text-align:center;">
        <a href="${getFrontendUrl()}" style="display:inline-block;background:#FF6B35;color:#fff;text-decoration:none;padding:12px 26px;border-radius:6px;font-weight:bold;">
          Start Shopping
        </a>
      </p>
    `,
      'linear-gradient(135deg, #FF6B35 0%, #F7B801 100%)'
    ),
  }),

  shipping: (firstName: string, orderNumber: string, trackingNumber: string): TemplateResult => ({
    subject: 'Your order has shipped',
    html: wrapTemplate(
      'Your Order Is On The Way 📦',
      `
      <h2 style="margin-top:0;">Hi ${firstName}!</h2>
      <p>Your order <strong>#${orderNumber}</strong> has been shipped.</p>
      <p><strong>Tracking Number:</strong> ${trackingNumber}</p>
      <p>Estimated delivery: 3-5 business days.</p>
      <p style="margin-top:24px;text-align:center;">
        <a href="${getFrontendUrl()}/account/orders" style="display:inline-block;background:#4F46E5;color:#fff;text-decoration:none;padding:12px 26px;border-radius:6px;font-weight:bold;">
          Track Order
        </a>
      </p>
    `,
      'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)'
    ),
  }),

  delivered: (firstName: string, orderNumber: string): TemplateResult => ({
    subject: 'Your order has been delivered',
    html: wrapTemplate(
      'Delivered Successfully ✅',
      `
      <h2 style="margin-top:0;">Hi ${firstName}!</h2>
      <p>Your order <strong>#${orderNumber}</strong> has been delivered.</p>
      <p>We hope you love your purchase. Thank you for shopping with ${BRAND}.</p>
      <p style="margin-top:24px;text-align:center;">
        <a href="${getFrontendUrl()}/account/orders" style="display:inline-block;background:#10B981;color:#fff;text-decoration:none;padding:12px 26px;border-radius:6px;font-weight:bold;">
          View Order
        </a>
      </p>
    `,
      'linear-gradient(135deg, #10B981 0%, #059669 100%)'
    ),
  }),

  newsletter: (title: string, content: string, ctaText: string, ctaUrl: string): TemplateResult => ({
    subject: title,
    html: wrapTemplate(
      title,
      `
      <div>${content}</div>
      <p style="margin-top:24px;text-align:center;">
        <a href="${ctaUrl}" style="display:inline-block;background:#FF6B35;color:#fff;text-decoration:none;padding:12px 26px;border-radius:6px;font-weight:bold;">
          ${ctaText}
        </a>
      </p>
      <p style="font-size:12px;color:#777;text-align:center;margin-top:24px;">
        You are receiving this email because you subscribed to ${BRAND} updates.
      </p>
    `,
      'linear-gradient(135deg, #FF6B35 0%, #F7B801 100%)'
    ),
  }),
};
