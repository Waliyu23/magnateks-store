'use client';

import { Heart, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import ProductCard from '@/components/product/product-card';
import { useWishlistStore } from '@/store/wishlist-store';

export default function WishlistPage() {
  const products = useWishlistStore((state) => state.products);
  const clearWishlist = useWishlistStore((state) => state.clearWishlist);

  const handleClearWishlist = () => {
    if (confirm('Are you sure you want to clear your wishlist?')) {
      clearWishlist();
    }
  };

  if (products.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
        <Heart className="mx-auto h-12 w-12 text-gray-400" />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Your wishlist is empty</h1>
        <p className="mt-2 text-sm text-gray-600">Save products you love for later.</p>
        <Link
          href="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary-500 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-600"
        >
          <ShoppingBag size={18} />
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold text-gray-900">
            <Heart className="fill-red-500 text-red-500" size={28} />
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            {products.length} {products.length === 1 ? 'item' : 'items'} saved
          </p>
        </div>
        <button onClick={handleClearWishlist} className="text-sm font-medium text-red-600 hover:text-red-700">
          Clear Wishlist
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
