'use client';

import { useQuery } from '@tanstack/react-query';
import { categoryApi, productApi } from '@/lib/api/products';
import type { Category, Product, ProductFilters } from '@/types';

export function useProducts(filters?: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      const response = await productApi.getProducts(filters);
      return {
        products: response.data || ([] as Product[]),
        total: response.total || 0,
        pages: response.pages || 1,
        page: response.page || 1,
      };
    },
  });
}

export function useFeaturedProducts(limit = 8) {
  return useQuery({
    queryKey: ['featured-products', limit],
    queryFn: async () => {
      const response = await productApi.getFeaturedProducts(limit);
      return response.data || ([] as Product[]);
    },
  });
}

export function useProductBySlug(slug: string) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const response = await productApi.getProductBySlug(slug);
      return response.data || null;
    },
    enabled: Boolean(slug),
  });
}

export function useRelatedProducts(productId?: string) {
  return useQuery({
    queryKey: ['related-products', productId],
    queryFn: async () => {
      if (!productId) return [] as Product[];
      const response = await productApi.getRelatedProducts(productId);
      return response.data || ([] as Product[]);
    },
    enabled: Boolean(productId),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await categoryApi.getCategories();
      return response.data || ([] as Category[]);
    },
  });
}

export function useProductsByCategory(slug: string, filters?: ProductFilters) {
  return useQuery({
    queryKey: ['category-products', slug, filters],
    queryFn: async () => {
      const response = await categoryApi.getProductsByCategory(slug, filters);
      return {
        products: response.data || ([] as Product[]),
        total: response.total || 0,
        pages: response.pages || 1,
        page: response.page || 1,
      };
    },
    enabled: Boolean(slug),
  });
}

export function useSearchProducts(query: string) {
  return useQuery({
    queryKey: ['search-products', query],
    queryFn: async () => {
      const response = await productApi.searchProducts(query);
      return response.data || ([] as Product[]);
    },
    enabled: query.trim().length > 0,
  });
}

