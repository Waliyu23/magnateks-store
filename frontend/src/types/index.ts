export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
  isVerified: boolean;
  avatar?: string;
  addresses?: Address[];
  createdAt?: string;
}

export interface Address {
  _id?: string;
  label: string;
  street: string;
  city: string;
  region: string;
  isDefault: boolean;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: Category;
  brand?: string;
  price: number;
  compareAtPrice?: number;
  images: ProductImage[];
  variants?: ProductVariant[];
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

export interface ProductImage {
  url: string;
  publicId: string;
  alt?: string;
  isPrimary?: boolean;
}

export interface ProductVariant {
  size?: string;
  color?: string;
  sku: string;
  price: number;
  stock: number;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  variant?: {
    size?: string;
    color?: string;
    sku: string;
    price?: number;
  };
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}

export interface Wishlist {
  products: Product[];
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  count?: number;
  total?: number;
  page?: number;
  pages?: number;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  brand?: string;
  search?: string;
  featured?: boolean;
  inStock?: boolean;
  sort?: 'price-asc' | 'price-desc' | 'name-asc' | 'name-desc' | 'rating' | 'popular';
  page?: number;
  limit?: number;
}
