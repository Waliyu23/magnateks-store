'use client';

import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  DollarSign,
  Package,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import apiClient from '@/lib/api-client';
import { getPrimaryProductImage } from '@/lib/media';
import { formatCurrency } from '@/lib/utils';

interface DashboardStatsData {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  productsSold: number;
}

interface DashboardStatsResponse {
  success: boolean;
  data: DashboardStatsData;
}

interface AdminOrder {
  _id: string;
  orderNumber: string;
  createdAt: string;
  total: number;
  orderStatus: string;
}

interface OrdersResponse {
  success: boolean;
  data: {
    orders: AdminOrder[];
  };
}

interface AdminProduct {
  _id: string;
  name: string;
  sku: string;
  price: number;
  soldCount: number;
  stock: number;
  images: Array<{ url: string }>;
}

interface ProductsResponse {
  success: boolean;
  data: {
    products: AdminProduct[];
  };
}

export default function AdminDashboardPage() {
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const response = await apiClient.get<DashboardStatsResponse>('/admin/dashboard/stats');
      return response.data.data;
    },
  });

  const { data: recentOrders } = useQuery({
    queryKey: ['admin-recent-orders'],
    queryFn: async () => {
      const response = await apiClient.get<OrdersResponse>('/admin/orders?limit=5&sort=-createdAt');
      return response.data.data.orders;
    },
  });

  const { data: lowStockProducts } = useQuery({
    queryKey: ['admin-low-stock'],
    queryFn: async () => {
      const response = await apiClient.get<ProductsResponse>('/admin/products/low-stock');
      return response.data.data.products;
    },
  });

  const { data: topProducts } = useQuery({
    queryKey: ['admin-top-products'],
    queryFn: async () => {
      const response = await apiClient.get<ProductsResponse>('/admin/products/top-selling?limit=5');
      return response.data.data.products;
    },
  });

  const statsCards = [
    {
      name: 'Total Revenue',
      value: formatCurrency(stats?.totalRevenue || 0),
      icon: DollarSign,
      change: '+12.5%',
      color: 'bg-green-500',
    },
    {
      name: 'Total Orders',
      value: stats?.totalOrders || 0,
      icon: ShoppingCart,
      change: '+8.2%',
      color: 'bg-blue-500',
    },
    {
      name: 'Total Customers',
      value: stats?.totalCustomers || 0,
      icon: Users,
      change: '+15.3%',
      color: 'bg-purple-500',
    },
    {
      name: 'Products Sold',
      value: stats?.productsSold || 0,
      icon: Package,
      change: '+6.1%',
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-600">
          Welcome back. Here is what is happening with your store today.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="overflow-hidden rounded-lg bg-white shadow">
              <div className="p-6">
                <div className="flex items-center">
                  <div className={`rounded-lg p-3 ${stat.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                    <p className="mt-1 text-2xl font-semibold text-gray-900">{stat.value}</p>
                  </div>
                </div>
                <div className="mt-4">
                  <span className="inline-flex items-center text-sm font-medium text-green-600">
                    <TrendingUp className="mr-1 h-4 w-4" />
                    {stat.change} from last month
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-lg bg-white shadow">
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
              <Link href="/admin/orders" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                View All
              </Link>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {(recentOrders || []).map((order) => (
              <Link
                key={order._id}
                href={`/admin/orders/${order._id}`}
                className="block px-6 py-4 hover:bg-gray-50"
              >
                <div className="flex items-center justify-between">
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
                        order.orderStatus === 'delivered'
                          ? 'bg-green-100 text-green-800'
                          : order.orderStatus === 'cancelled'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {order.orderStatus}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="rounded-lg bg-white shadow">
          <div className="border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Low Stock Alerts
              </h2>
              <Link
                href="/admin/inventory"
                className="text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                Manage Stock
              </Link>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {(lowStockProducts || []).slice(0, 5).map((product) => (
              <div key={product._id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Image
                      src={getPrimaryProductImage(product.images)}
                      alt={product.name}
                      width={48}
                      height={48}
                      className="h-12 w-12 rounded-lg object-cover"
                    />
                    <div>
                      <p className="line-clamp-1 font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                    </div>
                  </div>
                  <p
                    className={`font-semibold ${
                      product.stock === 0
                        ? 'text-red-600'
                        : product.stock < 5
                        ? 'text-orange-600'
                        : 'text-yellow-600'
                    }`}
                  >
                    {product.stock} left
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-white shadow">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Top Selling Products</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Sold
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Revenue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Stock
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {(topProducts || []).map((product) => (
                <tr key={product._id}>
                  <td className="whitespace-nowrap px-6 py-4">
                    <div className="flex items-center">
                      <Image
                        src={getPrimaryProductImage(product.images)}
                        alt={product.name}
                        width={40}
                        height={40}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                      <div className="ml-4">
                        <div className="font-medium text-gray-900">{product.name}</div>
                        <div className="text-sm text-gray-500">{product.sku}</div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">
                    {product.soldCount}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-gray-900">
                    {formatCurrency(product.price * product.soldCount)}
                  </td>
                  <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
