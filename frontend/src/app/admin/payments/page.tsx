'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import apiClient from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';

interface PaymentOrder {
  _id: string;
  orderNumber: string;
  createdAt: string;
  total: number;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod: string;
  transactionRef?: string;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

interface OrdersResponse {
  success: boolean;
  data: {
    orders: PaymentOrder[];
  };
}

const paymentStatuses = ['all', 'pending', 'paid', 'failed', 'refunded'] as const;
const EMPTY_ORDERS: PaymentOrder[] = [];

export default function AdminPaymentsPage() {
  const [paymentStatus, setPaymentStatus] = useState<(typeof paymentStatuses)[number]>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-payments-orders', paymentStatus],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('limit', '100');
      params.append('sort', '-createdAt');
      if (paymentStatus !== 'all') params.append('paymentStatus', paymentStatus);

      const response = await apiClient.get<OrdersResponse>(`/admin/orders?${params.toString()}`);
      return response.data.data.orders;
    },
  });

  const orders = data ?? EMPTY_ORDERS;

  const summary = useMemo(() => {
    return orders.reduce(
      (acc, order) => {
        acc.total += order.total;
        acc.count += 1;
        acc[order.paymentStatus] += 1;
        return acc;
      },
      { total: 0, count: 0, pending: 0, paid: 0, failed: 0, refunded: 0 }
    );
  }, [orders]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="mt-1 text-sm text-gray-600">Monitor payment states and transaction references.</p>
        </div>

        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value as (typeof paymentStatuses)[number])}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
        >
          {paymentStatuses.map((status) => (
            <option key={status} value={status}>
              {status === 'all' ? 'All statuses' : status}
            </option>
          ))}
        </select>
      </header>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Transactions</p>
          <p className="mt-1 text-xl font-semibold text-gray-900">{summary.count}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Paid</p>
          <p className="mt-1 text-xl font-semibold text-green-600">{summary.paid}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Pending</p>
          <p className="mt-1 text-xl font-semibold text-yellow-600">{summary.pending}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Failed</p>
          <p className="mt-1 text-xl font-semibold text-red-600">{summary.failed}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Revenue</p>
          <p className="mt-1 text-xl font-semibold text-gray-900">{formatCurrency(summary.total)}</p>
        </div>
      </section>

      <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Order</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Customer</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Method</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Status</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">Reference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-600">
                  Loading payments...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-600">
                  No payment records found.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order._id}>
                  <td className="px-4 py-3 text-sm text-gray-900">#{order.orderNumber}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">
                    {order.user?.firstName} {order.user?.lastName}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900">{formatCurrency(order.total)}</td>
                  <td className="px-4 py-3 text-sm capitalize text-gray-700">{order.paymentMethod.replace('_', ' ')}</td>
                  <td className="px-4 py-3 text-sm">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                        order.paymentStatus === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : order.paymentStatus === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : order.paymentStatus === 'refunded'
                          ? 'bg-gray-200 text-gray-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td className="max-w-[180px] truncate px-4 py-3 text-xs font-mono text-gray-600">
                    {order.transactionRef || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
