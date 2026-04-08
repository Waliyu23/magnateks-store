import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';

export interface SalesPoint {
  label: string;
  revenue: number;
  orders?: number;
}

interface SalesChartProps {
  data: SalesPoint[];
  className?: string;
}

export function SalesChart({ data, className }: SalesChartProps) {
  if (!data.length) {
    return <p className={cn('text-sm text-gray-600', className)}>No sales data available.</p>;
  }

  const maxRevenue = Math.max(...data.map((point) => point.revenue), 1);

  return (
    <div className={cn('space-y-4', className)}>
      {data.map((point) => {
        const width = Math.max(4, (point.revenue / maxRevenue) * 100);
        return (
          <div key={point.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs text-gray-600">
              <span>{point.label}</span>
              <span>{formatCurrency(point.revenue)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div className="h-full rounded-full bg-primary-500" style={{ width: `${width}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default SalesChart;
