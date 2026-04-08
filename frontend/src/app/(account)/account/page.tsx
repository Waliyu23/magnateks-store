'use client';

import { useQuery } from '@tanstack/react-query';
import { Heart, MapPin, Package, ShoppingBag, User as UserIcon } from 'lucide-react';
import Link from 'next/link';
import { authApi } from '@/lib/api/auth';
import apiClient from '@/lib/api-client';
import { useAuthStore } from '@/store/auth-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { formatCurrency } from '@/lib/utils';
import type { Order } from '@/types/order';

interface OrdersApiResponse {
  success: boolean;
  data: {
    orders: Order[];
  };
}

export default function AccountDashboardPage() {
  const { user } = useAuthStore();
  const wishlistCount = useWishlistStore((state) => state.products.length);

  const { data: meData } = useQuery({
    queryKey: ['me'],
    queryFn: () => authApi.getMe(),
  });

  const { data: orders } = useQuery({
    queryKey: ['orders', 'dashboard'],
    queryFn: async () => {
      const response = await apiClient.get<OrdersApiResponse>('/orders?limit=5');
      return response.data.data.orders;
    },
  });

  const resolvedUser = meData?.data ?? user;
  const orderCount = orders?.length ?? 0;
  const addressCount = resolvedUser?.addresses?.length ?? 0;

  const stats = [
    {
      name: 'Total Orders',
      value: orderCount,
      icon: Package,
      href: '/orders',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      name: 'Wishlist Items',
      value: wishlistCount,
      icon: Heart,
      href: '/wishlist',
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
    {
      name: 'Saved Addresses',
      value: addressCount,
      icon: MapPin,
      href: '/addresses',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {resolvedUser?.firstName || 'there'}
        </h1>
        <p className="mt-1 text-gray-600">Manage your account, orders, and saved items.</p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.name}
              href={stat.href}
              className="rounded-lg border border-gray-200 bg-white p-6 transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                  <p className="mt-2 text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`rounded-lg p-3 ${stat.bgColor}`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="rounded-lg border border-gray-200 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
          <Link href="/orders" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            View all
          </Link>
        </div>

        {orders && orders.length > 0 ? (
          <div className="space-y-3">
            {orders.slice(0, 3).map((order) => (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="flex items-center justify-between rounded-lg border border-gray-200 p-4 transition-colors hover:bg-gray-50"
              >
                <div>
                  <p className="font-medium text-gray-900">Order #{order.orderNumber}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(order.createdAt).toLocaleDateString('en-GH')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-primary-600">{formatCurrency(order.total)}</p>
                  <p className="text-sm capitalize text-gray-600">{order.orderStatus}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-gray-300 p-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-gray-400" />
            <p className="mt-3 text-sm text-gray-600">No orders yet.</p>
            <Link
              href="/products"
              className="mt-4 inline-block rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
            >
              Start Shopping
            </Link>
          </div>
        )}
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Link
          href="/profile"
          className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
        >
          <div className="rounded-lg bg-purple-100 p-3">
            <UserIcon className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Edit Profile</h3>
            <p className="text-sm text-gray-600">Update your personal details.</p>
          </div>
        </Link>

        <Link
          href="/addresses"
          className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md"
        >
          <div className="rounded-lg bg-green-100 p-3">
            <MapPin className="h-6 w-6 text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Manage Addresses</h3>
            <p className="text-sm text-gray-600">Add and update delivery addresses.</p>
          </div>
        </Link>
      </section>
    </div>
  );
}
