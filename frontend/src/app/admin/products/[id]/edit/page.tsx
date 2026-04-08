'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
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

interface ProductImage {
  url: string;
  publicId: string;
  alt?: string;
  isPrimary?: boolean;
}

interface ProductRecord {
  _id: string;
  name: string;
  description: string;
  category: string | { _id: string; name: string };
  brand?: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  sku: string;
  tags?: string[];
  isFeatured: boolean;
  isActive: boolean;
  images: ProductImage[];
}

interface ProductResponse {
  success: boolean;
  data: ProductRecord;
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
  isActive: boolean;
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
  isActive: true,
};

export default function EditAdminProductPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<ProductFormState>(initialState);
  const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [replaceImages, setReplaceImages] = useState(false);
  const [primaryImagePublicId, setPrimaryImagePublicId] = useState('');
  const [newPrimaryImageIndex, setNewPrimaryImageIndex] = useState(0);

  const { data: categories, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const response = await apiClient.get<CategoriesResponse>('/categories');
      const payload = response.data.data;
      if (Array.isArray(payload)) return payload;
      return Array.isArray(payload?.categories) ? payload.categories : [];
    },
  });

  const { data: productData, isLoading } = useQuery({
    queryKey: ['admin-product', params.id],
    queryFn: async () => {
      const response = await apiClient.get<ProductResponse>(`/products/id/${params.id}`);
      return response.data.data;
    },
  });

  useEffect(() => {
    if (!productData) return;
    setForm({
      name: productData.name || '',
      description: productData.description || '',
      category:
        typeof productData.category === 'string'
          ? productData.category
          : productData.category?._id || '',
      brand: productData.brand || '',
      price: String(productData.price ?? ''),
      compareAtPrice:
        productData.compareAtPrice !== undefined && productData.compareAtPrice !== null
          ? String(productData.compareAtPrice)
          : '',
      stock: String(productData.stock ?? ''),
      sku: productData.sku || '',
      tags: (productData.tags || []).join(', '),
      isFeatured: Boolean(productData.isFeatured),
      isActive: Boolean(productData.isActive),
    });
    const loadedImages = productData.images || [];
    setExistingImages(loadedImages);
    setPrimaryImagePublicId(
      loadedImages.find((image) => image.isPrimary)?.publicId || loadedImages[0]?.publicId || ''
    );
    setNewPrimaryImageIndex(0);
  }, [productData]);

  const parsedTags = useMemo(
    () =>
      form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    [form.tags]
  );

  const updateMutation = useMutation({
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
      payload.append('isActive', String(form.isActive));
      payload.append('replaceImages', String(replaceImages));

      if (parsedTags.length > 0) {
        payload.append('tags', JSON.stringify(parsedTags));
      }

      if (form.compareAtPrice) {
        payload.append('compareAtPrice', String(Number(form.compareAtPrice)));
      }

      if (replaceImages) {
        payload.append('primaryImageIndex', String(newPrimaryImageIndex));
      } else if (primaryImagePublicId) {
        payload.append('primaryImagePublicId', primaryImagePublicId);
      }

      newImages.forEach((file) => payload.append('images', file));

      const response = await apiClient.put(`/products/${params.id}`, payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    },
    onSuccess: (response) => {
      toast.success('Product updated successfully');
      const updated = response?.data;
      if (updated?.images) {
        setExistingImages(updated.images);
        setPrimaryImagePublicId(
          updated.images.find((image: ProductImage) => image.isPrimary)?.publicId ||
            updated.images[0]?.publicId ||
            ''
        );
      }
      setNewImages([]);
      setReplaceImages(false);
      setNewPrimaryImageIndex(0);
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-product', params.id] });
    },
    onError: (error: unknown) => {
      const message = (error as ApiError).response?.data?.message || 'Failed to update product';
      toast.error(message);
    },
  });

  const deleteImageMutation = useMutation({
    mutationFn: async (publicId: string) => {
      const encodedId = encodeURIComponent(publicId);
      const response = await apiClient.delete(`/products/${params.id}/images/${encodedId}`);
      return response.data;
    },
    onSuccess: (response) => {
      toast.success('Image removed');
      if (Array.isArray(response?.data)) {
        setExistingImages(response.data);
        setPrimaryImagePublicId(
          response.data.find((image: ProductImage) => image.isPrimary)?.publicId ||
            response.data[0]?.publicId ||
            ''
        );
      }
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      queryClient.invalidateQueries({ queryKey: ['admin-product', params.id] });
    },
    onError: (error: unknown) => {
      const message = (error as ApiError).response?.data?.message || 'Failed to remove image';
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

    updateMutation.mutate();
  };

  const handleNewImagesChange = (files: File[]) => {
    setNewImages(files);
    setNewPrimaryImageIndex((prev) => {
      if (files.length === 0) return 0;
      return prev >= files.length ? 0 : prev;
    });
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-lg border border-gray-200 bg-white">
        <Loader2 className="h-6 w-6 animate-spin text-primary-500" />
      </div>
    );
  }

  if (!productData) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-gray-900">Product not found</h1>
        <p className="mt-2 text-sm text-gray-600">This product may have been removed.</p>
        <button
          onClick={() => router.push('/admin/products')}
          className="mt-4 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
        >
          Back to Products
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
        <p className="mt-1 text-sm text-gray-600">Update product details, stock, and images.</p>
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

          <div className="grid gap-2 md:col-span-2 md:grid-cols-3">
            <label className="inline-flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => update('isFeatured', e.target.checked)}
                className="h-4 w-4"
              />
              Mark as featured
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => update('isActive', e.target.checked)}
                className="h-4 w-4"
              />
              Product is active
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={replaceImages}
                onChange={(e) => setReplaceImages(e.target.checked)}
                className="h-4 w-4"
              />
              Replace existing images
            </label>
          </div>

          <div className="space-y-3 md:col-span-2">
            <span className="block text-sm font-medium text-gray-700">Existing Images</span>
            {existingImages.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {existingImages.map((image) => (
                  <div key={image.publicId} className="relative overflow-hidden rounded-md border border-gray-200">
                    <div className="relative aspect-square">
                      <Image src={image.url} alt={image.alt || form.name} fill className="object-cover" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrimaryImagePublicId(image.publicId)}
                      className={`absolute bottom-1 left-1 rounded px-2 py-0.5 text-xs font-semibold ${
                        primaryImagePublicId === image.publicId
                          ? 'bg-primary-500 text-white'
                          : 'bg-black/60 text-white hover:bg-black/80'
                      }`}
                    >
                      {primaryImagePublicId === image.publicId ? 'Main' : 'Set Main'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteImageMutation.mutate(image.publicId)}
                      disabled={deleteImageMutation.isPending}
                      className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80 disabled:opacity-50"
                      aria-label="Remove image"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No images on this product yet.</p>
            )}
          </div>

          <div className="md:col-span-2">
            <span className="mb-1 block text-sm font-medium text-gray-700">Upload New Images</span>
            <FileUpload
              value={newImages}
              onChange={handleNewImagesChange}
              maxFiles={8}
              showPrimarySelector={replaceImages}
              primaryIndex={newPrimaryImageIndex}
              onPrimaryIndexChange={setNewPrimaryImageIndex}
            />
            {!replaceImages && (
              <p className="mt-2 text-xs text-gray-500">
                New uploads will be appended. Use “Set Main” on existing images to choose the featured
                image.
              </p>
            )}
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
            disabled={updateMutation.isPending}
            className="inline-flex items-center gap-2 rounded-md bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-50"
          >
            {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}
