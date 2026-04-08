'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/store/cart-store';
import { formatCurrency } from '@/lib/utils';

export function MiniCart() {
  const items = useCartStore((state) => state.items);
  const total = useCartStore((state) => state.getTotal());

  if (items.length === 0) {
    return (
      <div className="w-72 rounded-lg border border-gray-200 bg-white p-4 shadow-lg">
        <p className="text-sm text-gray-600">Your cart is empty.</p>
        <Link href="/products" className="mt-3 inline-block text-sm font-medium text-primary-600">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="w-80 rounded-lg border border-gray-200 bg-white p-4 shadow-lg">
      <h3 className="text-sm font-semibold text-gray-900">Cart ({items.length})</h3>

      <div className="mt-3 max-h-64 space-y-3 overflow-y-auto">
        {items.slice(0, 4).map((item) => {
          const price = item.variant?.price ?? item.product.price;
          return (
            <div key={`${item.product._id}-${item.variant?.sku || 'default'}`} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-gray-900">{item.product.name}</p>
                <p className="text-xs text-gray-600">
                  {item.quantity} x {formatCurrency(price)}
                </p>
              </div>
              <p className="text-sm font-semibold text-gray-900">{formatCurrency(price * item.quantity)}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 border-t border-gray-200 pt-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Total</span>
          <span className="font-semibold text-gray-900">{formatCurrency(total)}</span>
        </div>
        <Link
          href="/cart"
          className="mt-3 flex items-center justify-center gap-2 rounded-md bg-primary-500 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-600"
        >
          <ShoppingCart className="h-4 w-4" />
          View Cart
        </Link>
      </div>
    </div>
  );
}

export default MiniCart;
