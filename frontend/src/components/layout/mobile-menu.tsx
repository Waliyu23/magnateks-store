'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface MobileMenuItem {
  name: string;
  href: string;
}

interface MobileMenuProps {
  isOpen: boolean;
  items: MobileMenuItem[];
  onClose: () => void;
  isAuthenticated?: boolean;
  className?: string;
}

export function MobileMenu({
  isOpen,
  items,
  onClose,
  isAuthenticated = false,
  className,
}: MobileMenuProps) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className={cn('overflow-hidden border-t border-gray-200 bg-white md:hidden', className)}
        >
          <nav className="container mx-auto flex flex-col gap-2 px-4 py-4">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className="rounded-lg px-4 py-3 font-medium transition-colors hover:bg-gray-50"
              >
                {item.name}
              </Link>
            ))}

            {!isAuthenticated ? (
              <>
                <div className="my-2 border-t border-gray-200" />
                <Link
                  href="/login"
                  onClick={onClose}
                  className="rounded-lg bg-primary-500 px-4 py-3 text-center font-medium text-white hover:bg-primary-600"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={onClose}
                  className="rounded-lg border border-primary-500 px-4 py-3 text-center font-medium text-primary-500 hover:bg-primary-50"
                >
                  Register
                </Link>
              </>
            ) : null}
          </nav>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default MobileMenu;
