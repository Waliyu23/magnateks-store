import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';

export interface RecentOrderItem {
  _id: string;
  orderNumber: string;
  createdAt: string;
  total: number;
  orderStatus: string;
}

interface RecentOrdersProps {
  orders: RecentOrderItem[];
  hrefPrefix?: string;
}

const statusClass = (status: string) => {
  if (status === 'delivered') return 'bg-green-100 text-green-800';
  if (status === 'cancelled') return 'bg-red-100 text-red-800';
  return 'bg-blue-100 text-blue-800';
};

export function RecentOrders({ orders, hrefPrefix = '/admin/orders' }: RecentOrdersProps) {
  if (!orders.length) {
    return <p className="text-sm text-gray-600">No recent orders.</p>;
  }

  return (
    <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
      {orders.map((order) => (
        <Link
          key={order._id}
          href={`${hrefPrefix}/${order._id}`}
          className="block px-4 py-3 hover:bg-gray-50"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-gray-900">#{order.orderNumber}</p>
              <p className="text-xs text-gray-600">{new Date(order.createdAt).toLocaleDateString('en-GH')}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900">{formatCurrency(order.total)}</p>
              <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${statusClass(order.orderStatus)}`}>
                {order.orderStatus}
              </span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default RecentOrders;
