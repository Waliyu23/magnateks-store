'use client';

import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CreditCard,
  Heart,
  Shield,
  ShoppingCart,
  Star,
  TrendingUp,
  Truck,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getProductStockLimit } from '@/lib/cart';
import { categoryApi, productApi } from '@/lib/api/products';
import { getPrimaryProductImage } from '@/lib/media';
import { useCartStore } from '@/store/cart-store';
import { useWishlistStore } from '@/store/wishlist-store';
import { Product } from '@/types';
import { formatCurrency } from '@/lib/utils';

const heroSlides = [
  {
    src: '/images/hero/1-Ladies%27-Fashion.jpg',
    label: "Ladies' Fashion",
    href: '/categories/ladies-fashion-accessories',
  },
  {
    src: '/images/hero/2-Men%27s-Fashion.webp',
    label: "Men's Fashion",
    href: '/categories/mens-fashion-accessories',
  },
  {
    src: '/images/hero/3-Computers%2CLaptops%26Accessories.jpg',
    label: 'Computers & Accessories',
    href: '/categories/computers-laptops-accessories',
  },
  {
    src: '/images/hero/4-Mobile%26Accessories.jpg',
    label: 'Mobile & Accessories',
    href: '/categories/mobile-electronic-accessories',
  },
  {
    src: '/images/hero/5-Electronics.jpg',
    label: 'Electronics',
    href: '/categories/electronics',
  },
] as const;

export default function HomePage() {
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);

  const { data: featuredData, isLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: () => productApi.getFeaturedProducts(8),
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await categoryApi.getCategories();
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  const featuredProducts = featuredData?.data || [];
  const categories = categoriesData || [];

  const addToCart = useCartStore((state) => state.addItem);
  const getItem = useCartStore((state) => state.getItem);
  const addToWishlist = useWishlistStore((state) => state.addProduct);
  const isInWishlist = useWishlistStore((state) => state.isInWishlist);

  const handleAddToCart = (product: Product) => {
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

  const handleToggleWishlist = (product: Product) => {
    if (isInWishlist(product._id)) {
      toast.success('Already in wishlist');
    } else {
      addToWishlist(product);
      toast.success('Added to wishlist');
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveHeroSlide((previous) => (previous + 1) % heroSlides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: Truck,
      title: 'Free Delivery',
      description: 'On orders over GHS 200',
    },
    {
      icon: Shield,
      title: 'Secure Payment',
      description: 'Mobile Money & Cards',
    },
    {
      icon: CreditCard,
      title: 'Easy Returns',
      description: '7-day return policy',
    },
    {
      icon: Zap,
      title: 'Fast Shipping',
      description: 'Same day delivery in Accra',
    },
  ];

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={heroSlides[activeHeroSlide].src}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
              className="absolute inset-0"
            >
              <Image
                src={heroSlides[activeHeroSlide].src}
                alt={heroSlides[activeHeroSlide].label}
                fill
                priority={activeHeroSlide === 0}
                className="object-cover"
                sizes="100vw"
              />
            </motion.div>
          </AnimatePresence>

          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/35" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,107,53,0.28),transparent_42%)]" />
        </div>

        <div className="container relative mx-auto px-4 py-16 md:py-24 lg:py-28">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-4 inline-block"
            >
              <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-sm">
                <TrendingUp className="text-orange-200" size={16} />
                <span className="text-sm font-medium text-white/90">Ghana&apos;s #1 Online Store</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05 }}
              className="mb-6 font-display text-5xl font-bold leading-tight text-white md:text-6xl lg:text-7xl"
            >
              Shop Smart,
              <br />
              <span className="text-orange-200">Live Better</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="mb-8 max-w-2xl text-lg leading-relaxed text-white/90 md:text-xl"
            >
              Discover amazing deals on electronics, fashion, and essentials. Pay with mobile
              money, enjoy fast delivery, and shop with confidence.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="mb-8 flex flex-wrap gap-4"
            >
              <Link
                href={heroSlides[activeHeroSlide].href}
                className="group inline-flex items-center gap-2 rounded-xl bg-primary-500 px-8 py-4 font-semibold text-white shadow-lg transition-all hover:bg-primary-600 hover:shadow-xl"
              >
                Explore {heroSlides[activeHeroSlide].label}
                <ArrowRight className="transition-transform group-hover:translate-x-1" size={20} />
              </Link>

              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-8 py-4 font-semibold text-white backdrop-blur-sm transition-all hover:border-white hover:bg-white/20"
              >
                Browse Products
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-wrap items-center gap-3"
            >
              {heroSlides.map((slide, index) => (
                <button
                  key={slide.src}
                  type="button"
                  onClick={() => setActiveHeroSlide(index)}
                  className={`h-2.5 rounded-full transition-all ${
                    activeHeroSlide === index ? 'w-10 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/70'
                  }`}
                  aria-label={`Go to ${slide.label}`}
                />
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-y border-gray-200 bg-white py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex flex-col items-center gap-3 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-100">
                  <feature.icon className="text-primary-600" size={28} />
                </div>
                <div>
                  <h3 className="mb-1 font-semibold text-gray-900">{feature.title}</h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-gray-50 py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="mb-4 font-display text-4xl font-bold text-gray-900 md:text-5xl">
              Shop by Category
            </h2>
            <p className="mx-auto max-w-2xl text-xl text-gray-600">
              Browse our wide range of products across different categories
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((category, index) => (
              <motion.div
                key={category._id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                viewport={{ once: true }}
              >
                <Link href={`/categories/${category.slug}`}>
                  <div className="group relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 transition-all duration-300 hover:shadow-xl">
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <h3 className="mb-1 font-display text-xl font-bold text-white">{category.name}</h3>
                      {category.description && (
                        <p className="line-clamp-2 text-sm text-white/80">{category.description}</p>
                      )}
                    </div>
                    <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white opacity-0 transition-opacity group-hover:opacity-100">
                      <ArrowRight className="text-primary-600" size={20} />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="mb-12 text-center"
          >
            <h2 className="mb-4 font-display text-4xl font-bold text-gray-900 md:text-5xl">
              Featured Products
            </h2>
            <p className="mx-auto max-w-2xl text-xl text-gray-600">
              Handpicked products with the best deals for you
            </p>
          </motion.div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="mb-4 aspect-square rounded-2xl bg-gray-200" />
                  <div className="mb-2 h-4 rounded bg-gray-200" />
                  <div className="h-4 w-2/3 rounded bg-gray-200" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {featuredProducts.map((product, index) => (
                <motion.div
                  key={product._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  viewport={{ once: true }}
                  className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:shadow-xl"
                >
                  <Link href={`/products/${product.slug}`}>
                    <div className="relative aspect-square bg-gray-100">
                      <Image
                        src={getPrimaryProductImage(product.images)}
                        alt={product.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      {product.compareAtPrice && (
                        <div className="absolute left-3 top-3 rounded-lg bg-red-500 px-3 py-1 text-xs font-bold text-white">
                          {Math.round(
                            ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
                          )}
                          % OFF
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
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock === 0}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary-500 py-2.5 font-medium text-white transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:bg-gray-300"
                      >
                        <ShoppingCart size={18} />
                        Add
                      </button>
                      <button
                        onClick={() => handleToggleWishlist(product)}
                        className={`rounded-lg border-2 p-2.5 transition-all ${
                          isInWishlist(product._id)
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-300 hover:border-red-500 hover:bg-red-50'
                        }`}
                      >
                        <Heart
                          size={18}
                          className={
                            isInWishlist(product._id)
                              ? 'fill-red-500 text-red-500'
                              : 'text-gray-600'
                          }
                        />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-12 text-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-8 py-4 font-semibold text-white shadow-lg transition-all hover:bg-primary-600 hover:shadow-xl"
            >
              View All Products
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-br from-primary-500 to-secondary-500 py-16">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center text-white">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="mb-4 font-display text-4xl font-bold">Get Exclusive Deals</h2>
              <p className="mb-8 text-xl text-white/90">
                Subscribe to our newsletter and never miss out on amazing offers.
              </p>
              <form className="mx-auto flex max-w-xl flex-col gap-4 sm:flex-row">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 rounded-xl px-6 py-4 text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-white px-8 py-4 font-semibold text-primary-600 transition-colors hover:bg-gray-100"
                >
                  Subscribe
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
