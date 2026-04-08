'use client';

import { Heart, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { getProductStockLimit } from '@/lib/cart';
import { useCartStore } from '@/store/cart-store';
import { useWishlistStore } from '@/store/wishlist-store';
import type { Product } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface ProductDetailsProps {
  product: Product;
}

export function ProductDetails({ product }: ProductDetailsProps) {
  const [quantity, setQuantity] = useState(1);

  const addToCart = useCartStore((state) => state.addItem);
  const getItem = useCartStore((state) => state.getItem);
  const addToWishlist = useWishlistStore((state) => state.addProduct);
  const removeFromWishlist = useWishlistStore((state) => state.removeProduct);
  const inWishlist = useWishlistStore((state) => state.isInWishlist(product._id));

  const handleAddToCart = () => {
    const stockLimit = getProductStockLimit(product);
    const existingQuantity = getItem(product._id)?.quantity || 0;
    const remainingStock = stockLimit - existingQuantity;

    if (remainingStock <= 0) {
      toast.error(`Only ${stockLimit} item(s) available in stock`);
      return;
    }

    const quantityToAdd = Math.min(quantity, remainingStock);
    addToCart(product, quantityToAdd);

    if (quantityToAdd < quantity) {
      toast.success(`Added ${quantityToAdd} item(s). Reached stock limit.`);
      return;
    }

    toast.success(`Added ${quantityToAdd} item${quantityToAdd > 1 ? 's' : ''} to cart`);
  };

  const toggleWishlist = () => {
    if (inWishlist) {
      removeFromWishlist(product._id);
      toast.success('Removed from wishlist');
      return;
    }

    addToWishlist(product);
    toast.success('Added to wishlist');
  };

  return (
    <div className="space-y-5">
      {product.brand ? <p className="text-sm font-medium text-primary-600">{product.brand}</p> : null}

      <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>

      <div className="flex items-center gap-3">
        <p className="text-3xl font-bold text-gray-900">{formatCurrency(product.price)}</p>
        {product.compareAtPrice ? (
          <p className="text-lg text-gray-500 line-through">{formatCurrency(product.compareAtPrice)}</p>
        ) : null}
      </div>

      <p className="text-sm text-gray-600">{product.description}</p>

      <div className="flex items-center gap-3">
        <div className="inline-flex items-center rounded-md border border-gray-300">
          <button
            type="button"
            onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
            className="px-3 py-2 hover:bg-gray-100"
            aria-label="Decrease quantity"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="px-4 text-sm font-semibold">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((prev) => Math.min(product.stock, prev + 1))}
            className="px-3 py-2 hover:bg-gray-100"
            aria-label="Increase quantity"
            disabled={quantity >= product.stock}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <p className="text-xs text-gray-600">{product.stock} available</p>
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={product.stock === 0}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 px-4 py-3 font-semibold text-white hover:bg-primary-600 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          <ShoppingCart className="h-4 w-4" />
          Add to Cart
        </button>

        <button
          type="button"
          onClick={toggleWishlist}
          className={`rounded-lg border-2 px-3 py-3 ${
            inWishlist
              ? 'border-red-500 bg-red-50 text-red-500'
              : 'border-gray-300 bg-white text-gray-700 hover:border-red-500 hover:text-red-500'
          }`}
          aria-label="Toggle wishlist"
        >
          <Heart className={`h-5 w-5 ${inWishlist ? 'fill-current' : ''}`} />
        </button>
      </div>
    </div>
  );
}

export default ProductDetails;
