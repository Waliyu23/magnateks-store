'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { getProductStockLimit } from '@/lib/cart';
import { getPrimaryProductImage } from '@/lib/media';
import { type CartItem as CartItemType } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface CartItemProps {
  item: CartItemType;
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
}

export function CartItem({ item, onIncrease, onDecrease, onRemove }: CartItemProps) {
  const price = item.variant?.price ?? item.product.price;
  const stockLimit = getProductStockLimit(item.product, item.variant?.sku);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex gap-4">
        <Link href={`/products/${item.product.slug}`} className="shrink-0">
          <div className="relative h-20 w-20 overflow-hidden rounded-lg bg-gray-100">
            <Image
              src={getPrimaryProductImage(item.product.images)}
              alt={item.product.name}
              fill
              className="object-cover"
            />
          </div>
        </Link>

        <div className="min-w-0 flex-1">
          <Link href={`/products/${item.product.slug}`} className="line-clamp-2 font-medium text-gray-900">
            {item.product.name}
          </Link>
          <p className="mt-1 text-sm text-gray-600">{formatCurrency(price)} each</p>

          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center rounded-md border border-gray-300">
              <button
                type="button"
                onClick={onDecrease}
                className="px-2 py-1 hover:bg-gray-100"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="px-3 py-1 text-sm font-semibold">{item.quantity}</span>
              <button
                type="button"
                onClick={onIncrease}
                disabled={item.quantity >= stockLimit}
                className="px-2 py-1 hover:bg-gray-100 disabled:opacity-50"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <p className="font-semibold text-gray-900">{formatCurrency(price * item.quantity)}</p>
              <button
                type="button"
                onClick={onRemove}
                className="rounded-md p-1 text-red-600 hover:bg-red-50"
                aria-label="Remove item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartItem;
