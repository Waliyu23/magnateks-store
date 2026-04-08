import type { CategoryName } from '../constants/categories';

export interface ProductImageType {
  url: string;
  publicId: string;
  alt?: string;
}

export interface ProductVariantType {
  size?: string;
  color?: string;
  sku: string;
  price: number;
  stock: number;
}

export interface ProductType {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  categoryName?: CategoryName;
  brand?: string;
  price: number;
  compareAtPrice?: number;
  images: ProductImageType[];
  variants?: ProductVariantType[];
  stock: number;
  sku: string;
  tags?: string[];
  specifications?: Record<string, string>;
  isActive: boolean;
  isFeatured: boolean;
  averageRating: number;
  reviewCount: number;
  soldCount: number;
  createdAt: string;
  updatedAt: string;
}
