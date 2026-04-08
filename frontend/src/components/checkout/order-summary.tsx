'use client';
/* eslint-disable @next/next/no-img-element */

import { formatCurrency } from '@/lib/utils';
import { getPrimaryProductImage } from '@/lib/media';
import { useCartStore } from '@/store/cart-store';

interface OrderSummaryProps {
  region?: string;
}

const calculateShippingCost = (region?: string): number => {
  if (!region) {
    return 15;
  }

  const shippingRates: Record<string, number> = {
    'Greater Accra': 15,
    Ashanti: 25,
    Western: 30,
    Eastern: 25,
    Central: 25,
    Northern: 40,
    'Upper East': 45,
    'Upper West': 45,
    Volta: 30,
    Bono: 35,
    'Bono East': 35,
    Ahafo: 35,
    Savannah: 40,
    'North East': 45,
    Oti: 35,
  };

  return shippingRates[region] || 30;
};

export function OrderSummary({ region }: OrderSummaryProps) {
  const items = useCartStore((state) => state.items);
  const getTotal = useCartStore((state) => state.getTotal);

  const subtotal = getTotal();
  const shippingCost = calculateShippingCost(region);
  const orderTotal = subtotal + shippingCost;

  return (
    <div className="sticky top-6 rounded-lg bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-lg font-semibold text-gray-900">Order Summary</h3>

      <div className="mb-4 space-y-3">
        {items.map((item) => {
          const itemKey = `${item.product._id}-${item.variant?.sku || 'default'}`;
          const lineTotal = item.product.price * item.quantity;

          return (
            <div key={itemKey} className="flex gap-3">
              <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                <img
                  src={getPrimaryProductImage(item.product.images)}
                  alt={item.product.name}
                  className="h-full w-full object-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = '/images/logo.svg';
                  }}
                />
                <div className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-xs font-semibold text-white">
                  {item.quantity}
                </div>
              </div>
              <div className="flex-1">
                <h4 className="line-clamp-2 text-sm font-medium text-gray-900">{item.product.name}</h4>
                <p className="mt-1 text-sm font-semibold text-primary-600">{formatCurrency(lineTotal)}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-gray-200 pt-4">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
        </div>
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-gray-600">Shipping</span>
          <span className="font-medium text-gray-900">{formatCurrency(shippingCost)}</span>
        </div>
        <div className="mt-4 flex justify-between border-t border-gray-200 pt-4">
          <span className="text-base font-semibold text-gray-900">Total</span>
          <span className="text-lg font-bold text-primary-600">{formatCurrency(orderTotal)}</span>
        </div>
      </div>

      <div className="mt-6 space-y-2 border-t border-gray-200 pt-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="text-green-500">✓</span>
          <span>Secure Checkout</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="text-blue-500">✓</span>
          <span>Multiple Payment Options</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="text-orange-500">✓</span>
          <span>Fast Delivery</span>
        </div>
      </div>
    </div>
  );
}

export default OrderSummary;
