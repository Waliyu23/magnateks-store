'use client';
/* eslint-disable @next/next/no-img-element */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { CheckCircle, Clock, Loader2, Package, Truck, XCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';
import { getOrderItemImage } from '@/lib/media';
import { formatCurrency } from '@/lib/utils';
import type { Order, OrderStatus, OrderStatusHistory } from '@/types/order';

const statusIcons: Record<OrderStatus, LucideIcon> = {
  pending: Clock,
  processing: Package,
  shipped: Truck,
  delivered: CheckCircle,
  cancelled: XCircle,
  refunded: XCircle,
};

const statusColors: Record<OrderStatus, string> = {
  pending: 'text-yellow-600',
  processing: 'text-blue-600',
  shipped: 'text-purple-600',
  delivered: 'text-green-600',
  cancelled: 'text-red-600',
  refunded: 'text-gray-600',
};

interface OrderApiResponse {
  success: boolean;
  data: {
    order: Order;
  };
}

export default function OrderDetailPage() {
  const params = useParams<{ orderId: string }>();
  const queryClient = useQueryClient();

  const rawOrderId = params.orderId;
  const orderId = Array.isArray(rawOrderId) ? rawOrderId[0] : rawOrderId;

  const { data, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: async (): Promise<Order> => {
      const response = await apiClient.get<OrderApiResponse>(`/orders/${orderId}`);
      return response.data.data.order;
    },
    enabled: Boolean(orderId),
  });

  const cancelOrderMutation = useMutation({
    mutationFn: async () => {
      await apiClient.put(`/orders/${orderId}/cancel`);
    },
    onSuccess: () => {
      toast.success('Order cancelled successfully');
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error: unknown) => {
      const apiMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(apiMessage || 'Failed to cancel order');
    },
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!data) {
    return <div>Order not found</div>;
  }

  const canCancel = ['pending', 'processing'].includes(data.orderStatus);

  const statusHistory: OrderStatusHistory[] =
    data.statusHistory.length > 0
      ? data.statusHistory
      : [{ status: data.orderStatus, date: data.createdAt }];

  return (
    <div>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <Link href="/orders" className="text-sm text-primary-600 hover:text-primary-700">
            ← Back to Orders
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">Order #{data.orderNumber}</h1>
          <p className="mt-1 text-sm text-gray-600">
            Placed on{' '}
            {new Date(data.createdAt).toLocaleDateString('en-GH', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </p>
        </div>

        {canCancel && (
          <button
            onClick={() => cancelOrderMutation.mutate()}
            disabled={cancelOrderMutation.isPending}
            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            {cancelOrderMutation.isPending ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      <div className="mb-8 rounded-lg bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Order Status</h2>

        <div className="space-y-4">
          {statusHistory.map((history, index) => {
            const Icon = statusIcons[history.status];
            const isLatest = index === statusHistory.length - 1;

            return (
              <div key={`${history.status}-${history.date}-${index}`} className="flex gap-4">
                <div
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                    isLatest ? 'bg-primary-100' : 'bg-gray-100'
                  }`}
                >
                  <Icon
                    className={`h-6 w-6 ${
                      isLatest ? statusColors[history.status] : 'text-gray-500'
                    }`}
                  />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium capitalize text-gray-900">{history.status}</h3>
                  <p className="text-sm text-gray-600">
                    {new Date(history.date).toLocaleDateString('en-GH', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  {history.note && <p className="mt-1 text-sm text-gray-600">{history.note}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Items</h2>

            <div className="space-y-4">
              {data.items.map((item, index) => (
                <div key={`${item.name}-${index}`} className="flex gap-4">
                  <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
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
                    <h3 className="font-medium text-gray-900">{item.name}</h3>
                    {item.variant && (
                      <p className="text-sm text-gray-600">
                        {item.variant.size ? `Size: ${item.variant.size}` : ''}
                        {item.variant.size && item.variant.color ? ' • ' : ''}
                        {item.variant.color ? `Color: ${item.variant.color}` : ''}
                      </p>
                    )}
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-gray-900">{formatCurrency(item.price * item.quantity)}</p>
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
        </div>

        <div className="space-y-6">
          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h3 className="mb-3 font-semibold text-gray-900">Shipping Address</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p className="font-medium text-gray-900">{data.shippingAddress.fullName}</p>
              <p>{data.shippingAddress.phone}</p>
              <p>{data.shippingAddress.street}</p>
              <p>
                {data.shippingAddress.city}, {data.shippingAddress.region}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow-sm">
            <h3 className="mb-3 font-semibold text-gray-900">Payment Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Method</span>
                <span className="font-medium capitalize text-gray-900">
                  {data.paymentMethod.replace('_', ' ')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status</span>
                <span
                  className={`font-medium capitalize ${
                    data.paymentStatus === 'paid' ? 'text-green-600' : 'text-yellow-600'
                  }`}
                >
                  {data.paymentStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
