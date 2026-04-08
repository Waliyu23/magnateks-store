export const PAYMENT_METHODS = {
  MTN_MOMO: 'mtn_momo',
  VODAFONE_CASH: 'vodafone_cash',
  AIRTEL_TIGO: 'airtel_tigo',
  CARD: 'card',
  COD: 'cod',
} as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[keyof typeof PAYMENT_METHODS];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  [PAYMENT_METHODS.MTN_MOMO]: 'MTN Mobile Money',
  [PAYMENT_METHODS.VODAFONE_CASH]: 'Vodafone Cash',
  [PAYMENT_METHODS.AIRTEL_TIGO]: 'AirtelTigo Money',
  [PAYMENT_METHODS.CARD]: 'Credit/Debit Card',
  [PAYMENT_METHODS.COD]: 'Cash on Delivery',
};

export const GHANA_REGIONS = [
  'Greater Accra',
  'Ashanti',
  'Western',
  'Eastern',
  'Central',
  'Northern',
  'Upper East',
  'Upper West',
  'Volta',
  'Bono',
  'Bono East',
  'Ahafo',
  'Savannah',
  'North East',
  'Oti',
] as const;

export type GhanaRegion = (typeof GHANA_REGIONS)[number];
