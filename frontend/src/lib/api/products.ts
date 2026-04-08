import apiClient from '../api-client';
import { ApiResponse, Category, Product, ProductFilters } from '@/types';

export const productApi = {
  getProducts: async (filters?: ProductFilters): Promise<ApiResponse<Product[]>> => {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    const response = await apiClient.get(`/products?${params.toString()}`);
    return response.data;
  },

  getProductBySlug: async (slug: string): Promise<ApiResponse<Product>> => {
    const response = await apiClient.get(`/products/${slug}`);
    return response.data;
  },

  searchProducts: async (query: string): Promise<ApiResponse<Product[]>> => {
    const response = await apiClient.get(`/products/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },

  getFeaturedProducts: async (limit = 8): Promise<ApiResponse<Product[]>> => {
    const response = await apiClient.get(`/products/featured?limit=${limit}`);
    return response.data;
  },

  getRelatedProducts: async (productId: string): Promise<ApiResponse<Product[]>> => {
    const response = await apiClient.get(`/products/${productId}/related`);
    return response.data;
  },
};

export const categoryApi = {
  getCategories: async (): Promise<ApiResponse<Category[]>> => {
    const response = await apiClient.get('/categories');
    return response.data;
  },

  getCategoryBySlug: async (slug: string): Promise<ApiResponse<Category>> => {
    const response = await apiClient.get(`/categories/${slug}`);
    return response.data;
  },

  getProductsByCategory: async (
    slug: string,
    filters?: ProductFilters
  ): Promise<ApiResponse<Product[]>> => {
    const params = new URLSearchParams();

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }

    const response = await apiClient.get(`/categories/${slug}/products?${params.toString()}`);
    return response.data;
  },
};
