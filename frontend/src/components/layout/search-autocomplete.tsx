'use client';

import { useQuery } from '@tanstack/react-query';
import { Clock, Search, TrendingUp, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import apiClient from '@/lib/api-client';
import { getPrimaryProductImage } from '@/lib/media';
import { formatCurrency } from '@/lib/utils';
import { OptimizedImage } from '@/components/shared/optimized-image';

interface SearchAutocompleteProps {
  onClose?: () => void;
}

interface SuggestionProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  images: Array<{ url: string }>;
}

interface SuggestionCategory {
  _id: string;
  name: string;
  slug: string;
}

interface SuggestionData {
  products: SuggestionProduct[];
  categories: SuggestionCategory[];
  trending: string[];
}

interface SuggestionResponse {
  success: boolean;
  data: SuggestionData;
}

export function SearchAutocomplete({ onClose }: SearchAutocompleteProps) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('recentSearches');
      if (saved) {
        const parsed = JSON.parse(saved) as unknown;
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.filter((item): item is string => typeof item === 'string'));
        }
      }
    } catch {
      // Ignore invalid localStorage values.
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const { data: discovery } = useQuery({
    queryKey: ['search-discovery'],
    queryFn: async () => {
      const response = await apiClient.get<SuggestionResponse>('/products/search/suggestions');
      return response.data.data;
    },
    enabled: isOpen,
    staleTime: 5 * 60 * 1000,
  });

  const { data: suggestions } = useQuery({
    queryKey: ['search-suggestions', query],
    queryFn: async () => {
      const response = await apiClient.get<SuggestionResponse>(
        `/products/search/suggestions?q=${encodeURIComponent(query)}`
      );
      return response.data.data;
    },
    enabled: isOpen && query.length >= 2,
    staleTime: 30 * 1000,
  });

  const handleSearch = (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    const updated = [searchQuery, ...recentSearches.filter((item) => item !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));

    router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
    setIsOpen(false);
    onClose?.();
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  const products = query.length >= 2 ? suggestions?.products || [] : [];
  const categories = query.length >= 2 ? suggestions?.categories || [] : [];
  const trending = query.length >= 2 ? suggestions?.trending || [] : discovery?.trending || [];

  return (
    <div ref={rootRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleSearch(query);
            }
          }}
          placeholder="Search products..."
          className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-10 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-96 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
          {query.length < 2 ? (
            <div className="p-4">
              {recentSearches.length > 0 && (
                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-900">Recent Searches</h3>
                    <button
                      onClick={clearRecentSearches}
                      className="text-xs text-gray-500 hover:text-gray-700"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="space-y-1">
                    {recentSearches.map((search, index) => (
                      <button
                        key={`${search}-${index}`}
                        onClick={() => handleSearch(search)}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-gray-50"
                      >
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span>{search}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {trending.length > 0 && (
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <TrendingUp className="h-4 w-4" />
                    Trending
                  </h3>
                  <div className="space-y-1">
                    {trending.map((term, index) => (
                      <button
                        key={`${term}-${index}`}
                        onClick={() => handleSearch(term)}
                        className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-gray-50"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-2">
              {products.length > 0 && (
                <div className="mb-2">
                  <h3 className="mb-2 px-3 text-xs font-semibold uppercase text-gray-500">Products</h3>
                  <div className="space-y-1">
                    {products.map((product) => (
                      <Link
                        key={product._id}
                        href={`/products/${product.slug}`}
                        onClick={() => {
                          setIsOpen(false);
                          onClose?.();
                        }}
                        className="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-gray-50"
                      >
                        <OptimizedImage
                          src={getPrimaryProductImage(product.images)}
                          alt={product.name}
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded-md"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-gray-900">{product.name}</p>
                          <p className="text-sm font-semibold text-primary-600">
                            {formatCurrency(product.price)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {categories.length > 0 && (
                <div>
                  <h3 className="mb-2 px-3 text-xs font-semibold uppercase text-gray-500">Categories</h3>
                  <div className="space-y-1">
                    {categories.map((category) => (
                      <Link
                        key={category._id}
                        href={`/categories/${category.slug}`}
                        onClick={() => {
                          setIsOpen(false);
                          onClose?.();
                        }}
                        className="block rounded-md px-3 py-2 text-sm hover:bg-gray-50"
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {products.length === 0 && categories.length === 0 && (
                <div className="px-3 py-8 text-center text-sm text-gray-500">
                  No results found for &quot;{query}&quot;
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchAutocomplete;
