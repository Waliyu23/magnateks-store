import type { Product } from '@/types';

export const getProductStockLimit = (product: Product, variantSku?: string): number => {
  if (variantSku && Array.isArray(product.variants) && product.variants.length > 0) {
    const matchingVariant = product.variants.find((variant) => variant.sku === variantSku);
    if (matchingVariant && Number.isFinite(matchingVariant.stock)) {
      return Math.max(0, matchingVariant.stock);
    }
  }

  return Number.isFinite(product.stock) ? Math.max(0, product.stock) : 0;
};

