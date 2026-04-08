'use client';

import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { getProductStockLimit } from '@/lib/cart';
import { getPrimaryProductImage } from '@/lib/media';
import { useCartStore } from '@/store/cart-store';
import { formatCurrency } from '@/lib/utils';

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const getTotal = useCartStore((state) => state.getTotal());
  const clearCart = useCartStore((state) => state.clearCart);

  const subtotal = getTotal;
  const shipping = subtotal > 200 ? 0 : 20;
  const total = subtotal + shipping;

  const handleUpdateQuantity = (productId: string, newQuantity: number, variantSku?: string) => {
    if (newQuantity < 1) {
      handleRemove(productId, variantSku);
      return;
    }
    updateQuantity(productId, newQuantity, variantSku);
  };

  const handleRemove = (productId: string, variantSku?: string) => {
    removeItem(productId, variantSku);
    toast.success('Removed from cart');
  };

  const handleClearCart = () => {
    if (confirm('Are you sure you want to clear your cart?')) {
      clearCart();
      toast.success('Cart cleared');
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="px-4 py-16 text-center">
          <div className="mb-6 text-8xl">Cart</div>
          <h1 className="mb-4 font-display text-4xl font-bold text-gray-900">Your cart is empty</h1>
          <p className="mb-8 text-xl text-gray-600">Add some products to get started.</p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-8 py-4 font-semibold text-white transition-colors hover:bg-primary-600"
          >
            <ShoppingBag size={20} />
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 font-display text-4xl font-bold text-gray-900">Shopping Cart</h1>
            <p className="text-gray-600">
              {items.length} {items.length === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            onClick={handleClearCart}
            className="flex items-center gap-2 font-medium text-red-600 hover:text-red-700"
          >
            <Trash2 size={18} />
            Clear Cart
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => {
              const price = item.variant?.price || item.product.price;
              const itemTotal = price * item.quantity;
              const stockLimit = getProductStockLimit(item.product, item.variant?.sku);

              return (
                <div
                  key={`${item.product._id}-${item.variant?.sku || 'default'}`}
                  className="rounded-2xl border border-gray-200 bg-white p-6"
                >
                  <div className="flex gap-6">
                    <Link href={`/products/${item.product.slug}`} className="flex-shrink-0">
                      <div className="relative h-32 w-32 overflow-hidden rounded-xl bg-gray-100">
                        <Image
                          src={getPrimaryProductImage(item.product.images)}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    </Link>

                    <div className="flex-1">
                      <Link href={`/products/${item.product.slug}`}>
                        <h3 className="mb-2 text-lg font-semibold text-gray-900 transition-colors hover:text-primary-600">
                          {item.product.name}
                        </h3>
                      </Link>

                      {item.product.brand && <p className="mb-2 text-sm text-gray-600">{item.product.brand}</p>}

                      {item.variant && (
                        <div className="mb-3 flex gap-3">
                          {item.variant.size && (
                            <span className="text-sm text-gray-600">
                              Size: <span className="font-medium">{item.variant.size}</span>
                            </span>
                          )}
                          {item.variant.color && (
                            <span className="text-sm text-gray-600">
                              Color: <span className="font-medium">{item.variant.color}</span>
                            </span>
                          )}
                        </div>
                      )}

                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center rounded-lg border-2 border-gray-300">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item.product._id, item.quantity - 1, item.variant?.sku)
                            }
                            className="px-3 py-2 transition-colors hover:bg-gray-50"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="min-w-[40px] px-4 py-2 text-center font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item.product._id, item.quantity + 1, item.variant?.sku)
                            }
                            className="px-3 py-2 transition-colors hover:bg-gray-50"
                            disabled={item.quantity >= stockLimit}
                            aria-label="Increase quantity"
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900">{formatCurrency(itemTotal)}</p>
                            <p className="text-sm text-gray-600">{formatCurrency(price)} each</p>
                          </div>
                          <button
                            onClick={() => handleRemove(item.product._id, item.variant?.sku)}
                            className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50"
                            aria-label="Remove item"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="mb-6 font-display text-2xl font-bold">Order Summary</h2>

              <div className="mb-6 space-y-4">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold">{formatCurrency(subtotal)}</span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span className="font-semibold">
                    {shipping === 0 ? <span className="text-green-600">FREE</span> : formatCurrency(shipping)}
                  </span>
                </div>

                {subtotal < 200 && (
                  <div className="rounded-lg bg-blue-50 p-3 text-sm text-gray-600">
                    Add {formatCurrency(200 - subtotal)} more for free delivery!
                  </div>
                )}

                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold">Total</span>
                    <span className="text-3xl font-bold text-gray-900">{formatCurrency(total)}</span>
                  </div>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary-500 py-4 font-semibold text-white transition-colors hover:bg-primary-600"
              >
                Proceed to Checkout
                <ArrowRight size={20} />
              </Link>

              <Link href="/products" className="block text-center font-medium text-primary-600 hover:text-primary-700">
                Continue Shopping
              </Link>

              <div className="mt-6 border-t border-gray-200 pt-6">
                <p className="mb-3 text-sm text-gray-600">We Accept:</p>
                <div className="flex flex-wrap gap-2">
                  {['MTN MoMo', 'Vodafone Cash', 'AirtelTigo', 'Visa'].map((method) => (
                    <div key={method} className="rounded bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700">
                      {method}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
