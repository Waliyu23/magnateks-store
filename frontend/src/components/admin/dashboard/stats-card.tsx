import { TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: React.ComponentType<{ className?: string }>;
  trend?: {
    value: number;
    label?: string;
  };
  colorClassName?: string;
  className?: string;
}

export function StatsCard({ title, value, icon: Icon, trend, colorClassName, className }: StatsCardProps) {
  const isPositive = (trend?.value || 0) >= 0;

  return (
    <article className={cn('rounded-lg border border-gray-200 bg-white p-5 shadow-sm', className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="mt-2 text-2xl font-semibold text-gray-900">{value}</p>
        </div>
        {Icon ? (
          <div className={cn('rounded-lg bg-gray-100 p-3', colorClassName)}>
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>

      {trend ? (
        <div className="mt-3 flex items-center gap-1 text-xs text-gray-600">
          {isPositive ? (
            <TrendingUp className="h-4 w-4 text-green-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-600" />
          )}
          <span className={isPositive ? 'text-green-600' : 'text-red-600'}>
            {isPositive ? '+' : ''}
            {trend.value}%
          </span>
          <span>{trend.label || 'vs previous period'}</span>
        </div>
      ) : null}
    </article>
  );
}

export default StatsCard;
