import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface NavigationItem {
  name: string;
  href: string;
}

interface NavigationProps {
  items: NavigationItem[];
  className?: string;
  itemClassName?: string;
}

export function Navigation({ items, className, itemClassName }: NavigationProps) {
  return (
    <nav className={cn('flex items-center gap-6', className)}>
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn('text-sm font-medium text-gray-700 hover:text-primary-500', itemClassName)}
        >
          {item.name}
        </Link>
      ))}
    </nav>
  );
}

export default Navigation;
