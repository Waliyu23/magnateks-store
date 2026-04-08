'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import ProductCard from '@/components/product/product-card';
import { categoryApi } from '@/lib/api/products';
import { ProductFilters } from '@/types';

export default function CategoryPage({ params }: { params: { category: string } }) {
  const [filters, setFilters] = useState<ProductFilters>({
    page: 1,
    limit: 12,
  });

  const slug = params.category;

  const { data: categoryData } = useQuery({
    queryKey: ['category', slug],
    queryFn: () => categoryApi.getCategoryBySlug(slug),
  });

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['category-products', slug, filters],
    queryFn: () => categoryApi.getProductsByCategory(slug, filters),
  });

  const category = categoryData?.data;
  const products = productsData?.data || [];
  const totalPages = productsData?.pages || 1;

  const sortOptions: Array<{
    value: NonNullable<ProductFilters['sort']> | '';
    label: string;
  }> = [
    { value: '', label: 'Default' },
    { value: 'price-asc', label: 'Price: Low to High' },
    { value: 'price-desc', label: 'Price: High to Low' },
    { value: 'name-asc', label: 'Name: A-Z' },
    { value: 'rating', label: 'Highest Rated' },
  ];

  const handleFilterChange = <K extends keyof ProductFilters>(key: K, value: ProductFilters[K]) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: 1,
    }));
  };

  if (!category && !isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="mb-4 font-display text-4xl font-bold">Category Not Found</h1>
        <Link href="/products" className="text-primary-600 hover:text-primary-700">
          Browse all products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b border-gray-200 bg-white">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link href="/" className="hover:text-primary-500">
              Home
            </Link>
            <ChevronRight size={16} />
            <Link href="/products" className="hover:text-primary-500">
              Products
            </Link>
            <ChevronRight size={16} />
            <span className="font-medium text-gray-900">{category?.name}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="mb-4 font-display text-4xl font-bold text-gray-900 md:text-5xl">{category?.name}</h1>
          {category?.description && (
            <p className="max-w-3xl text-xl text-gray-600">{category.description}</p>
          )}
        </div>

        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-gray-600">{products.length} products found</p>

          <div className="flex w-full items-center gap-4 sm:w-auto">
            <select
              value={filters.sort || ''}
              onChange={(e) => {
                const value = e.target.value as NonNullable<ProductFilters['sort']> | '';
                handleFilterChange('sort', value === '' ? undefined : value);
              }}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-primary-500 focus:outline-none sm:flex-none"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading && (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="mb-4 aspect-square rounded-2xl bg-gray-200" />
                <div className="mb-2 h-4 rounded bg-gray-200" />
                <div className="h-4 w-2/3 rounded bg-gray-200" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && products.length > 0 && (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {!isLoading && products.length === 0 && (
          <div className="py-16 text-center">
            <div className="mb-4 text-6xl">Box</div>
            <h3 className="mb-2 font-display text-2xl font-bold text-gray-900">No products in this category yet</h3>
            <p className="mb-6 text-gray-600">Check back soon or browse other categories</p>
            <Link
              href="/products"
              className="rounded-lg bg-primary-500 px-6 py-3 font-medium text-white transition-colors hover:bg-primary-600"
            >
              Browse All Products
            </Link>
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
  );
}
