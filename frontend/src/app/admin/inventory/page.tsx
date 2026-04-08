'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Download, Save } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import toast from 'react-hot-toast';
import apiClient from '@/lib/api-client';
import { getPrimaryProductImage } from '@/lib/media';

interface InventoryProduct {
  _id: string;
  name: string;
  sku: string;
  stock: number;
  images: Array<{ url: string }>;
}

interface LowStockResponse {
  success: boolean;
  data: {
    products: InventoryProduct[];
  };
}

interface BulkUpdateResponse {
  success: boolean;
  message: string;
  data: {
    modified: number;
  };
}

export default function AdminInventoryPage() {
  const queryClient = useQueryClient();
  const [threshold, setThreshold] = useState(10);
  const [stockUpdates, setStockUpdates] = useState<Record<string, number>>({});

  const { data: lowStockProducts } = useQuery({
    queryKey: ['admin-inventory-low-stock', threshold],
    queryFn: async () => {
      const response = await apiClient.get<LowStockResponse>(
        `/admin/products/low-stock?threshold=${threshold}`
      );
      return response.data.data.products;
    },
  });

  const bulkUpdateMutation = useMutation({
    mutationFn: async (updates: Array<{ productId: string; stock: number }>) => {
      const response = await apiClient.put<BulkUpdateResponse>('/admin/products/bulk-stock-update', {
        updates,
      });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Stock levels updated successfully');
      setStockUpdates({});
      queryClient.invalidateQueries({ queryKey: ['admin-inventory-low-stock'] });
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-low-stock'] });
    },
    onError: (error: unknown) => {
      const apiMessage =
        typeof error === 'object' && error && 'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(typeof apiMessage === 'string' ? apiMessage : 'Failed to update stock');
    },
  });

  const handleStockChange = (productId: string, value: string) => {
    const stock = Number.parseInt(value, 10);
    setStockUpdates((prev) => ({
      ...prev,
      [productId]: Number.isFinite(stock) ? stock : 0,
    }));
  };

  const handleBulkUpdate = () => {
    const updates = Object.entries(stockUpdates).map(([productId, stock]) => ({
      productId,
      stock,
    }));

    if (updates.length === 0) {
      toast.error('No stock updates to save');
      return;
    }

    bulkUpdateMutation.mutate(updates);
  };

  const handleExportCSV = () => {
    if (!lowStockProducts || lowStockProducts.length === 0) {
      toast.error('No data to export');
      return;
    }

    const csvContent = [
      ['Product ID', 'Name', 'SKU', 'Current Stock', 'New Stock'].join(','),
      ...lowStockProducts.map((product) =>
        [
          product._id,
          `"${product.name.replaceAll('"', '""')}"`,
          product.sku,
          String(product.stock),
          String(stockUpdates[product._id] ?? product.stock),
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `inventory-${new Date().toISOString().split('T')[0]}.csv`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const products = lowStockProducts || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
          <p className="mt-1 text-sm text-gray-600">Monitor and manage stock levels</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            onClick={handleBulkUpdate}
            disabled={Object.keys(stockUpdates).length === 0 || bulkUpdateMutation.isPending}
            className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Save Changes ({Object.keys(stockUpdates).length})
          </button>
        </div>
      </div>

      <div className="rounded-lg bg-white p-4 shadow">
        <label className="mb-2 block text-sm font-medium text-gray-700">Low Stock Alert Threshold</label>
        <div className="flex items-center gap-4">
          <input
            type="number"
            value={threshold}
            onChange={(e) => setThreshold(Number.parseInt(e.target.value, 10) || 10)}
            min={1}
            className="w-32 rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-600">
            Show products with stock at or below this level
          </span>
        </div>
      </div>

      <div className="rounded-lg bg-white shadow">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Low Stock Products ({products.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  SKU
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Current Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  New Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No low stock products found
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-50">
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
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900">{product.sku}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          product.stock === 0
                            ? 'bg-red-100 text-red-800'
                            : product.stock < 5
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {product.stock} units
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <input
                        type="number"
                        min={0}
                        value={
                          stockUpdates[product._id] !== undefined
                            ? stockUpdates[product._id]
                            : product.stock
                        }
                        onChange={(e) => handleStockChange(product._id, e.target.value)}
                        className="w-24 rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                      />
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm">
                      {stockUpdates[product._id] !== undefined &&
                      stockUpdates[product._id] !== product.stock ? (
                        <span className="font-medium text-blue-600">Modified</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-lg bg-blue-50 p-4">
        <h3 className="mb-2 font-semibold text-blue-900">How to use:</h3>
        <ul className="list-inside list-disc space-y-1 text-sm text-blue-800">
          <li>Adjust the threshold to show products below a certain stock level</li>
          <li>Update stock quantities in the New Stock column</li>
          <li>Modified products are counted in the Save Changes button</li>
          <li>Click Save Changes to apply all stock updates at once</li>
          <li>Export CSV for offline inventory management</li>
        </ul>
      </div>
    </div>
  );
}
