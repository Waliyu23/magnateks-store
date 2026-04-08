'use client';

import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/product/product-card';
import { productApi } from '@/lib/api/products';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['search', query],
    queryFn: () => productApi.searchProducts(query),
    enabled: !!query,
  });

  const products = data?.data || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <div className="mb-4 flex items-center gap-3">
            <Search className="text-gray-400" size={32} />
            <h1 className="font-display text-4xl font-bold text-gray-900">Search Results</h1>
          </div>
          {query && (
            <p className="text-xl text-gray-600">
              Showing results for: <span className="font-semibold">&quot;{query}&quot;</span>
            </p>
          )}
        </div>

        {isLoading && (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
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
          <>
            <p className="mb-6 text-gray-600">
              Found <span className="font-semibold">{products.length}</span> products
            </p>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </>
        )}

        {!isLoading && products.length === 0 && query && (
          <div className="py-16 text-center">
            <div className="mb-4 text-6xl">Search</div>
            <h3 className="mb-2 font-display text-2xl font-bold text-gray-900">No products found</h3>
            <p className="mb-6 text-gray-600">
              We could not find any products matching &quot;{query}&quot;
            </p>
            <Link
              href="/products"
              className="rounded-lg bg-primary-500 px-6 py-3 font-medium text-white transition-colors hover:bg-primary-600"
            >
              Browse All Products
            </Link>
          </div>
        )}

        {!query && (
          <div className="py-16 text-center">
            <div className="mb-4 text-6xl">Search</div>
            <h3 className="mb-2 font-display text-2xl font-bold text-gray-900">Enter a search term</h3>
            <p className="text-gray-600">Use the search bar above to find products</p>
          </div>
        )}
      </div>
    </div>
  );
}
