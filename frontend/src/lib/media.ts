const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');
const PLACEHOLDER_PATHS = new Set(['/images/logo.svg', '/placeholder.png', '/images/placeholder.png']);

const isAbsoluteUrl = (value: string): boolean => /^https?:\/\//i.test(value);
const normalizeSlashes = (value: string): string => value.replace(/\\/g, '/');

const normalizeRelativePath = (value: string): string => {
  let normalized = normalizeSlashes(value.trim());

  if (normalized.startsWith('uploads/')) {
    normalized = `/${normalized}`;
  }

  if (normalized.startsWith('/api/uploads/')) {
    normalized = normalized.replace(/^\/api/, '');
  }

  if (!normalized.startsWith('/')) {
    normalized = `/${normalized}`;
  }

  return normalized;
};

const normalizeAbsoluteUrl = (value: string): string => {
  const normalized = normalizeSlashes(value.trim());

  try {
    const parsed = new URL(normalized);
    if (parsed.pathname.startsWith('/api/uploads/')) {
      parsed.pathname = parsed.pathname.replace(/^\/api/, '');
      return parsed.toString();
    }
  } catch {
    // Fall through to return as-is when URL parsing fails.
  }

  return normalized;
};

const extractPath = (value: string): string => {
  if (value.startsWith('http://') || value.startsWith('https://')) {
    try {
      return new URL(value).pathname;
    } catch {
      return value;
    }
  }

  return value;
};

const isPlaceholderUrl = (value: string): boolean => {
  const path = extractPath(value);
  return PLACEHOLDER_PATHS.has(path);
};

export const resolveMediaUrl = (rawUrl?: string | null): string => {
  if (!rawUrl || rawUrl.trim().length === 0) {
    return '/images/logo.svg';
  }

  const url = rawUrl.trim();

  if (isAbsoluteUrl(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return normalizeAbsoluteUrl(url);
  }

  const normalizedPath = normalizeRelativePath(url);
  if (PLACEHOLDER_PATHS.has(normalizedPath)) {
    return normalizedPath;
  }

  return `${BACKEND_ORIGIN}${normalizedPath}`;
};

export const getPrimaryProductImage = (
  images?: Array<{ url?: string; isPrimary?: boolean } | string> | null
): string => {
  if (!images || images.length === 0) {
    return '/images/logo.svg';
  }

  const explicitPrimary = images.find((image) => {
    return typeof image !== 'string' && image?.isPrimary && typeof image.url === 'string';
  });

  const fallback = explicitPrimary || images[0];
  const firstUrl = typeof fallback === 'string' ? fallback : fallback?.url;

  return resolveMediaUrl(firstUrl);
};

type ProductLike = {
  images?: Array<{ url?: string } | string> | null;
};

type OrderItemLike = {
  image?: string | null;
  product?: string | ProductLike | null;
};

const isProductLike = (value: unknown): value is ProductLike => {
  return typeof value === 'object' && value !== null;
};

export const getOrderItemImage = (item: OrderItemLike): string => {
  const productCandidate =
    isProductLike(item.product) && item.product.images && item.product.images.length > 0
      ? getPrimaryProductImage(item.product.images)
      : '';

  if (productCandidate && !isPlaceholderUrl(productCandidate)) {
    return productCandidate;
  }

  if (item.image && item.image.trim().length > 0) {
    const resolved = resolveMediaUrl(item.image);
    if (!isPlaceholderUrl(resolved)) {
      return resolved;
    }
  }

  if (productCandidate) {
    return productCandidate;
  }

  return '/images/logo.svg';
};
