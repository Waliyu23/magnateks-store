'use client';

import { useMemo } from 'react';
import { useCartStore } from '@/store/cart-store';
import type { CartItem, Product } from '@/types';

export function useCart() {
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const getItem = useCartStore((state) => state.getItem);

  const itemCount = useMemo(
    () => items.reduce((total, item) => total + item.quantity, 0),
    [items]
  );

  const total = useMemo(
    () =>
      items.reduce((sum, item) => {
        const unitPrice = item.variant?.price ?? item.product.price;
        return sum + unitPrice * item.quantity;
      }, 0),
    [items]
  );

  const addProduct = (
    product: Product,
    quantity = 1,
    variant?: CartItem['variant']
  ): void => {
    addItem(product, quantity, variant);
  };

  return {
    items,
    itemCount,
    total,
    addItem: addProduct,
    removeItem,
    updateQuantity,
    clearCart,
    getItem,
  };
}

export default useCart;
