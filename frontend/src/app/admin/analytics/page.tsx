'use client';

import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import SalesChart from '@/components/admin/dashboard/sales-chart';
import apiClient from '@/lib/api-client';

interface SalesPointApi {
  _id: string;
  revenue: number;
  orders: number;
}

interface SalesChartResponse {
  success: boolean;
  data: {
    salesData: SalesPointApi[];
  };
}

interface OrderStatsRow {
  _id: string;
  count: number;
  totalRevenue: number;
}

interface PaymentStatsRow {
  _id: string;
  count: number;
}

interface OrderStatsResponse {
  success: boolean;
  data: {
    orderStats: OrderStatsRow[];
    paymentStats: PaymentStatsRow[];
  };
}

const periods = [
  { value: 'week', label: 'Last 7 days' },
  { value: 'month', label: 'Last 30 days' },
  { value: 'year', label: 'Last 12 months' },
] as const;

export default function AdminAnalyticsPage() {
  const [period, setPeriod] = useState<(typeof periods)[number]['value']>('month');

  const { data: salesChartData, isLoading: isSalesLoading } = useQuery({
    queryKey: ['admin-sales-chart', period],
    queryFn: async () => {
      const response = await apiClient.get<SalesChartResponse>(`/admin/dashboard/sales-chart?period=${period}`);
      return response.data.data.salesData;
    },
  });

  const { data: orderStatsData } = useQuery({
    queryKey: ['admin-order-stats'],
    queryFn: async () => {
      const response = await apiClient.get<OrderStatsResponse>('/admin/orders/stats');
      return response.data.data;
    },
  });

  const chartData = useMemo(
    () =>
      (salesChartData || []).map((point) => ({
        label: point._id,
        revenue: point.revenue,
        orders: point.orders,
      })),
    [salesChartData]
  );

  const orderStats = orderStatsData?.orderStats || [];
  const paymentStats = orderStatsData?.paymentStats || [];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="mt-1 text-sm text-gray-600">Track sales trends and order performance.</p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as (typeof periods)[number]['value'])}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
        >
          {periods.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </header>

      <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Sales Trend</h2>
        {isSalesLoading ? (
          <p className="mt-4 text-sm text-gray-600">Loading chart...</p>
        ) : (
          <div className="mt-4">
            <SalesChart data={chartData} />
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900">Orders by Status</h3>
          <div className="mt-4 space-y-3">
            {orderStats.length === 0 ? (
              <p className="text-sm text-gray-600">No order data available.</p>
            ) : (
              orderStats.map((row) => (
                <div key={row._id} className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2">
                  <span className="text-sm capitalize text-gray-700">{row._id}</span>
                  <span className="text-sm font-semibold text-gray-900">{row.count}</span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900">Payments by Status</h3>
          <div className="mt-4 space-y-3">
            {paymentStats.length === 0 ? (
              <p className="text-sm text-gray-600">No payment data available.</p>
            ) : (
              paymentStats.map((row) => (
                <div key={row._id} className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2">
                  <span className="text-sm capitalize text-gray-700">{row._id}</span>
                  <span className="text-sm font-semibold text-gray-900">{row.count}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
