'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import FileUpload from '@/components/admin/file-upload';
import apiClient from '@/lib/api-client';

interface CategoryItem {
  _id: string;
  name: string;
}

interface CategoriesResponse {
  success: boolean;
  data: CategoryItem[] | { categories?: CategoryItem[] };
}

interface ProductFormState {
  name: string;
  description: string;
  category: string;
  brand: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  sku: string;
  tags: string;
  isFeatured: boolean;
}

interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

const initialState: ProductFormState = {
  name: '',
  description: '',
  category: '',
  brand: '',
  price: '',
  compareAtPrice: '',
  stock: '',
  sku: '',
  tags: '',
  isFeatured: false,
};

export default function NewAdminProductPage() {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormState>(initialState);
  const [images, setImages] = useState<File[]>([]);
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);

  const { data: categories, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const response = await apiClient.get<CategoriesResponse>('/categories');
      const payload = response.data.data;
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.categories) ? payload.categories : [];
    },
  });

  const parsedTags = useMemo(
    () =>
      form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    [form.tags]
  );

  const createMutation = useMutation({
    mutationFn: async () => {
      const payload = new FormData();
      payload.append('name', form.name.trim());
      payload.append('description', form.description.trim());
      payload.append('category', form.category);
      payload.append('brand', form.brand.trim());
      payload.append('price', String(Number(form.price || 0)));
      payload.append('stock', String(Number(form.stock || 0)));
      payload.append('sku', form.sku.trim());
      payload.append('isFeatured', String(form.isFeatured));
      payload.append('tags', JSON.stringify(parsedTags));

      if (form.compareAtPrice) {
        payload.append('compareAtPrice', String(Number(form.compareAtPrice)));
      }

      payload.append('primaryImageIndex', String(primaryImageIndex));
      images.forEach((file) => payload.append('images', file));

      const response = await apiClient.post('/products', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    },
    onSuccess: (response) => {
      toast.success('Product created successfully');
      const id = response?.data?._id;
      if (id) {
        router.push(`/admin/products/${id}/edit`);
        return;
      }
      router.push('/admin/products');
    },
    onError: (error: unknown) => {
      const message = (error as ApiError).response?.data?.message || 'Failed to create product';
      toast.error(message);
    },
  });

  const update = <K extends keyof ProductFormState>(key: K, value: ProductFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name || !form.description || !form.category || !form.price || !form.stock || !form.sku) {
      toast.error('Please complete all required fields');
      return;
    }

    if (images.length === 0) {
      toast.error('Please upload at least one product image');
      return;
    }

    createMutation.mutate();
  };

  const handleImagesChange = (nextImages: File[]) => {
    setImages(nextImages);
    setPrimaryImageIndex((prev) => {
      if (nextImages.length === 0) return 0;
      return prev >= nextImages.length ? 0 : prev;
    });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">New Product</h1>
        <p className="mt-1 text-sm text-gray-600">Create a new product listing for your catalog.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1 text-sm md:col-span-2">
            <span className="font-medium text-gray-700">Product Name *</span>
            <input
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm md:col-span-2">
            <span className="font-medium text-gray-700">Description *</span>
            <textarea
              rows={5}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Category *</span>
            <select
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            >
              <option value="">Select category</option>
              {isCategoriesLoading && <option disabled>Loading categories...</option>}
              {!isCategoriesLoading && (categories || []).length === 0 && (
                <option disabled>No categories found</option>
              )}
              {(Array.isArray(categories) ? categories : []).map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Brand</span>
            <input
              value={form.brand}
              onChange={(e) => update('brand', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Price (GHS) *</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => update('price', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Compare-at Price (GHS)</span>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.compareAtPrice}
              onChange={(e) => update('compareAtPrice', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">Stock *</span>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => update('stock', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm">
            <span className="font-medium text-gray-700">SKU *</span>
            <input
              value={form.sku}
              onChange={(e) => update('sku', e.target.value.toUpperCase())}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="space-y-1 text-sm md:col-span-2">
            <span className="font-medium text-gray-700">Tags (comma separated)</span>
            <input
              value={form.tags}
              onChange={(e) => update('tags', e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none"
            />
          </label>

          <label className="inline-flex items-center gap-2 text-sm text-gray-700 md:col-span-2">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => update('isFeatured', e.target.checked)}
              className="h-4 w-4"
            />
            Mark as featured product
          </label>

          <div className="md:col-span-2">
            <span className="mb-1 block text-sm font-medium text-gray-700">Product Images</span>
            <FileUpload
              value={images}
              onChange={handleImagesChange}
              maxFiles={8}
              showPrimarySelector
              primaryIndex={primaryImageIndex}
              onPrimaryIndexChange={setPrimaryImageIndex}
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push('/admin/products')}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="inline-flex items-center gap-2 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-50"
          >
            {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Create Product
          </button>
        </div>
      </form>
    </div>
  );
}
