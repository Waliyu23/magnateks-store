'use client';

import { Facebook, Instagram, Mail, MapPin, Phone, Twitter } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
  const categories = [
    { name: "Ladies' Fashion", href: '/categories/ladies-fashion-accessories' },
    { name: "Men's Fashion", href: '/categories/mens-fashion-accessories' },
    { name: 'Computers & Laptops', href: '/categories/computers-laptops-accessories' },
    { name: 'Mobile & Electronics', href: '/categories/mobile-electronic-accessories' },
  ];

  const customerService = [
    { name: 'Help Center', href: '/help' },
    { name: 'Track Order', href: '/track-order' },
    { name: 'Returns & Refunds', href: '/returns' },
    { name: 'Shipping Info', href: '/shipping' },
    { name: 'FAQ', href: '/faq' },
  ];

  const aboutUs = [
    { name: 'About Magnateks', href: '/about' },
    { name: 'Contact Us', href: '/contact' },
    { name: 'Careers', href: '/careers' },
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms & Conditions', href: '/terms' },
  ];

  const paymentMethods = ['MTN MoMo', 'Vodafone Cash', 'AirtelTigo', 'Visa', 'Mastercard'];

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div>
              <h3 className="mb-2 font-display text-2xl font-bold text-white">
                Subscribe to Our Newsletter
              </h3>
              <p className="text-white/90">
                Get the latest deals and exclusive offers delivered to your inbox
              </p>
            </div>
            <form className="flex w-full gap-2 md:w-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-white md:w-80"
              />
              <button
                type="submit"
                className="rounded-lg bg-white px-6 py-3 font-medium text-primary-500 transition-colors hover:bg-gray-100"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500">
                <span className="text-xl font-bold text-white">M</span>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-white">Magnateks</h3>
                <p className="text-xs text-gray-400">Ghana&apos;s Premier Store</p>
              </div>
            </div>
            <p className="mb-4 text-sm">
              Your trusted online marketplace for electronics, fashion, and household essentials in
              Ghana.
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <MapPin size={16} />
                <span>Accra, Ghana</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={16} />
                <span>+233 24 123 4567</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail size={16} />
                <span>support@magnateks.store</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="mb-4 font-semibold text-white">Shop by Category</h4>
            <ul className="space-y-2 text-sm">
              {categories.map((category) => (
                <li key={category.name}>
                  <Link href={category.href} className="transition-colors hover:text-primary-400">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold text-white">Customer Service</h4>
            <ul className="space-y-2 text-sm">
              {customerService.map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="transition-colors hover:text-primary-400">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-4 font-semibold text-white">About Us</h4>
            <ul className="mb-6 space-y-2 text-sm">
              {aboutUs.map((item) => (
                <li key={item.name}>
                  <Link href={item.href} className="transition-colors hover:text-primary-400">
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
            <div>
              <h5 className="mb-2 text-sm font-semibold text-white">Follow Us</h5>
              <div className="flex gap-3">
                <a
                  href="#"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-800 transition-colors hover:bg-primary-500"
                  aria-label="Facebook"
                >
                  <Facebook size={16} />
                </a>
                <a
                  href="#"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-800 transition-colors hover:bg-primary-500"
                  aria-label="Instagram"
                >
                  <Instagram size={16} />
                </a>
                <a
                  href="#"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-800 transition-colors hover:bg-primary-500"
                  aria-label="Twitter"
                >
                  <Twitter size={16} />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-gray-800 pt-8">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <div className="text-sm">
              <h5 className="mb-2 font-semibold text-white">We Accept</h5>
              <div className="flex flex-wrap gap-3">
                {paymentMethods.map((method) => (
                  <div key={method} className="rounded bg-gray-800 px-3 py-1.5 text-xs font-medium">
                    {method}
                  </div>
                ))}
              </div>
            </div>
            <div className="text-center text-sm md:text-right">
              <p>&copy; 2024 Magnateks Store. All rights reserved.</p>
              <p className="mt-1 text-xs text-gray-500">Built for Ghana</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
