const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ghPhoneRegex = /^(?:\+233|233|0)\d{9}$/;
const mongoIdRegex = /^[a-fA-F0-9]{24}$/;
const skuRegex = /^[A-Z0-9_-]{3,64}$/;

export function isEmail(value: string): boolean {
  return emailRegex.test(value.trim());
}

export function isGhanaPhone(value: string): boolean {
  return ghPhoneRegex.test(value.replace(/\s+/g, ''));
}

export function normalizeGhanaPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.startsWith('233')) return `+${digits}`;
  if (digits.startsWith('0')) return `+233${digits.slice(1)}`;
  if (digits.length === 9) return `+233${digits}`;
  return value;
}

export function isStrongPassword(value: string): boolean {
  // At least 8 chars with lower, upper and number.
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(value);
}

export function isMongoId(value: string): boolean {
  return mongoIdRegex.test(value);
}

export function isSku(value: string): boolean {
  return skuRegex.test(value.trim());
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
