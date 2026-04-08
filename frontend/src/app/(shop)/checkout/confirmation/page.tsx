'use client';
/* eslint-disable @next/next/no-img-element */

import { useQuery } from '@tanstack/react-query';
import { CheckCircle, Mail, Package, Phone, Truck } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import apiClient from '@/lib/api-client';
import { getOrderItemImage } from '@/lib/media';
import { formatCurrency } from '@/lib/utils';
import type { Order } from '@/types/order';

interface OrderResponse {
  success: boolean;
  data: {
    order: Order;
  };
}

export default function OrderConfirmationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order');

  const { data, isLoading } = useQuery({
    queryKey: ['order-confirmation', orderId],
    queryFn: async (): Promise<Order> => {
      const response = await apiClient.get<OrderResponse>(`/orders/${orderId}`);
      return response.data.data.order;
    },
    enabled: Boolean(orderId),
  });

  useEffect(() => {
    if (!orderId) {
      router.push('/');
    }
  }, [orderId, router]);

  if (!orderId) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-primary-500" />
          <p className="mt-4 text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg bg-white p-8 text-center shadow-sm">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
          <h1 className="mt-4 text-3xl font-bold text-gray-900">Order Confirmed</h1>
          <p className="mt-2 text-lg text-gray-600">
            Thank you for your order. We will send you a confirmation email shortly.
          </p>
          <div className="mt-6 inline-flex items-center rounded-full bg-green-100 px-4 py-2">
            <span className="text-sm font-medium text-green-800">Order #{data.orderNumber}</span>
          </div>
        </div>

        <div className="mt-8 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-gray-900">Order Details</h2>

          <div className="mb-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-green-100">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Order Placed</h3>
                <p className="text-sm text-gray-600">
                  {new Date(data.createdAt).toLocaleDateString('en-GH', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gray-100">
                <Package className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Processing</h3>
                <p className="text-sm text-gray-600">Your order is being prepared</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gray-100">
                <Truck className="h-6 w-6 text-gray-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">On the way</h3>
                <p className="text-sm text-gray-600">Estimated delivery: 3-5 business days</p>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h3 className="mb-4 font-semibold text-gray-900">Items</h3>
            <div className="space-y-4">
              {data.items.map((item, index) => (
                <div key={`${item.name}-${index}`} className="flex gap-4">
                  <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                    <img
                      src={getOrderItemImage(item)}
                      alt={item.name}
                      className="h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = '/images/logo.svg';
                      }}
                    />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                  </div>
                  <p className="font-medium text-gray-900">{formatCurrency(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-2 border-t border-gray-200 pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium">{formatCurrency(data.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Shipping</span>
                <span className="font-medium">{formatCurrency(data.shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-semibold">
                <span>Total</span>
                <span className="text-primary-600">{formatCurrency(data.total)}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-gray-200 pt-6">
            <h3 className="mb-2 font-semibold text-gray-900">Shipping Address</h3>
            <div className="text-sm text-gray-600">
              <p className="font-medium text-gray-900">{data.shippingAddress.fullName}</p>
              <p>{data.shippingAddress.phone}</p>
              <p>{data.shippingAddress.street}</p>
              <p>
                {data.shippingAddress.city}, {data.shippingAddress.region}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-lg bg-blue-50 p-6">
          <h3 className="mb-4 font-semibold text-gray-900">Need Help?</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-blue-600" />
              <span>support@magnateks.store</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-blue-600" />
              <span>+233 24 123 4567</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex gap-4">
          <Link
            href="/orders"
            className="flex-1 rounded-md bg-primary-500 px-6 py-3 text-center text-sm font-semibold text-white hover:bg-primary-600"
          >
            View All Orders
          </Link>
          <Link
            href="/"
            className="flex-1 rounded-md border border-gray-300 bg-white px-6 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
