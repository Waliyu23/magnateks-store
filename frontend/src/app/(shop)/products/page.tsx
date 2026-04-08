'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Grid3x3, List, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';
import { categoryApi, productApi } from '@/lib/api/products';
import ProductCard from '@/components/product/product-card';
import { ProductFilters } from '@/types';

export default function ProductsPage() {
  const [filters, setFilters] = useState<ProductFilters>({
    page: 1,
    limit: 12,
  });
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productApi.getProducts(filters),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await categoryApi.getCategories();
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const products = data?.data || [];
  const totalPages = data?.pages || 1;
  const categories = categoriesData || [];

  const sortOptions: Array<{
    value: NonNullable<ProductFilters['sort']>;
    label: string;
  }> = [
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'name-asc', label: 'Name: A-Z' },
    { value: 'name-desc', label: 'Name: Z-A' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'popular', label: 'Most Popular' },
  ];

  const handleFilterChange = <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  };

  const clearFilters = () => {
    setFilters({ page: 1, limit: 12 });
  };

  const activeFilterCount = Object.keys(filters).filter(
    (key) => !['page', 'limit'].includes(key) && filters[key as keyof ProductFilters]
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-4 font-display text-4xl font-bold text-gray-900 md:text-5xl">
            All Products
          </h1>
          <p className="text-xl text-gray-600">Browse our complete collection of quality products</p>
        </div>

        <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 transition-colors hover:border-primary-500"
            >
              <SlidersHorizontal size={20} />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-primary-500 px-2 py-0.5 text-xs text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {activeFilterCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-sm font-medium text-primary-600 hover:text-primary-700"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="flex w-full items-center gap-4 md:w-auto">
            <select
              value={filters.sort || ''}
              onChange={(e) => {
                const value = e.target.value as NonNullable<ProductFilters['sort']> | '';
                handleFilterChange('sort', value === '' ? undefined : value);
              }}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none md:flex-none"
            >
              <option value="">Sort by</option>
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <div className="hidden items-center gap-2 rounded-lg border border-gray-300 p-1 md:flex">
              <button
                onClick={() => setViewMode('grid')}
                className={`rounded p-2 transition-colors ${
                  viewMode === 'grid' ? 'bg-primary-500 text-white' : 'hover:bg-gray-100'
                }`}
              >
                <Grid3x3 size={18} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`rounded p-2 transition-colors ${
                  viewMode === 'list' ? 'bg-primary-500 text-white' : 'hover:bg-gray-100'
                }`}
              >
                <List size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          <div className={`lg:col-span-1 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6">
              <h3 className="mb-6 font-display text-xl font-bold">Filters</h3>

              <div className="mb-6">
                <h4 className="mb-3 font-semibold">Category</h4>
                <div className="space-y-2">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="category"
                      checked={!filters.category}
                      onChange={() => handleFilterChange('category', undefined)}
                      className="h-4 w-4 text-primary-500"
                    />
                    <span className="text-sm">All Categories</span>
                  </label>
                  {categories.map((category) => (
                    <label key={category._id} className="flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="category"
                        checked={filters.category === category._id}
                        onChange={() => handleFilterChange('category', category._id)}
                        className="h-4 w-4 text-primary-500"
                      />
                      <span className="text-sm">{category.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="mb-3 font-semibold">Price Range</h4>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice || ''}
                    onChange={(e) =>
                      handleFilterChange('minPrice', e.target.value ? Number(e.target.value) : undefined)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
                  />
                  <span className="text-gray-500">-</span>
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice || ''}
                    onChange={(e) =>
                      handleFilterChange('maxPrice', e.target.value ? Number(e.target.value) : undefined)
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.inStock || false}
                    onChange={(e) => handleFilterChange('inStock', e.target.checked || undefined)}
                    className="h-4 w-4 rounded text-primary-500"
                  />
                  <span className="text-sm font-medium">In Stock Only</span>
                </label>
              </div>

              <div>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.featured || false}
                    onChange={(e) => handleFilterChange('featured', e.target.checked || undefined)}
                    className="h-4 w-4 rounded text-primary-500"
                  />
                  <span className="text-sm font-medium">Featured Products</span>
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="mb-6">
              <p className="text-gray-600">
                Showing <span className="font-semibold">{products.length}</span> of{' '}
                <span className="font-semibold">{data?.total || 0}</span> products
              </p>
            </div>

            {isLoading && (
              <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="mb-4 aspect-square rounded-2xl bg-gray-200" />
                    <div className="mb-2 h-4 rounded bg-gray-200" />
                    <div className="h-4 w-2/3 rounded bg-gray-200" />
                  </div>
                ))}
              </div>
            )}

            {!isLoading && products.length > 0 && (
              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-1'}`}>
                {products.map((product, index) => (
                  <motion.div
                    key={product._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </div>
            )}

            {!isLoading && products.length === 0 && (
              <div className="py-16 text-center">
                <div className="mb-4 text-6xl">Search</div>
                <h3 className="mb-2 font-display text-2xl font-bold text-gray-900">No products found</h3>
                <p className="mb-6 text-gray-600">Try adjusting your filters or search criteria</p>
                <button
                  onClick={clearFilters}
                  className="rounded-lg bg-primary-500 px-6 py-3 font-medium text-white transition-colors hover:bg-primary-600"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {!isLoading && products.length > 0 && totalPages > 1 && (
              <div className="mt-12 flex justify-center gap-2">
                <button
                  onClick={() => handleFilterChange('page', Math.max(1, (filters.page || 1) - 1))}
                  disabled={(filters.page || 1) === 1}
                  className="rounded-lg border border-gray-300 px-4 py-2 transition-colors hover:border-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>

                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handleFilterChange('page', pageNum)}
                      className={`rounded-lg px-4 py-2 transition-colors ${
                        (filters.page || 1) === pageNum
                          ? 'bg-primary-500 text-white'
                          : 'border border-gray-300 hover:border-primary-500'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() =>
                    handleFilterChange('page', Math.min(totalPages, (filters.page || 1) + 1))
                  }
                  disabled={(filters.page || 1) === totalPages}
                  className="rounded-lg border border-gray-300 px-4 py-2 transition-colors hover:border-primary-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
