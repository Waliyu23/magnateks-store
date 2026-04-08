'use client';

import { Heart, ShoppingCart, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { getProductStockLimit } from '@/lib/cart';
import { getPrimaryProductImage } from '@/lib/media';
import { useCartStore } from '@/store/cart-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { Product } from '@/types';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addItem);
  const getItem = useCartStore((state) => state.getItem);
  const addToWishlist = useWishlistStore((state) => state.addProduct);
  const removeFromWishlist = useWishlistStore((state) => state.removeProduct);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist);

  const inWishlist = isInWishlist(product._id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const stockLimit = getProductStockLimit(product);
    if (stockLimit <= 0) {
      toast.error('This product is out of stock');
      return;
    }

    const existingQuantity = getItem(product._id)?.quantity || 0;
    if (existingQuantity >= stockLimit) {
      toast.error(`Only ${stockLimit} item(s) available in stock`);
      return;
    }

    addToCart(product, 1);
    toast.success('Added to cart');
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      removeFromWishlist(product._id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist(product);
      toast.success('Added to wishlist');
    }
  };

  const discountPercentage = product.compareAtPrice
    ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
    : 0;

  return (
    <div className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:shadow-xl">
      <Link href={`/products/${product.slug}`}>
        <div className="relative aspect-square bg-gray-100">
          <Image
            src={getPrimaryProductImage(product.images)}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />

          {discountPercentage > 0 && (
            <div className="absolute left-3 top-3 rounded-lg bg-red-500 px-3 py-1 text-xs font-bold text-white">
              {discountPercentage}% OFF
            </div>
          )}

          {product.stock === 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
              <span className="rounded-lg bg-white px-4 py-2 font-semibold text-gray-900">
                Out of Stock
              </span>
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="mb-2 line-clamp-2 font-semibold text-gray-900 transition-colors group-hover:text-primary-600">
            {product.name}
          </h3>
        </Link>

        {product.brand && <p className="mb-2 text-sm text-gray-500">{product.brand}</p>}

        <div className="mb-3 flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Star className="fill-yellow-400 text-yellow-400" size={16} />
            <span className="text-sm font-medium">{product.averageRating.toFixed(1)}</span>
          </div>
          <span className="text-sm text-gray-500">({product.reviewCount})</span>
        </div>

        <div className="mb-4 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-gray-900">{formatCurrency(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-gray-500 line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 py-2.5 font-medium text-white transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            <ShoppingCart size={18} />
            Add
          </button>
          <button
            onClick={handleToggleWishlist}
            className={`rounded-lg border-2 p-2.5 transition-all ${
              inWishlist
                ? 'border-red-500 bg-red-50'
                : 'border-gray-300 hover:border-red-500 hover:bg-red-50'
            }`}
          >
            <Heart
              size={18}
              className={inWishlist ? 'fill-red-500 text-red-500' : 'text-gray-600'}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
