'use client';

import { useWishlistStore } from '@/store/wishlist-store';
import type { Product } from '@/types';

export function useWishlist() {
  const products = useWishlistStore((state) => state.products);
  const addProduct = useWishlistStore((state) => state.addProduct);
  const removeProduct = useWishlistStore((state) => state.removeProduct);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist);
  const clearWishlist = useWishlistStore((state) => state.clearWishlist);

  const toggleProduct = (product: Product): boolean => {
    if (isInWishlist(product._id)) {
      removeProduct(product._id);
      return false;
    }
    addProduct(product);
    return true;
  };

  return {
    products,
    count: products.length,
    addProduct,
    removeProduct,
    isInWishlist,
    clearWishlist,
    toggleProduct,
  };
}

export default useWishlist;
