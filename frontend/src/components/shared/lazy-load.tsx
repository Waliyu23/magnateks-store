'use client';

import type { ComponentType, ReactNode } from 'react';
import { Suspense, createElement, lazy } from 'react';

export function lazyLoad(
  importFunc: () => Promise<{ default: ComponentType<Record<string, unknown>> }>,
  fallback: ReactNode = (
    <div className="flex items-center justify-center p-8">
      <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary-500" />
    </div>
  )
) {
  const LazyComponent = lazy(importFunc);

  return function LazyLoadedComponent(props: Record<string, unknown>) {
    return (
      <Suspense fallback={fallback}>
        {createElement(LazyComponent, props)}
      </Suspense>
    );
  };
}

export function LoadingSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse ${className}`}>
      <div className="h-full w-full rounded-lg bg-gray-200" />
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square rounded-lg bg-gray-200" />
      <div className="mt-4 space-y-2">
        <div className="h-4 w-3/4 rounded bg-gray-200" />
        <div className="h-4 w-1/2 rounded bg-gray-200" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="h-12 w-12 rounded-lg bg-gray-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 rounded bg-gray-200" />
            <div className="h-4 w-1/2 rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
