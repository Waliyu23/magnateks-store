'use client';
/* eslint-disable @next/next/no-img-element */

import axios from 'axios';
import { useMutation } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';
import { PAYMENT_METHOD_LABELS, PAYMENT_METHODS, type PaymentMethod } from '@/lib/constants';
import { getPrimaryProductImage } from '@/lib/media';
import { formatCurrency } from '@/lib/utils';
import { useCartStore } from '@/store/cart-store';
import type { ShippingFormData } from './shipping-form';

interface CheckoutReviewProps {
  shippingData: ShippingFormData;
  paymentMethod: PaymentMethod;
  onBack: () => void;
}

interface CreateOrderResponse {
  success: boolean;
  message?: string;
  data: {
    order: {
      _id: string;
    };
    payment?: {
      paymentUrl: string;
      reference: string;
    } | null;
  };
}

const calculateShippingCost = (region: string): number => {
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

export function CheckoutForm({ shippingData, paymentMethod, onBack }: CheckoutReviewProps) {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const getTotal = useCartStore((state) => state.getTotal);
  const clearCart = useCartStore((state) => state.clearCart);

  const subtotal = getTotal();
  const shippingCost = useMemo(
    () => calculateShippingCost(shippingData.region),
    [shippingData.region]
  );
  const orderTotal = subtotal + shippingCost;

  const createOrderMutation = useMutation({
    mutationFn: async (): Promise<CreateOrderResponse> => {
      const paymentGateway =
        paymentMethod === PAYMENT_METHODS.COD
          ? undefined
          : paymentMethod === PAYMENT_METHODS.CARD
            ? 'paystack'
            : 'flutterwave';

      const response = await apiClient.post<CreateOrderResponse>('/orders', {
        shippingAddress: shippingData,
        paymentMethod,
        items: items.map((item) => ({
          productId: item.product._id,
          quantity: item.quantity,
          ...(item.variant
            ? {
                variant: {
                  size: item.variant.size,
                  color: item.variant.color,
                  sku: item.variant.sku,
                },
              }
            : {}),
        })),
        ...(paymentGateway ? { paymentGateway } : {}),
      });
      return response.data;
    },
    onSuccess: (response) => {
      clearCart();

      const paymentUrl = response.data.payment?.paymentUrl;
      if (paymentUrl) {
        window.location.href = paymentUrl;
        return;
      }

      router.push(`/checkout/confirmation?order=${response.data.order._id}`);
    },
    onError: (error: unknown) => {
      const apiMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(apiMessage || 'Failed to create order');
    },
  });

  const handlePlaceOrder = () => {
    createOrderMutation.mutate();
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold text-gray-900">Review Your Order</h2>

      <div className="mb-6 rounded-lg border border-gray-200 p-6">
        <h3 className="mb-2 text-lg font-semibold text-gray-900">Shipping Address</h3>
        <div className="space-y-1 text-sm text-gray-600">
          <p className="font-medium text-gray-900">{shippingData.fullName}</p>
          <p>{shippingData.phone}</p>
          <p>{shippingData.street}</p>
          <p>
            {shippingData.city}, {shippingData.region}
          </p>
        </div>
      </div>

      <div className="mb-6 rounded-lg border border-gray-200 p-6">
        <h3 className="mb-2 text-lg font-semibold text-gray-900">Payment Method</h3>
        <p className="text-sm text-gray-600">{PAYMENT_METHOD_LABELS[paymentMethod]}</p>
      </div>

      <div className="mb-6 rounded-lg border border-gray-200 p-6">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Order Items</h3>
        <div className="space-y-4">
          {items.map((item) => {
            const itemKey = `${item.product._id}-${item.variant?.sku || 'default'}`;
            const lineTotal = item.product.price * item.quantity;

            return (
              <div key={itemKey} className="flex gap-4">
                <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                  <img
                    src={getPrimaryProductImage(item.product.images)}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.onerror = null;
                      event.currentTarget.src = '/images/logo.svg';
                    }}
                  />
                </div>
                <div className="flex flex-1 flex-col">
                  <h4 className="text-sm font-medium text-gray-900">{item.product.name}</h4>
                  <p className="mt-1 text-sm text-gray-500">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-medium text-gray-900">{formatCurrency(lineTotal)}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 space-y-2 border-t border-gray-200 pt-4">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium text-gray-900">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Shipping</span>
            <span className="font-medium text-gray-900">{formatCurrency(shippingCost)}</span>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-semibold">
            <span className="text-gray-900">Total</span>
            <span className="text-primary-600">{formatCurrency(orderTotal)}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={createOrderMutation.isPending}
          className="rounded-md border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handlePlaceOrder}
          disabled={createOrderMutation.isPending}
          className="flex items-center gap-2 rounded-md bg-primary-500 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {createOrderMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {createOrderMutation.isPending ? 'Processing...' : 'Place Order'}
        </button>
      </div>

      <p className="mt-6 text-center text-xs text-gray-500">
        By placing this order, you agree to our{' '}
        <Link href="/terms" className="text-primary-600 hover:text-primary-700">
          Terms and Conditions
        </Link>{' '}
        and{' '}
        <Link href="/privacy" className="text-primary-600 hover:text-primary-700">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}

export default CheckoutForm;
