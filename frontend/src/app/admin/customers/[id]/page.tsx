'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Mail, MapPin, Phone, ShoppingBag, User } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import apiClient from '@/lib/api-client';
import { formatCurrency } from '@/lib/utils';

interface CustomerOrder {
  _id: string;
  orderNumber: string;
  createdAt: string;
  total: number;
  orderStatus: string;
  paymentStatus: string;
}

interface CustomerDetailData {
  customer: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    createdAt: string;
    addresses?: Array<{
      _id?: string;
      label: string;
      street: string;
      city: string;
      region: string;
      isDefault: boolean;
    }>;
    statistics: {
      totalOrders: number;
      totalSpent: number;
      lastOrderDate: string | null;
    };
  };
  orders: CustomerOrder[];
}

interface CustomerDetailResponse {
  success: boolean;
  data: CustomerDetailData;
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  processing: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  refunded: 'bg-gray-100 text-gray-800',
};

export default function AdminCustomerDetailPage() {
  const params = useParams();
  const customerId = params.id as string;

  const { data, isLoading } = useQuery({
    queryKey: ['admin-customer', customerId],
    queryFn: async () => {
      const response = await apiClient.get<CustomerDetailResponse>(`/admin/customers/${customerId}`);
      return response.data.data;
    },
    enabled: Boolean(customerId),
  });

  if (isLoading) {
    return <div className="text-sm text-gray-600">Loading customer details...</div>;
  }

  if (!data) {
    return <div className="text-sm text-gray-600">Customer not found.</div>;
  }

  const { customer, orders } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/customers" className="rounded-lg p-2 hover:bg-gray-100">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {customer.firstName} {customer.lastName}
          </h1>
          <p className="mt-1 text-sm text-gray-600">Customer details and order history</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Order History</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-600">No orders for this customer yet.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <Link
                    key={order._id}
                    href={`/admin/orders/${order._id}`}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-4 hover:bg-gray-50"
                  >
                    <div>
                      <p className="font-medium text-gray-900">#{order.orderNumber}</p>
                      <p className="text-sm text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString('en-GH')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatCurrency(order.total)}</p>
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          statusColors[order.orderStatus] || 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <User className="h-5 w-5" />
              Profile
            </h2>
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-gray-400" />
                <span>{customer.email}</span>
              </div>
              {customer.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span>{customer.phone}</span>
                </div>
              )}
              <p className="pt-2 text-xs text-gray-500">
                Joined {new Date(customer.createdAt).toLocaleDateString('en-GH')}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <ShoppingBag className="h-5 w-5" />
              Statistics
            </h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Orders</span>
                <span className="font-medium text-gray-900">{customer.statistics.totalOrders}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Spent</span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(customer.statistics.totalSpent)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Last Order</span>
                <span className="font-medium text-gray-900">
                  {customer.statistics.lastOrderDate
                    ? new Date(customer.statistics.lastOrderDate).toLocaleDateString('en-GH')
                    : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900">
              <MapPin className="h-5 w-5" />
              Addresses
            </h2>
            {customer.addresses && customer.addresses.length > 0 ? (
              <div className="space-y-3">
                {customer.addresses.map((address, index) => (
                  <div
                    key={address._id || `${address.label}-${index}`}
                    className="rounded-md border border-gray-200 p-3"
                  >
                    <p className="font-medium text-gray-900">
                      {address.label}
                      {address.isDefault ? ' (Default)' : ''}
                    </p>
                    <p className="text-sm text-gray-600">{address.street}</p>
                    <p className="text-sm text-gray-600">
                      {address.city}, {address.region}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-600">No saved addresses.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
