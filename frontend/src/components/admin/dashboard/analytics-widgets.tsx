import { formatCurrency } from '@/lib/utils';
import StatsCard from './stats-card';

interface AnalyticsWidgetsProps {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  productsSold: number;
  className?: string;
}

export function AnalyticsWidgets({
  totalRevenue,
  totalOrders,
  totalCustomers,
  productsSold,
  className,
}: AnalyticsWidgetsProps) {
  return (
    <div className={className}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title="Revenue" value={formatCurrency(totalRevenue)} trend={{ value: 0 }} />
        <StatsCard title="Orders" value={totalOrders} trend={{ value: 0 }} />
        <StatsCard title="Customers" value={totalCustomers} trend={{ value: 0 }} />
        <StatsCard title="Products Sold" value={productsSold} trend={{ value: 0 }} />
      </div>
    </div>
  );
}

export default AnalyticsWidgets;
