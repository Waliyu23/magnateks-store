'use client';
/* eslint-disable @next/next/no-img-element */

import { useQuery } from '@tanstack/react-query';
import { Loader2, Package } from 'lucide-react';
import Link from 'next/link';
import apiClient from '@/lib/api-client';
import { getOrderItemImage } from '@/lib/media';
import { formatCurrency } from '@/lib/utils';
import type { Order, OrderStatus, OrdersResponseData } from '@/types/order';

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  refunded: 'bg-gray-100 text-gray-800',
};

interface OrdersApiResponse {
  success: boolean;
  data: OrdersResponseData;
}

export default function OrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: async (): Promise<Order[]> => {
      const response = await apiClient.get<OrdersApiResponse>('/orders');
      return response.data.data.orders;
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="py-12 text-center">
        <Package className="mx-auto h-16 w-16 text-gray-400" />
        <h3 className="mt-4 text-lg font-semibold text-gray-900">No orders yet</h3>
        <p className="mt-2 text-gray-600">Start shopping to see your orders here.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-md bg-primary-500 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-600"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-gray-900">My Orders</h1>

      <div className="space-y-4">
        {data.map((order) => (
          <Link
            key={order._id}
            href={`/orders/${order._id}`}
            className="block rounded-lg border border-gray-200 bg-white p-6 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold text-gray-900">Order #{order.orderNumber}</h3>
                  <span
                    className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                      statusColors[order.orderStatus]
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  Placed on{' '}
                  {new Date(order.createdAt).toLocaleDateString('en-GH', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>

                <div className="mt-4 flex gap-2">
                  {order.items.slice(0, 3).map((item, index) => (
                    <div
                      key={`${item.name}-${index}`}
                      className="h-16 w-16 overflow-hidden rounded-md border border-gray-200"
                    >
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
                  ))}
                  {order.items.length > 3 && (
                    <div className="flex h-16 w-16 items-center justify-center rounded-md border border-gray-200 bg-gray-50">
                      <span className="text-sm font-medium text-gray-600">+{order.items.length - 3}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="text-right">
                <p className="text-lg font-semibold text-primary-600">{formatCurrency(order.total)}</p>
                <p className="mt-1 text-sm text-gray-600">{order.items.length} items</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
