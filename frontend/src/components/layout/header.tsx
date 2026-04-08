'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import SearchAutocomplete from '@/components/layout/search-autocomplete';
import { useAuthStore } from '@/store/auth-store';
import { useCartStore } from '@/store/cart-store';

export default function Header() {
  const [mounted, setMounted] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const itemCount = useCartStore((state) => state.getItemCount());
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const safeItemCount = mounted ? itemCount : 0;
  const safeIsAuthenticated = mounted ? isAuthenticated : false;
  const safeUser = mounted ? user : null;

  const navigation = [
    { name: "Ladies' Fashion", href: '/categories/ladies-fashion-accessories' },
    { name: "Men's Fashion", href: '/categories/mens-fashion-accessories' },
    { name: 'Electronics', href: '/categories/computers-laptops-accessories' },
    { name: 'Mobile & Accessories', href: '/categories/mobile-electronic-accessories' },
    { name: 'Home & Kitchen', href: '/categories/home-kitchen-appliances' },
  ];

  const handleLogout = () => {
    clearAuth();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <div className="bg-primary-500 py-2 text-white">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between text-sm">
            <p className="font-medium">Free delivery on orders over GHS 200 | Shop with Mobile Money</p>
            <div className="hidden gap-4 md:flex">
              <span>+233 24 123 4567</span>
              <span>support@magnateks.store</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="rounded-lg p-2 transition-colors hover:bg-gray-100 md:hidden"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500">
              <span className="text-xl font-bold text-white">M</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="font-display text-xl font-bold text-gray-900">Magnateks</h1>
              <p className="text-xs text-gray-500">Ghana&apos;s Premier Store</p>
            </div>
          </Link>

          <nav className="hidden flex-1 items-center justify-center gap-6 md:flex">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="group relative font-medium text-gray-700 transition-colors hover:text-primary-500"
              >
                {item.name}
                <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-primary-500 transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 md:gap-4">
            <button
              onClick={() => setIsSearchOpen(true)}
              className="rounded-lg p-2 transition-colors hover:bg-gray-100"
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            <Link
              href="/wishlist"
              className="hidden rounded-lg p-2 transition-colors hover:bg-gray-100 sm:block"
              aria-label="Wishlist"
            >
              <Heart size={20} />
            </Link>

            <Link
              href="/cart"
              className="relative rounded-lg p-2 transition-colors hover:bg-gray-100"
              aria-label="Shopping cart"
            >
              <ShoppingCart size={20} />
              {safeItemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-xs font-medium text-white">
                  {safeItemCount}
                </span>
              )}
            </Link>

            {safeIsAuthenticated ? (
              <div className="group relative">
                <button className="rounded-lg p-2 transition-colors hover:bg-gray-100">
                  <User size={20} />
                </button>
                <div className="invisible absolute right-0 top-full mt-2 w-48 rounded-lg border border-gray-200 bg-white opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100">
                  <div className="border-b border-gray-200 p-3">
                    <p className="text-sm font-medium">
                      {safeUser?.firstName} {safeUser?.lastName}
                    </p>
                    <p className="text-xs text-gray-500">{safeUser?.email}</p>
                  </div>
                  <Link
                    href="/account"
                    className="block px-4 py-2 text-sm transition-colors hover:bg-gray-50"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/profile"
                    className="block px-4 py-2 text-sm transition-colors hover:bg-gray-50"
                  >
                    My Profile
                  </Link>
                  <Link
                    href="/orders"
                    className="block px-4 py-2 text-sm transition-colors hover:bg-gray-50"
                  >
                    My Orders
                  </Link>
                  <Link
                    href="/wishlist"
                    className="block px-4 py-2 text-sm transition-colors hover:bg-gray-50"
                  >
                    Wishlist
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full px-4 py-2 text-left text-sm text-red-600 transition-colors hover:bg-gray-50"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-600 sm:block"
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-gray-200 bg-white md:hidden"
          >
            <nav className="container mx-auto flex flex-col gap-2 px-4 py-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-lg px-4 py-3 font-medium transition-colors hover:bg-gray-50"
                >
                  {item.name}
                </Link>
              ))}
              <div className="my-2 border-t border-gray-200" />
              {!safeIsAuthenticated && (
                <>
                  <Link
                    href="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-lg bg-primary-500 px-4 py-3 text-center font-medium text-white transition-colors hover:bg-primary-600"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="rounded-lg border border-primary-500 px-4 py-3 text-center font-medium text-primary-500 transition-colors hover:bg-primary-50"
                  >
                    Register
                  </Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-20"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">Search Products</h2>
                <button
                  onClick={() => setIsSearchOpen(false)}
                  className="rounded-lg p-2 transition-colors hover:bg-gray-100"
                >
                  <X size={24} />
                </button>
              </div>
              <SearchAutocomplete onClose={() => setIsSearchOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
