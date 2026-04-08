'use client';

import type { Category, ProductFilters } from '@/types';

interface ProductFiltersProps {
  filters: ProductFilters;
  categories: Category[];
  onChange: <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => void;
  onClear: () => void;
}

export function ProductFilters({ filters, categories, onChange, onClear }: ProductFiltersProps) {
  return (
    <aside className="space-y-5 rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
        <button type="button" onClick={onClear} className="text-sm text-primary-600 hover:text-primary-700">
          Clear
        </button>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">Category</label>
        <select
          value={filters.category || ''}
          onChange={(e) => onChange('category', e.target.value || undefined)}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">Price Range</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={filters.minPrice ?? ''}
            onChange={(e) => onChange('minPrice', e.target.value ? Number(e.target.value) : undefined)}
            placeholder="Min"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
          <input
            type="number"
            value={filters.maxPrice ?? ''}
            onChange={(e) => onChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)}
            placeholder="Max"
            className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={Boolean(filters.inStock)}
          onChange={(e) => onChange('inStock', e.target.checked || undefined)}
          className="h-4 w-4"
        />
        In stock only
      </label>

      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input
          type="checkbox"
          checked={Boolean(filters.featured)}
          onChange={(e) => onChange('featured', e.target.checked || undefined)}
          className="h-4 w-4"
        />
        Featured only
      </label>
    </aside>
  );
}

export default ProductFilters;
