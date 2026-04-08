'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Check,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  Shield,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import toast from 'react-hot-toast';
import ProductCard from '@/components/product/product-card';
import ProductReviews from '@/components/product/product-reviews';
import { productApi } from '@/lib/api/products';
import { useCartStore } from '@/store/cart-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { formatCurrency } from '@/lib/utils';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['product', params.slug],
    queryFn: () => productApi.getProductBySlug(params.slug),
  });

  const relatedProductId = data?.data?._id;

  const { data: relatedData } = useQuery({
    queryKey: ['related-products', relatedProductId],
    queryFn: () => {
      if (!relatedProductId) {
        throw new Error('Missing product id');
      }
      return productApi.getRelatedProducts(relatedProductId);
    },
    enabled: Boolean(relatedProductId),
  });

  const product = data?.data;
  const relatedProducts = relatedData?.data || [];

  const addToCart = useCartStore((state) => state.addItem);
  const addToWishlist = useWishlistStore((state) => state.addProduct);
  const removeFromWishlist = useWishlistStore((state) => state.removeProduct);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-12 animate-pulse md:grid-cols-2">
          <div>
            <div className="mb-4 aspect-square rounded-2xl bg-gray-200" />
            <div className="grid grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-square rounded-lg bg-gray-200" />
              ))}
            </div>
          </div>
          <div>
            <div className="mb-4 h-8 w-3/4 rounded bg-gray-200" />
            <div className="mb-6 h-12 w-1/2 rounded bg-gray-200" />
            <div className="mb-6 h-32 rounded bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="mb-4 font-display text-4xl font-bold">Product Not Found</h1>
        <p className="mb-8 text-gray-600">The product you are looking for does not exist.</p>
        <Link
          href="/products"
          className="rounded-lg bg-primary-500 px-6 py-3 text-white transition-colors hover:bg-primary-600"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`Added ${quantity} ${quantity > 1 ? 'items' : 'item'} to cart`);
  };

  const handleToggleWishlist = () => {
    if (isInWishlist(product._id)) {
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
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Link href="/" className="hover:text-primary-500">
            Home
          </Link>
          <ChevronRight size={16} />
          <Link href="/products" className="hover:text-primary-500">
            Products
          </Link>
          <ChevronRight size={16} />
          <Link href={`/categories/${product.category.slug}`} className="hover:text-primary-500">
            {product.category.name}
          </Link>
          <ChevronRight size={16} />
          <span className="font-medium text-gray-900">{product.name}</span>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative mb-4 aspect-square overflow-hidden rounded-2xl bg-gray-100"
            >
              {product.images[selectedImage] && (
                <Image
                  src={product.images[selectedImage].url}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                />
              )}
              {discountPercentage > 0 && (
                <div className="absolute left-4 top-4 rounded-lg bg-red-500 px-4 py-2 font-bold text-white">
                  {discountPercentage}% OFF
                </div>
              )}
            </motion.div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                      selectedImage === index
                        ? 'scale-105 border-primary-500'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Image
                      src={image.url}
                      alt={`${product.name} ${index + 1}`}
                      width={100}
                      height={100}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            {product.brand && <p className="mb-2 font-medium text-primary-600">{product.brand}</p>}

            <h1 className="mb-4 font-display text-4xl font-bold text-gray-900">{product.name}</h1>

            <div className="mb-6 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={20}
                      className={
                        i < Math.round(product.averageRating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }
                    />
                  ))}
                </div>
                <span className="font-medium">{product.averageRating.toFixed(1)}</span>
                <span className="text-gray-500">({product.reviewCount} reviews)</span>
              </div>
              <span className="text-gray-400">|</span>
              <span className="text-sm text-gray-600">{product.soldCount} sold</span>
            </div>

            <div className="mb-6 flex items-baseline gap-4">
              <span className="text-4xl font-bold text-gray-900">{formatCurrency(product.price)}</span>
              {product.compareAtPrice && (
                <span className="text-2xl text-gray-500 line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
            </div>

            <div className="mb-6">
              {product.stock > 0 ? (
                <div className="flex items-center gap-2 text-green-600">
                  <Check size={20} />
                  <span className="font-medium">In Stock ({product.stock} available)</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-red-600">
                  <span className="font-medium">Out of Stock</span>
                </div>
              )}
            </div>

            <div className="mb-6">
              <h3 className="mb-2 text-lg font-semibold">Description</h3>
              <p className="leading-relaxed text-gray-600">{product.description}</p>
            </div>

            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="mb-6">
                <h3 className="mb-3 text-lg font-semibold">Specifications</h3>
                <div className="grid gap-2">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between border-b border-gray-100 py-2">
                      <span className="text-gray-600">{key}</span>
                      <span className="font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-6">
              <h3 className="mb-3 font-semibold">Quantity</h3>
              <div className="flex items-center gap-4">
                <div className="flex items-center rounded-lg border-2 border-gray-300">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-3 transition-colors hover:bg-gray-50"
                    disabled={quantity <= 1}
                  >
                    <Minus size={20} />
                  </button>
                  <span className="min-w-[60px] px-6 py-3 text-center font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-4 py-3 transition-colors hover:bg-gray-50"
                    disabled={quantity >= product.stock}
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <span className="text-sm text-gray-600">Max: {product.stock} available</span>
              </div>
            </div>

            <div className="mb-8 flex gap-4">
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-500 py-4 text-lg font-semibold text-white transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                <ShoppingCart size={24} />
                Add to Cart
              </button>
              <button
                onClick={handleToggleWishlist}
                className={`rounded-xl border-2 p-4 transition-all ${
                  isInWishlist(product._id)
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-300 hover:border-red-500 hover:bg-red-50'
                }`}
              >
                <Heart
                  size={24}
                  className={
                    isInWishlist(product._id) ? 'fill-red-500 text-red-500' : 'text-gray-600'
                  }
                />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-gray-200 pt-6">
              <div className="text-center">
                <Truck className="mx-auto mb-2 text-primary-600" size={24} />
                <p className="text-sm font-medium">Free Delivery</p>
                <p className="text-xs text-gray-600">Orders over GHS 200</p>
              </div>
              <div className="text-center">
                <Shield className="mx-auto mb-2 text-primary-600" size={24} />
                <p className="text-sm font-medium">Secure Payment</p>
                <p className="text-xs text-gray-600">100% protected</p>
              </div>
              <div className="text-center">
                <RotateCcw className="mx-auto mb-2 text-primary-600" size={24} />
                <p className="text-sm font-medium">Easy Returns</p>
                <p className="text-xs text-gray-600">7-day policy</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <ProductReviews productId={product._id} />
      </div>

      {relatedProducts.length > 0 && (
        <div className="bg-gray-50 py-16">
          <div className="container mx-auto px-4">
            <h2 className="mb-8 font-display text-3xl font-bold">Related Products</h2>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
              {relatedProducts.slice(0, 4).map((relatedProduct) => (
                <ProductCard key={relatedProduct._id} product={relatedProduct} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
