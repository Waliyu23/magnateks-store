'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { getProductStockLimit } from '@/lib/cart';
import { useCartStore } from '@/store/cart-store';
import Link from 'next/link';
import CartItem from './cart-item';
import CartSummary from './cart-summary';

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const items = useCartStore((state) => state.items);
  const getTotal = useCartStore((state) => state.getTotal);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader className="flex-row items-center justify-between">
          <DialogTitle>Shopping Cart</DialogTitle>
          <Link
            href="/cart"
            onClick={() => onOpenChange(false)}
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            View Full Cart
          </Link>
        </DialogHeader>

        {items.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-600">Your cart is empty.</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-3 md:col-span-2">
              {items.map((item) => (
                <CartItem
                  key={`${item.product._id}-${item.variant?.sku || 'default'}`}
                  item={item}
                  onIncrease={() =>
                    updateQuantity(
                      item.product._id,
                      Math.min(
                        item.quantity + 1,
                        getProductStockLimit(item.product, item.variant?.sku)
                      ),
                      item.variant?.sku
                    )
                  }
                  onDecrease={() =>
                    updateQuantity(item.product._id, item.quantity - 1, item.variant?.sku)
                  }
                  onRemove={() => removeItem(item.product._id, item.variant?.sku)}
                />
              ))}
            </div>
            <div>
              <CartSummary subtotal={getTotal()} />
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default CartDrawer;
