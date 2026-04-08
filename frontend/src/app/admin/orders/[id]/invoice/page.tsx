'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Printer } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import apiClient from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';

interface InvoiceOrder {
  _id: string;
  orderNumber: string;
  createdAt: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  user?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  shippingAddress: {
    fullName: string;
    phone: string;
    street: string;
    city: string;
    region: string;
  };
}

interface OrderResponse {
  success: boolean;
  data: {
    order: InvoiceOrder;
  };
}

export default function AdminInvoicePage() {
  const params = useParams();
  const orderId = params.id as string;

  const { data: order, isLoading } = useQuery({
    queryKey: ['admin-order-invoice', orderId],
    queryFn: async () => {
      const response = await apiClient.get<OrderResponse>(`/admin/orders/${orderId}`);
      return response.data.data.order;
    },
    enabled: Boolean(orderId),
  });

  if (isLoading) return <div className="p-6 text-sm text-gray-600">Loading invoice...</div>;
  if (!order) return <div className="p-6 text-sm text-gray-600">Order not found.</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      <div className="print:hidden">
        <div className="flex items-center justify-between">
          <Link href={`/admin/orders/${order._id}`} className="inline-flex items-center gap-2 text-sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Order
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
          >
            <Printer className="h-4 w-4" />
            Print Invoice
          </button>
        </div>
      </div>

      <section className="rounded-lg border border-gray-200 bg-white p-8">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Invoice</h1>
            <p className="text-sm text-gray-600">Order #{order.orderNumber}</p>
          </div>
          <div className="text-right text-sm">
            <p className="font-semibold text-gray-900">Magnateks Store</p>
            <p className="text-gray-600">support@magnateks.store</p>
          </div>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">Bill To</h2>
            <p className="font-medium text-gray-900">{order.shippingAddress.fullName}</p>
            <p className="text-sm text-gray-700">{order.shippingAddress.phone}</p>
            <p className="text-sm text-gray-700">{order.shippingAddress.street}</p>
            <p className="text-sm text-gray-700">
              {order.shippingAddress.city}, {order.shippingAddress.region}
            </p>
          </div>
          <div className="text-sm">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">Order Details</h2>
            <p className="text-gray-700">
              <span className="font-medium text-gray-900">Date:</span>{' '}
              {new Date(order.createdAt).toLocaleDateString('en-GH')}
            </p>
            <p className="text-gray-700">
              <span className="font-medium text-gray-900">Payment Method:</span>{' '}
              {order.paymentMethod.replace(/_/g, ' ')}
            </p>
            <p className="text-gray-700">
              <span className="font-medium text-gray-900">Payment Status:</span> {order.paymentStatus}
            </p>
          </div>
        </div>

        <table className="mb-6 min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                Item
              </th>
              <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                Qty
              </th>
              <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                Price
              </th>
              <th className="px-4 py-2 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {order.items.map((item, index) => (
              <tr key={`${item.name}-${index}`}>
                <td className="px-4 py-3 text-sm text-gray-900">{item.name}</td>
                <td className="px-4 py-3 text-right text-sm text-gray-700">{item.quantity}</td>
                <td className="px-4 py-3 text-right text-sm text-gray-700">{formatCurrency(item.price)}</td>
                <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                  {formatCurrency(item.price * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto w-full max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-medium text-gray-900">{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Shipping</span>
            <span className="font-medium text-gray-900">{formatCurrency(order.shippingCost)}</span>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-semibold">
            <span className="text-gray-900">Total</span>
            <span className="text-primary-600">{formatCurrency(order.total)}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
