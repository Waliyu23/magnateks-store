import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface CartSummaryProps {
  subtotal: number;
  shippingFee?: number;
  freeShippingThreshold?: number;
  checkoutHref?: string;
}

export function CartSummary({
  subtotal,
  shippingFee = 20,
  freeShippingThreshold = 200,
  checkoutHref = '/checkout',
}: CartSummaryProps) {
  const shipping = subtotal >= freeShippingThreshold ? 0 : shippingFee;
  const total = subtotal + shipping;

  return (
    <aside className="rounded-xl border border-gray-200 bg-white p-5">
      <h2 className="text-lg font-semibold text-gray-900">Order Summary</h2>

      <div className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between text-gray-600">
          <span>Subtotal</span>
          <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between text-gray-600">
          <span>Shipping</span>
          <span className="font-medium text-gray-900">
            {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
          </span>
        </div>
        <div className="border-t border-gray-200 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-base font-semibold text-gray-900">Total</span>
            <span className="text-xl font-bold text-gray-900">{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      <Link
        href={checkoutHref}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 py-3 font-semibold text-white hover:bg-primary-600"
      >
        Proceed to Checkout
        <ArrowRight className="h-4 w-4" />
      </Link>

      {shipping > 0 ? (
        <p className="mt-3 text-xs text-gray-600">
          Add {formatCurrency(freeShippingThreshold - subtotal)} more for free delivery.
        </p>
      ) : null}
    </aside>
  );
}

export default CartSummary;
